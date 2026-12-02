import Link from "next/link"
import { notFound } from "next/navigation"
import { TOPICS, interestById, isSubjectId, subjectById } from "@/content/curriculum"
import { startQuiz } from "@/lib/actions"
import { requireChild } from "@/lib/auth"
import { questionsFor } from "@/lib/quiz/build"
import { SubmitButton } from "@/components/submit-button"
import { prisma } from "@/lib/db"

export default async function SubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string; subject: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { childId, subject } = await params
  const query = await searchParams
  if (!isSubjectId(subject)) notFound()
  const { child } = await requireChild(childId)
  const theme = subjectById(subject)
  const progress = await prisma.topicProgress.findMany({
    where: { childId: child.id, subject },
  })
  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold">
        <Link href={`/play/${child.id}`}>Home</Link>
      </p>
      <h1 className="text-4xl">{theme.label}</h1>
      <p className="text-[#5C6578]">
        Mixed with {child.interests.map((id) => interestById(id).label).join(", ")}.
      </p>
      {query.error === "thin" && (
        <p className="rounded-2xl bg-[#FFF4D6] px-4 py-3 text-sm" role="alert">
          That topic does not have enough questions for this year yet. Try the mixed quiz.
        </p>
      )}
      <form action={startQuiz} className={`rounded-3xl p-4 ${theme.soft}`}>
        <input type="hidden" name="childId" value={child.id} />
        <input type="hidden" name="subject" value={subject} />
        <input type="hidden" name="topicId" value="mix" />
        <h2 className="text-xl">Mixed quiz</h2>
        <p className="mb-3 text-sm">A handful of topics, with interest facts stirred in.</p>
        <SubmitButton pendingLabel="Mixing questions…" className="w-full">
          Start mixed quiz
        </SubmitButton>
      </form>
      <ul className="space-y-2">
        {TOPICS[subject].map((topic) => {
          const count = questionsFor(subject, topic.id, child.yearLevel, child.interests).length
          const row = progress.find((item) => item.topicId === topic.id)
          const pct = row && row.attempted ? Math.round((row.correct / row.attempted) * 100) : null
          const open = count >= 1 || topic.fromYear <= child.yearLevel
          return (
            <li key={topic.id} className="rounded-3xl bg-white p-4 ring-1 ring-[#F0DCC4]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg">{topic.title}</h2>
                  <p className="text-xs font-semibold text-[#5C6578]">{topic.strand}</p>
                  <p className="mt-1 text-sm">
                    {pct === null ? "Not practised yet" : `${pct}% from ${row?.attempted} answers`}
                  </p>
                </div>
                {open && count >= 1 ? (
                  <form action={startQuiz}>
                    <input type="hidden" name="childId" value={child.id} />
                    <input type="hidden" name="subject" value={subject} />
                    <input type="hidden" name="topicId" value={topic.id} />
                    <SubmitButton pendingLabel="…" size="default">
                      Quiz
                    </SubmitButton>
                  </form>
                ) : (
                  <span className="text-xs font-semibold text-[#5C6578]">
                    From {topic.fromYear === 0 ? "Foundation" : `Year ${topic.fromYear}`}
                  </span>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
