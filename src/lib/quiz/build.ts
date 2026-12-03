import type { InterestId, Question, SubjectId } from "@/content/curriculum"
import { QUESTIONS } from "@/content/questions"

export type BuildQuizInput = {
  subject: SubjectId
  topicId: string
  year: number
  interests: InterestId[]
  count: number
  avoidIds?: string[]
  rng?: () => number
}

export function quizLength(year: number) {
  return year <= 2 ? 6 : 8
}

function shuffle<T>(items: T[], rng: () => number) {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
  }
  return copy
}

function draw(
  source: Question[],
  count: number,
  used: Set<string>,
  avoid: Set<string>,
  rng: () => number,
) {
  const available = source.filter((question) => !used.has(question.id))
  const fresh = shuffle(
    available.filter((question) => !avoid.has(question.id)),
    rng,
  )
  const seen = shuffle(
    available.filter((question) => avoid.has(question.id)),
    rng,
  )
  const chosen = [...fresh, ...seen].slice(0, count)
  for (const question of chosen) used.add(question.id)
  return chosen
}

export function questionsFor(
  subject: SubjectId,
  topicId: string,
  year: number,
  interests: InterestId[],
) {
  return QUESTIONS.filter((question) => {
    if (question.subject !== subject) return false
    if (question.yearMin > year || question.yearMax < year) return false
    if (topicId !== "mix" && question.topicId !== topicId) return false
    if (question.interests.length === 0) return true
    return question.interests.some((interest) => interests.includes(interest))
  })
}

export function buildQuiz(input: BuildQuizInput) {
  const rng = input.rng ?? Math.random
  const avoid = new Set(input.avoidIds ?? [])
  const catalog = QUESTIONS.filter(
    (question) =>
      question.interests.length === 0 ||
      question.interests.some((interest) => input.interests.includes(interest)),
  )
  const young = input.year <= 2
  const inRange = (question: Question, slack = 0) =>
    question.subject === input.subject &&
    question.yearMin <= input.year + slack &&
    question.yearMax >= input.year - slack &&
    (!young || question.yearMin <= 2)
  const onTopic = (question: Question) =>
    input.topicId === "mix" || question.topicId === input.topicId

  let pool = catalog.filter((question) => inRange(question) && onTopic(question))
  if (pool.length < input.count) {
    const wider = catalog.filter((question) => inRange(question, 1) && onTopic(question))
    pool = [...pool, ...wider.filter((question) => !pool.includes(question))]
  }
  if (pool.length < input.count) {
    const sameSubject = catalog.filter((question) => inRange(question, 1))
    pool = [...pool, ...sameSubject.filter((question) => !pool.includes(question))]
  }

  const interestPool = pool.filter((question) =>
    question.interests.some((interest) => input.interests.includes(interest)),
  )
  const corePool = pool.filter((question) => question.interests.length === 0)
  const interestTarget = input.interests.length
    ? input.year <= 2
      ? Math.min(2, input.count)
      : Math.ceil(input.count / 2)
    : 0
  const used = new Set<string>()
  const themed = draw(interestPool, interestTarget, used, avoid, rng)
  const core = draw(corePool, input.count - themed.length, used, avoid, rng)
  const picked = [...themed, ...core]
  const filler =
    picked.length < input.count
      ? draw(pool, input.count - picked.length, used, avoid, rng)
      : []
  return shuffle([...picked, ...filler], rng)
}
