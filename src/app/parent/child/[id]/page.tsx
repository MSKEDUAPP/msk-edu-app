import Link from "next/link"
import { notFound } from "next/navigation"
import { ChildForm } from "@/components/child-form"
import { DeleteChild } from "@/components/delete-child"
import { Progress } from "@/components/ui/progress"
import { SUBJECTS, avatarEmoji, interestById, yearLabel, type SubjectId } from "@/content/curriculum"
import { updateChild } from "@/lib/actions"
import { requireChild, toChildView } from "@/lib/auth"
import { ago } from "@/lib/dates"
import { prisma } from "@/lib/db"
import { focusAndStrengths, subjectStats, topicStats } from "@/lib/stats"

export const metadata = { title: "Learner" }

export default async function ChildDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ saved?: string }>
}) {
  const { id } = await params
  const query = await searchParams
  const { child } = await requireChild(id)
  const record = await prisma.child.findUnique({
    where: { id: child.id },
    include: {
      progress: true,
      badges: true,
      quizzes: { where: { status: "finished" }, orderBy: { finishedAt: "desc" }, take: 8 },
    },
  })
  if (!record) notFound()
  const view = toChildView(record)
  const stats = subjectStats(record.progress)
  const insight = focusAndStrengths(record.progress)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-[#5C6578]">
          <Link href="/parent">Learners</Link>
        </p>
        <h1 className="text-4xl">
          <span className="mr-2" aria-hidden="true">
            {avatarEmoji(view.avatar)}
          </span>
          {view.name}
        </h1>
        <p className="text-[#5C6578]">
          {yearLabel(view.yearLevel)} · {view.points} points · {view.streak}-day streak ·{" "}
          {record.badges.length} badges
        </p>
      </div>
      {query.saved && (
        <p className="rounded-2xl bg-[#E7F7F4] px-4 py-3 text-sm font-semibold" role="status">
          Saved. New quizzes will use these interests and this year level.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((subject) => (
          <div key={subject.id} className={`rounded-3xl p-4 ${subject.soft}`}>
            <p className="font-semibold">{subject.label}</p>
            <p className="text-3xl">{subject.attempted ? `${subject.pct}%` : "—"}</p>
            <p className="text-xs text-[#5C6578]">
              {subject.correct}/{subject.attempted} correct
            </p>
          </div>
        ))}
      </div>
      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl bg-white p-4 ring-1 ring-[#F0DCC4]">
          <h2 className="text-xl">Focus next</h2>
          {insight.focus.length === 0 ? (
            <p className="mt-2 text-sm text-[#5C6578]">Finish a few quizzes and weak topics will show up here.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {insight.focus.map((item) => (
                <li key={item.label}>
                  {item.subject}: {item.label} · {item.pct}%
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-3xl bg-white p-4 ring-1 ring-[#F0DCC4]">
          <h2 className="text-xl">Strengths</h2>
          {insight.strengths.length === 0 ? (
            <p className="mt-2 text-sm text-[#5C6578]">Strengths appear after at least three answers in a topic.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {insight.strengths.map((item) => (
                <li key={item.label}>
                  {item.subject}: {item.label} · {item.pct}%
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <section className="space-y-4">
        {SUBJECTS.map((subject) => (
          <div key={subject.id}>
            <h2 className="text-xl">{subject.label} topics</h2>
            <div className="mt-2 space-y-2">
              {topicStats(record.progress, subject.id as SubjectId).map((topic) => (
                <Progress key={topic.id} value={topic.pct} indicatorClassName={subject.bar}>
                  <span className="text-sm">{topic.title}</span>
                  <span className="ml-auto text-sm text-[#5C6578]">
                    {topic.attempted ? `${topic.pct}%` : "Not yet"}
                  </span>
                </Progress>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section>
        <h2 className="text-xl">Recent quizzes</h2>
        {record.quizzes.length === 0 ? (
          <p className="mt-2 text-sm text-[#5C6578]">No finished quizzes yet.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {record.quizzes.map((quiz) => (
              <li key={quiz.id} className="rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-[#F0DCC4]">
                <span className="font-semibold capitalize">{quiz.subject}</span> · {quiz.score}/{quiz.total} ·{" "}
                {quiz.pointsEarned} points
                {quiz.finishedAt ? ` · ${ago(quiz.finishedAt)}` : ""}
                {quiz.usedLlm ? " · included a fresh question" : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="rounded-[2rem] bg-white p-5 ring-1 ring-[#F0DCC4]">
        <h2 className="mb-4 text-2xl">Interests and year</h2>
        <p className="mb-4 text-sm text-[#5C6578]">
          Current interests: {view.interests.map((id) => interestById(id).label).join(", ")}
        </p>
        <ChildForm action={updateChild} child={view} />
      </section>
      <Link
        href={`/play/${view.id}`}
        className="inline-flex h-14 items-center rounded-full bg-[#FF6A3D] px-6 text-lg font-semibold text-white"
      >
        Practise as {view.name}
      </Link>
      <DeleteChild id={view.id} name={view.name} />
    </div>
  )
}
