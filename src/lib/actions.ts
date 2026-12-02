"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { BADGES } from "@/content/badges"
import {
  AVATARS,
  isInterestId,
  isSubjectId,
  topicById,
  type SubjectId,
} from "@/content/curriculum"
import { getFact } from "@/content/facts"
import { checkSecret, clearSession, hashSecret, requireChild, requireParent, startSession } from "@/lib/auth"
import { nextStreak, sydneyDate } from "@/lib/dates"
import { prisma } from "@/lib/db"
import { DAILY_BONUS } from "@/lib/game"
import { coachHintWithModel } from "@/lib/hints"
import { generateFreshQuestions } from "@/lib/llm"
import { buildQuiz, quizLength } from "@/lib/quiz/build"
import { ensureTallies, materializeQuestion } from "@/lib/tallies"
import {
  toPublic,
  type StoredAnswer,
  type StoredQuestion,
} from "@/lib/quiz/types"

export type FormState = { error?: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function readInterests(formData: FormData) {
  return formData
    .getAll("interests")
    .map(String)
    .filter(isInterestId)
    .filter((interest, index, all) => all.indexOf(interest) === index)
}

function readChildFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  const yearLevel = Number(formData.get("yearLevel"))
  const avatar = String(formData.get("avatar") ?? "")
  const interests = readInterests(formData)
  if (name.length < 1 || name.length > 24) return { error: "Add a first name, up to 24 letters." }
  if (!Number.isInteger(yearLevel) || yearLevel < 0 || yearLevel > 6) {
    return { error: "Choose a year level." }
  }
  if (!AVATARS.some((item) => item.id === avatar)) return { error: "Choose an avatar." }
  if (interests.length < 1) return { error: "Pick at least one interest." }
  return { name, yearLevel, avatar, interests }
}

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim()
  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const password = String(formData.get("password") ?? "")
  const pin = String(formData.get("pin") ?? "")
  if (name.length < 2 || name.length > 40) return { error: "Tell us your name." }
  if (!EMAIL.test(email)) return { error: "Enter a real email address." }
  if (password.length < 8) return { error: "Use a password of at least 8 characters." }
  if (!/^\d{4}$/.test(pin)) return { error: "Choose a 4-digit PIN for leaving kid mode." }
  const existing = await prisma.parent.findUnique({ where: { email } })
  if (existing) return { error: "That email already has an account. Try logging in." }
  const parent = await prisma.parent.create({
    data: {
      name,
      email,
      passwordHash: await hashSecret(password),
      pinHash: await hashSecret(pin),
    },
  })
  await startSession(parent.id)
  redirect("/parent/child/new")
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const password = String(formData.get("password") ?? "")
  const parent = await prisma.parent.findUnique({ where: { email } })
  if (!parent || !(await checkSecret(password, parent.passwordHash))) {
    return { error: "That email or password does not match." }
  }
  await startSession(parent.id)
  redirect("/parent")
}

export async function loginDemo() {
  const email = "demo@wonderquest.local"
  let parent = await prisma.parent.findUnique({ where: { email } })
  if (!parent) {
    parent = await prisma.parent.create({
      data: {
        name: "Alex Demo",
        email,
        passwordHash: await hashSecret("wonderquest"),
        pinHash: await hashSecret("1234"),
        children: {
          create: [
            {
              name: "Maya",
              yearLevel: 3,
              avatar: "fox",
              interests: JSON.stringify(["soccer", "dinosaurs", "space"]),
            },
            {
              name: "Omar",
              yearLevel: 5,
              avatar: "owl",
              interests: JSON.stringify(["cricket", "afl", "swimming", "animals"]),
            },
            {
              name: "Pip",
              yearLevel: 0,
              avatar: "koala",
              interests: JSON.stringify(["animals", "dinosaurs", "music"]),
            },
            {
              name: "Leo",
              yearLevel: 1,
              avatar: "penguin",
              interests: JSON.stringify(["soccer", "space", "swimming"]),
            },
          ],
        },
      },
    })
  }
  const starters = [
    { name: "Pip", yearLevel: 0, avatar: "koala", interests: ["animals", "dinosaurs", "music"] },
    { name: "Leo", yearLevel: 1, avatar: "penguin", interests: ["soccer", "space", "swimming"] },
  ]
  for (const starter of starters) {
    const existingChild = await prisma.child.findFirst({
      where: { parentId: parent.id, name: starter.name },
    })
    if (existingChild) continue
    await prisma.child.create({
      data: {
        parentId: parent.id,
        name: starter.name,
        yearLevel: starter.yearLevel,
        avatar: starter.avatar,
        interests: JSON.stringify(starter.interests),
      },
    })
  }
  await startSession(parent.id)
  redirect("/parent")
}

export async function logout() {
  await clearSession()
  redirect("/")
}

export async function createChild(_prev: FormState, formData: FormData): Promise<FormState> {
  const parent = await requireParent()
  const fields = readChildFields(formData)
  if ("error" in fields) return fields
  const child = await prisma.child.create({
    data: {
      parentId: parent.id,
      name: fields.name,
      yearLevel: fields.yearLevel,
      avatar: fields.avatar,
      interests: JSON.stringify(fields.interests),
    },
  })
  revalidatePath("/parent")
  redirect(`/play/${child.id}`)
}

export async function updateChild(_prev: FormState, formData: FormData): Promise<FormState> {
  const childId = String(formData.get("childId") ?? "")
  const { child } = await requireChild(childId)
  const fields = readChildFields(formData)
  if ("error" in fields) return fields
  await prisma.child.update({
    where: { id: child.id },
    data: {
      name: fields.name,
      yearLevel: fields.yearLevel,
      avatar: fields.avatar,
      interests: JSON.stringify(fields.interests),
    },
  })
  revalidatePath("/parent")
  revalidatePath(`/play/${child.id}`)
  redirect(`/parent/child/${child.id}?saved=1`)
}

export async function deleteChild(formData: FormData) {
  const childId = String(formData.get("childId") ?? "")
  const { child } = await requireChild(childId)
  await prisma.child.delete({ where: { id: child.id } })
  revalidatePath("/parent")
  redirect("/parent")
}

export async function checkPin(_prev: FormState, formData: FormData): Promise<FormState> {
  const childId = String(formData.get("childId") ?? "")
  const pin = String(formData.get("pin") ?? "")
  const { parent } = await requireChild(childId)
  const record = await prisma.parent.findUnique({ where: { id: parent.id } })
  if (!record || !(await checkSecret(pin, record.pinHash))) {
    return { error: "That PIN does not match." }
  }
  redirect("/parent")
}

function shuffleChoices(choices: string[], rng: () => number) {
  const copy = [...choices]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
  }
  return copy
}

export async function startQuiz(formData: FormData) {
  const childId = String(formData.get("childId") ?? "")
  const subject = String(formData.get("subject") ?? "")
  const topicId = String(formData.get("topicId") ?? "mix")
  if (!isSubjectId(subject)) redirect("/parent")
  const { child } = await requireChild(childId)
  if (topicId !== "mix" && !topicById(subject, topicId)) {
    redirect(`/play/${child.id}/${subject}`)
  }
  const recent = await prisma.quiz.findMany({
    where: { childId: child.id, status: "finished" },
    orderBy: { createdAt: "desc" },
    take: 3,
  })
  const avoidIds = recent.flatMap((quiz) => {
    const stored = JSON.parse(quiz.questions) as StoredQuestion[]
    return stored.map((question) => question.bankId)
  })
  const tallies = await ensureTallies()
  const drafted = buildQuiz({
    subject,
    topicId,
    year: child.yearLevel,
    interests: child.interests,
    count: quizLength(child.yearLevel),
    avoidIds,
  }).map((question) => materializeQuestion(question, tallies))
  if (drafted.length < 3) redirect(`/play/${child.id}/${subject}?error=thin`)

  const stored: StoredQuestion[] = drafted.map((question) => ({
    id: question.id,
    bankId: question.id,
    subject: question.subject,
    topicId: question.topicId,
    prompt: question.prompt,
    choices: shuffleChoices(question.choices, Math.random),
    answer: question.answer,
    explanation: question.explanation,
    interest: question.interests[0] ?? null,
    factId: question.factId ?? null,
    origin: "bank",
  }))

  let usedLlm = false
  const fresh = await generateFreshQuestions({
    yearLevel: child.yearLevel,
    subject,
    topicTitle: topicId === "mix" ? "a mix of topics" : topicById(subject, topicId)?.title ?? topicId,
    interests: child.interests,
    count: 2,
  })
  if (fresh.length) {
    usedLlm = true
    const interestSlots = stored.flatMap((question, index) => (question.interest ? [index] : []))
    const targets = (interestSlots.length ? interestSlots : stored.map((_, index) => index)).slice(
      -fresh.length,
    )
    fresh.forEach((question, index) => {
      const slot = targets[index]
      if (slot === undefined) return
      stored[slot] = { ...question, id: `fresh-${index}` }
    })
  }

  const quiz = await prisma.quiz.create({
    data: {
      childId: child.id,
      subject,
      topicId,
      questions: JSON.stringify(stored),
      total: stored.length,
      usedLlm,
    },
  })
  redirect(`/play/${child.id}/run/${quiz.id}`)
}

export type AnswerResult = {
  correct: boolean
  answer: string
  explanation: string
  fact: { title: string; source: string; asOf: string; summary: string } | null
  summary?: QuizSummary
}

export type QuizSummary = {
  score: number
  total: number
  pointsEarned: number
  dailyBonus: number
  points: number
  streak: number
  newBadges: { id: string; name: string; emoji: string }[]
}

export async function submitAnswer(
  quizId: string,
  questionId: string,
  choice: string,
): Promise<AnswerResult> {
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } })
  if (!quiz || quiz.status !== "active") throw new Error("That quiz is already finished.")
  await requireChild(quiz.childId)
  const questions = JSON.parse(quiz.questions) as StoredQuestion[]
  const question = questions.find((item) => item.id === questionId)
  if (!question || !question.choices.includes(choice)) throw new Error("Choose one of the answers.")
  const answers = JSON.parse(quiz.answers) as StoredAnswer[]
  const existing = answers.find((item) => item.questionId === questionId)
  if (!existing) {
    answers.push({ questionId, choice, correct: choice === question.answer })
    await prisma.quiz.update({
      where: { id: quiz.id },
      data: {
        answers: JSON.stringify(answers),
        score: answers.filter((item) => item.correct).length,
      },
    })
    await prisma.topicProgress.upsert({
      where: {
        childId_subject_topicId: {
          childId: quiz.childId,
          subject: question.subject,
          topicId: question.topicId,
        },
      },
      create: {
        childId: quiz.childId,
        subject: question.subject,
        topicId: question.topicId,
        attempted: 1,
        correct: choice === question.answer ? 1 : 0,
      },
      update: {
        attempted: { increment: 1 },
        correct: { increment: choice === question.answer ? 1 : 0 },
      },
    })
  }
  const fact = getFact(question.factId)
  const tallies = await ensureTallies()
  const live = tallies.find((tally) => tally.factId === question.factId)
  const result: AnswerResult = {
    correct: existing ? existing.correct : choice === question.answer,
    answer: question.answer,
    explanation: question.explanation,
    fact: fact
      ? {
          title: fact.title,
          source: live?.source ?? fact.source,
          asOf: live?.labelDate ?? fact.asOf,
          summary: fact.summary,
        }
      : null,
  }
  if (answers.length === questions.length) {
    result.summary = await finishQuiz(quiz.id)
  }
  return result
}

async function finishQuiz(quizId: string): Promise<QuizSummary> {
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } })
  if (!quiz) throw new Error("Quiz not found.")
  const questions = JSON.parse(quiz.questions) as StoredQuestion[]
  const answers = JSON.parse(quiz.answers) as StoredAnswer[]
  const score = answers.filter((item) => item.correct).length
  const pointsEarned = score * 10
  const child = await prisma.child.findUniqueOrThrow({ where: { id: quiz.childId } })
  if (quiz.status === "finished") {
    return {
      score: quiz.score,
      total: quiz.total,
      pointsEarned: quiz.pointsEarned,
      dailyBonus: 0,
      points: child.points,
      streak: child.streak,
      newBadges: [],
    }
  }
  const today = sydneyDate()
  const streak = nextStreak(child, today)
  const dailyBonus = child.lastPracticeDate === today ? 0 : DAILY_BONUS
  const points = child.points + pointsEarned + dailyBonus
  const locked = await prisma.quiz.updateMany({
    where: { id: quiz.id, status: "active" },
    data: { status: "finished", score, pointsEarned: pointsEarned + dailyBonus, finishedAt: new Date() },
  })
  if (locked.count === 0) {
    const latest = await prisma.child.findUniqueOrThrow({ where: { id: child.id } })
    return {
      score,
      total: questions.length,
      pointsEarned: pointsEarned + dailyBonus,
      dailyBonus,
      points: latest.points,
      streak: latest.streak,
      newBadges: [],
    }
  }
  await prisma.child.update({
    where: { id: child.id },
    data: { points, streak, lastPracticeDate: today },
  })

  const finished = await prisma.quiz.findMany({
    where: { childId: child.id, status: "finished" },
  })
  const progress = await prisma.topicProgress.findMany({ where: { childId: child.id } })
  const subjects = new Set(finished.map((item) => item.subject))
  let interestCorrect = 0
  for (const item of finished) {
    const storedQuestions = JSON.parse(item.questions) as StoredQuestion[]
    const storedAnswers = JSON.parse(item.answers) as StoredAnswer[]
    for (const answer of storedAnswers) {
      const match = storedQuestions.find((question) => question.id === answer.questionId)
      if (answer.correct && match?.interest) interestCorrect += 1
    }
  }
  const topics = new Set(progress.filter((item) => item.attempted > 0).map((item) => item.topicId))
  const unlocked = new Set<string>()
  if (finished.length >= 1) unlocked.add("first-quiz")
  if (finished.length >= 3) unlocked.add("triple")
  if (finished.length >= 10) unlocked.add("marathon")
  if (streak >= 2) unlocked.add("returner")
  if (streak >= 3) unlocked.add("streak-3")
  if (streak >= 7) unlocked.add("streak-7")
  if (subjects.size >= 3) unlocked.add("all-subjects")
  if (score === questions.length && questions.length >= 4) unlocked.add("perfect")
  if (interestCorrect >= 10) unlocked.add("fact-finder")
  if (points >= 100) unlocked.add("century")
  if (points >= 250) unlocked.add("high-flyer")
  if (topics.size >= 5) unlocked.add("explorer")

  const already = await prisma.earnedBadge.findMany({ where: { childId: child.id } })
  const have = new Set(already.map((item) => item.badgeId))
  const freshIds = [...unlocked].filter((id) => !have.has(id))
  if (freshIds.length) {
    await prisma.earnedBadge.createMany({
      data: freshIds.map((badgeId) => ({ childId: child.id, badgeId })),
    })
  }
  revalidatePath("/parent")
  revalidatePath(`/play/${child.id}`)
  return {
    score,
    total: questions.length,
    pointsEarned: pointsEarned + dailyBonus,
    dailyBonus,
    points,
    streak,
    newBadges: freshIds.map((id) => {
      const badge = BADGES.find((item) => item.id === id)!
      return { id, name: badge.name, emoji: badge.emoji }
    }),
  }
}

export async function loadQuiz(childId: string, quizId: string) {
  const { child } = await requireChild(childId)
  const quiz = await prisma.quiz.findFirst({ where: { id: quizId, childId: child.id } })
  if (!quiz) redirect(`/play/${child.id}`)
  const questions = JSON.parse(quiz.questions) as StoredQuestion[]
  const answers = JSON.parse(quiz.answers) as StoredAnswer[]
  return {
    child,
    quiz,
    questions: questions.map(toPublic),
    answers,
    subject: quiz.subject as SubjectId,
  }
}

export async function askHint(quizId: string, questionId: string, step: 1 | 2) {
  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } })
  if (!quiz || quiz.status !== "active") throw new Error("That quiz is already finished.")
  const { child } = await requireChild(quiz.childId)
  const questions = JSON.parse(quiz.questions) as StoredQuestion[]
  const question = questions.find((item) => item.id === questionId)
  if (!question || !isSubjectId(question.subject)) throw new Error("Question not found.")
  return coachHintWithModel({
    yearLevel: child.yearLevel,
    subject: question.subject,
    topicId: question.topicId,
    prompt: question.prompt,
    choices: question.choices,
    answer: question.answer,
    explanation: question.explanation,
    step,
  })
}

export async function createOfflinePack(childId: string) {
  const { child } = await requireChild(childId)
  const tallies = await ensureTallies()
  const subjects = ["maths", "english", "science"] as const
  const quizzes = subjects.map((subject) => {
    const drafted = buildQuiz({
      subject,
      topicId: "mix",
      year: child.yearLevel,
      interests: child.interests,
      count: quizLength(child.yearLevel),
    }).map((question) => materializeQuestion(question, tallies))
    return {
      subject,
      topicId: "mix",
      questions: drafted.map((question) => ({
        id: question.id,
        bankId: question.id,
        subject: question.subject,
        topicId: question.topicId,
        prompt: question.prompt,
        choices: question.choices,
        answer: question.answer,
        explanation: question.explanation,
        interest: question.interests[0] ?? null,
        factId: question.factId ?? null,
        origin: "bank" as const,
      })),
    }
  })
  await prisma.earnedBadge.upsert({
    where: { childId_badgeId: { childId: child.id, badgeId: "ready-pack" } },
    create: { childId: child.id, badgeId: "ready-pack" },
    update: {},
  })
  revalidatePath(`/play/${child.id}/badges`)
  return { id: crypto.randomUUID(), childId: child.id, savedAt: new Date().toISOString(), quizzes }
}

export async function syncOfflineQuiz(payload: {
  clientToken: string
  childId: string
  subject: SubjectId
  topicId: string
  questions: StoredQuestion[]
  responses: { questionId: string; choice: string }[]
}) {
  await requireChild(payload.childId)
  const existing = await prisma.quiz.findUnique({ where: { clientToken: payload.clientToken } })
  if (existing) return { already: true }
  const answers = payload.responses.map((response) => {
    const question = payload.questions.find((item) => item.id === response.questionId)
    return {
      questionId: response.questionId,
      choice: response.choice,
      correct: question?.answer === response.choice,
    }
  })
  const score = answers.filter((item) => item.correct).length
  await prisma.quiz.create({
    data: {
      childId: payload.childId,
      subject: payload.subject,
      topicId: payload.topicId,
      questions: JSON.stringify(payload.questions),
      answers: JSON.stringify(answers),
      score,
      total: payload.questions.length,
      pointsEarned: 0,
      status: "finished",
      clientToken: payload.clientToken,
      finishedAt: new Date(),
    },
  })
  for (const answer of answers) {
    const question = payload.questions.find((item) => item.id === answer.questionId)
    if (!question) continue
    await prisma.topicProgress.upsert({
      where: {
        childId_subject_topicId: {
          childId: payload.childId,
          subject: question.subject,
          topicId: question.topicId,
        },
      },
      create: {
        childId: payload.childId,
        subject: question.subject,
        topicId: question.topicId,
        attempted: 1,
        correct: answer.correct ? 1 : 0,
      },
      update: {
        attempted: { increment: 1 },
        correct: { increment: answer.correct ? 1 : 0 },
      },
    })
  }
  revalidatePath("/parent")
  revalidatePath(`/play/${payload.childId}`)
  return { already: false, score, total: payload.questions.length }
}
