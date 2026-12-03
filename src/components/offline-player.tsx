"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { interestById, subjectById, type SubjectId } from "@/content/curriculum"
import { getFact } from "@/content/facts"
import { syncOfflineQuiz } from "@/lib/actions"
import {
  dropResult,
  loadPack,
  pendingResults,
  queueResult,
  type OfflinePack,
  type OfflineQuiz,
} from "@/lib/offline-store"
import { SpeakButton } from "@/components/speak-button"
import { Button } from "@/components/ui/button"

export function OfflinePlayer({ childId }: { childId: string }) {
  const [pack, setPack] = useState<OfflinePack | null | undefined>(undefined)
  const [quiz, setQuiz] = useState<OfflineQuiz | null>(null)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [answers, setAnswers] = useState<{ questionId: string; choice: string }[]>([])
  const [revealed, setRevealed] = useState<{ correct: boolean; answer: string; explanation: string } | null>(
    null,
  )
  const [done, setDone] = useState(false)
  const [syncNote, setSyncNote] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    loadPack(childId).then((saved) => {
      if (!cancelled) setPack(saved ?? null)
    })
    return () => {
      cancelled = true
    }
  }, [childId])

  useEffect(() => {
    if (!navigator.onLine) return
    let cancelled = false
    pendingResults(childId).then(async (queued) => {
      for (const item of queued) {
        try {
          await syncOfflineQuiz(item)
          await dropResult(item.clientToken)
        } catch {
          if (!cancelled) setSyncNote("A saved score is still waiting for a connection.")
        }
      }
    })
    return () => {
      cancelled = true
    }
  }, [childId])

  if (pack === undefined) return <p>Looking for a saved pack…</p>
  if (!pack) {
    return (
      <div className="space-y-3">
        <h1 className="text-4xl">No pack yet</h1>
        <p>Save one from the practice home while you are online.</p>
        <Link href={`/play/${childId}`} className="font-semibold text-[#E24E22]">
          Back to practice
        </Link>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="space-y-4">
        <h1 className="text-4xl">Saved pack</h1>
        <p className="text-[#5C6578]">Saved {new Date(pack.savedAt).toLocaleDateString("en-AU")}.</p>
        {syncNote && <p className="text-sm font-semibold">{syncNote}</p>}
        <div className="grid gap-2">
          {pack.quizzes.map((item) => (
            <Button key={item.subject} type="button" onClick={() => setQuiz(item)}>
              {subjectById(item.subject).label}
            </Button>
          ))}
        </div>
        <Link href={`/play/${childId}`} className="inline-block text-sm font-semibold text-[#5C6578]">
          Back home
        </Link>
      </div>
    )
  }

  const question = quiz.questions[index]
  const theme = subjectById(quiz.subject)

  if (done) {
    const score = answers.filter((item) => {
      const match = quiz.questions.find((entry) => entry.id === item.questionId)
      return match?.answer === item.choice
    }).length
    return (
      <section className={`space-y-3 rounded-3xl p-6 ${theme.soft}`}>
        <h1 className="text-4xl">
          {score} / {quiz.questions.length}
        </h1>
        <p>This score stays on the device until WonderQuest can reach the server. It does not add points until then.</p>
        <Button
          type="button"
          onClick={() => {
            setQuiz(null)
            setDone(false)
            setIndex(0)
            setAnswers([])
          }}
        >
          Pick another saved quiz
        </Button>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <p className="text-sm font-semibold text-[#5C6578]">
        <Link href={`/play/${childId}`} className="mr-3">
          Home
        </Link>
        Saved {theme.label} · {index + 1} of {quiz.questions.length}
      </p>
      {question.interest && (
        <span className="inline-flex rounded-full bg-[#EAF0FF] px-3 py-1 text-sm font-semibold text-[#2747B5]">
          {interestById(question.interest).emoji} {interestById(question.interest).label} fact
        </span>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl leading-snug">{question.prompt}</h1>
        <SpeakButton text={question.prompt} />
      </div>
      <div className="grid gap-2">
        {question.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            disabled={Boolean(revealed)}
            onClick={() => setPicked(choice)}
            className={`min-h-14 rounded-2xl border px-4 text-left font-semibold ${
              picked === choice ? "border-[#FF6A3D] bg-[#FFF1EA]" : "border-[#F0DCC4] bg-white"
            }`}
          >
            {choice}
          </button>
        ))}
      </div>
      {revealed && (
        <div className={`rounded-3xl p-4 ${revealed.correct ? "bg-[#E7F7F4]" : "bg-[#FFF4D6]"}`}>
          <p className="font-heading text-2xl">{revealed.correct ? "Yes!" : "Not quite"}</p>
          {!revealed.correct && <p className="font-semibold">Answer: {revealed.answer}</p>}
          <p className="leading-7">{revealed.explanation}</p>
          {question.factId && getFact(question.factId) && (
            <p className="rounded-2xl bg-white/80 p-3 text-sm leading-6 text-[#3E4654]">
              <span className="font-semibold">Real fact · {getFact(question.factId)?.asOf}.</span>{" "}
              {getFact(question.factId)?.source}
            </p>
          )}
        </div>
      )}
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={!picked && !revealed}
        onClick={async () => {
          if (!revealed) {
            if (!picked) return
            const correct = picked === question.answer
            setRevealed({ correct, answer: question.answer, explanation: question.explanation })
            setAnswers((current) => [...current, { questionId: question.id, choice: picked }])
            return
          }
          if (index + 1 >= quiz.questions.length) {
            const responses = answers
            const clientToken = crypto.randomUUID()
            await queueResult({
              clientToken,
              childId,
              subject: quiz.subject as SubjectId,
              topicId: quiz.topicId,
              questions: quiz.questions,
              responses,
            })
            if (navigator.onLine) {
              try {
                await syncOfflineQuiz({
                  clientToken,
                  childId,
                  subject: quiz.subject,
                  topicId: quiz.topicId,
                  questions: quiz.questions,
                  responses,
                })
                await dropResult(clientToken)
                setSyncNote(null)
              } catch {
                setSyncNote("Saved on this device. It will sync when you are online.")
              }
            }
            setDone(true)
            return
          }
          setIndex((value) => value + 1)
          setPicked(null)
          setRevealed(null)
        }}
      >
        {revealed ? (index + 1 >= quiz.questions.length ? "Finish" : "Next question") : "Check answer"}
      </Button>
    </section>
  )
}
