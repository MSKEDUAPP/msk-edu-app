"use client"

import { useState } from "react"
import Link from "next/link"
import { interestById, subjectById, type SubjectId } from "@/content/curriculum"
import { askHint, submitAnswer, type AnswerResult, type QuizSummary } from "@/lib/actions"
import type { PublicQuestion } from "@/lib/quiz/types"
import { SpeakButton } from "@/components/speak-button"
import { Button } from "@/components/ui/button"

export function QuizRunner({
  quizId,
  childId,
  subject,
  questions,
  answered,
  yearLevel = 3,
}: {
  quizId: string
  childId: string
  subject: SubjectId
  questions: PublicQuestion[]
  answered: number
  yearLevel?: number
}) {
  const theme = subjectById(subject)
  const young = yearLevel <= 2
  const [index, setIndex] = useState(Math.min(answered, questions.length - 1))
  const [picked, setPicked] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<AnswerResult | null>(null)
  const [summary, setSummary] = useState<QuizSummary | null>(null)
  const [showSummary, setShowSummary] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const [hintStep, setHintStep] = useState(0)
  const [hintPending, setHintPending] = useState(false)
  const question = questions[index]

  async function check() {
    if (!picked || !question) return
    setPending(true)
    setError(null)
    try {
      const result = await submitAnswer(quizId, question.id, picked)
      setFeedback(result)
      if (result.summary) setSummary(result.summary)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Try that again.")
    } finally {
      setPending(false)
    }
  }

  if (showSummary && summary) {
    return (
      <section className="space-y-4">
        <div className={`rounded-3xl p-6 ${theme.soft}`}>
          <p className="text-sm font-semibold uppercase tracking-wide">Quiz complete</p>
          <h1 className="mt-1 text-4xl">
            {summary.score} / {summary.total}
          </h1>
          <p className="mt-2 text-lg">
            {summary.pointsEarned} points earned
            {summary.dailyBonus > 0 ? `, including ${summary.dailyBonus} for today's quest` : ""}. You now
            have {summary.points} points and a {summary.streak}-day streak. Come back tomorrow to keep it
            going.
          </p>
        </div>
        {summary.newBadges.length > 0 ? (
          <ul className="space-y-2">
            {summary.newBadges.map((badge) => (
              <li key={badge.id} className="rounded-2xl bg-white p-4 font-semibold shadow-sm">
                <span className="mr-2 text-2xl" aria-hidden="true">
                  {badge.emoji}
                </span>
                New badge: {badge.name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl bg-white p-4 text-sm text-[#5C6578]">
            No new badge this time. Keep practising and one will turn up.
          </p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <Link
            href={`/play/${childId}/${subject}`}
            className="inline-flex h-14 items-center justify-center rounded-2xl bg-[#FF6A3D] px-4 text-lg font-semibold text-white"
          >
            Practise again
          </Link>
          <Link
            href={`/play/${childId}`}
            className="inline-flex h-14 items-center justify-center rounded-2xl border border-[#F0DCC4] bg-white px-4 text-lg font-semibold"
          >
            Back home
          </Link>
        </div>
      </section>
    )
  }

  if (!question) return null

  const interest = question.interest ? interestById(question.interest) : null

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold text-[#5C6578]">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        <span className={theme.text}>{theme.label}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#F6E7D4]">
        <div
          className={`h-full ${theme.bar}`}
          style={{ width: `${(index / questions.length) * 100}%` }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {interest && (
          <span className="rounded-full bg-[#EAF0FF] px-3 py-1 text-sm font-semibold text-[#2747B5]">
            {interest.emoji} {interest.label} fact
          </span>
        )}
        {question.origin === "llm" && (
          <span className="rounded-full bg-[#FFF4D6] px-3 py-1 text-sm font-semibold text-[#8A5A00]">
            Fresh question
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className={`whitespace-pre-wrap leading-snug ${young ? "text-3xl" : "text-2xl sm:text-3xl"}`}>
          {question.prompt}
        </h1>
        <SpeakButton text={question.prompt} />
      </div>
      {!feedback && (
        <div className="rounded-3xl bg-white p-4 ring-1 ring-[#F0DCC4]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">Stuck? Ask the guide.</p>
            <Button
              type="button"
              variant="secondary"
              disabled={hintPending || hintStep >= 2}
              onClick={async () => {
                const nextStep = (hintStep === 0 ? 1 : 2) as 1 | 2
                setHintPending(true)
                try {
                  const help = await askHint(quizId, question.id, nextStep)
                  setHint(help.hint)
                  setHintStep(nextStep)
                } catch (caught) {
                  setError(caught instanceof Error ? caught.message : "The guide is quiet. Try again.")
                } finally {
                  setHintPending(false)
                }
              }}
            >
              {hintPending ? "Thinking…" : hintStep === 0 ? "Help me" : "Explain it"}
            </Button>
          </div>
          {hint && <p className="mt-2 leading-7">{hint}</p>}
          {hint && <SpeakButton text={hint} label="Read the hint" />}
        </div>
      )}
      <div className="grid gap-2" role="listbox" aria-label="Answers">
        {question.choices.map((choice) => {
          const selected = picked === choice
          const revealed = Boolean(feedback)
          const isAnswer = feedback?.answer === choice
          let tone = "border-[#F0DCC4] bg-white"
          if (!revealed && selected) tone = "border-[#FF6A3D] bg-[#FFF1EA]"
          if (revealed && isAnswer) tone = "border-[#0F9B8E] bg-[#E7F7F4]"
          if (revealed && selected && !feedback?.correct && !isAnswer) tone = "border-[#C63A2F] bg-[#FFE1D6]"
          const label =
            revealed && selected && feedback?.correct
              ? "Your answer"
              : revealed && selected && !isAnswer
                ? "Your pick"
                : revealed && isAnswer
                  ? "Right answer"
                  : null
          return (
            <button
              key={choice}
              type="button"
              disabled={revealed || pending}
              onClick={() => setPicked(choice)}
              className={`rounded-2xl border px-4 py-3 text-left font-semibold ${young ? "min-h-20 text-xl" : "min-h-14 text-base"} ${tone}`}
            >
              {label && <span className="mb-1 block text-xs tracking-wide uppercase">{label}</span>}
              {choice}
            </button>
          )
        })}
      </div>
      {error && (
        <p className="text-sm font-semibold text-[#9A3412]" role="alert">
          {error}
        </p>
      )}
      {feedback && (
        <div
          role="status"
          className={`space-y-2 rounded-3xl p-4 ${feedback.correct ? "bg-[#E7F7F4]" : "bg-[#FFF4D6]"}`}
        >
          <p className="font-heading text-2xl">{feedback.correct ? "Yes!" : "Not quite"}</p>
          {!feedback.correct && <p className="font-semibold">Answer: {feedback.answer}</p>}
          <p className="leading-7">{feedback.explanation}</p>
          {feedback.fact && (
            <p className="rounded-2xl bg-white/80 p-3 text-sm leading-6 text-[#3E4654]">
              <span className="font-semibold">Real fact · {feedback.fact.asOf}.</span>{" "}
              {feedback.fact.source}
            </p>
          )}
        </div>
      )}
      <div className="sticky bottom-20">
        {feedback ? (
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => {
              if (summary) {
                setShowSummary(true)
                return
              }
              setIndex((value) => value + 1)
              setPicked(null)
              setFeedback(null)
              setHint(null)
              setHintStep(0)
            }}
          >
            {summary ? "See my score" : "Next question"}
          </Button>
        ) : (
          <Button type="button" size="lg" className={`w-full ${young ? "h-20 text-xl" : ""}`} disabled={!picked || pending} onClick={check}>
            {pending ? "Checking…" : "Check answer"}
          </Button>
        )}
      </div>
    </section>
  )
}
