import Link from "next/link"
import { subjectById } from "@/content/curriculum"
import { QuizRunner } from "@/components/quiz-runner"
import { loadQuiz } from "@/lib/actions"

export default async function RunQuizPage({
  params,
}: {
  params: Promise<{ childId: string; quizId: string }>
}) {
  const { childId, quizId } = await params
  const data = await loadQuiz(childId, quizId)
  const theme = subjectById(data.subject)
  if (data.quiz.status === "finished") {
    return (
      <section className="space-y-4">
        <div className={`rounded-[2rem] p-6 ${theme.soft}`}>
          <p className="text-sm font-semibold uppercase tracking-wide">Quiz complete</p>
          <h1 className="mt-1 text-4xl">
            {data.quiz.score} / {data.quiz.total}
          </h1>
          <p className="mt-2 text-lg">
            {data.quiz.pointsEarned} points from this {theme.label.toLowerCase()} quiz. {data.child.name}{" "}
            now has {data.child.points} points and a {data.child.streak}-day streak.
          </p>
        </div>
        <Link
          href={`/play/${data.child.id}`}
          className="inline-flex h-14 items-center rounded-full bg-[#1E2430] px-5 text-lg font-semibold text-white"
        >
          Back home
        </Link>
      </section>
    )
  }
  return (
    <QuizRunner
      quizId={data.quiz.id}
      childId={data.child.id}
      subject={data.subject}
      questions={data.questions}
      answered={data.answers.length}
      yearLevel={data.child.yearLevel}
    />
  )
}
