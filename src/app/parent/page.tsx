import Link from "next/link"
import { interestById, yearLabel, avatarEmoji } from "@/content/curriculum"
import { requireParent } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { ago } from "@/lib/dates"
import { llmStatus } from "@/lib/llm"
import { ensureTallies, tallyStatus } from "@/lib/tallies"
import { subjectStats } from "@/lib/stats"
import { toChildView } from "@/lib/auth"
import { InstallHint } from "@/components/pwa"
import { Progress } from "@/components/ui/progress"

export const metadata = { title: "Parent dashboard" }

export default async function ParentPage() {
  const parent = await requireParent()
  const records = await prisma.child.findMany({
    where: { parentId: parent.id },
    include: {
      progress: true,
      quizzes: { where: { status: "finished" }, orderBy: { finishedAt: "desc" }, take: 4 },
    },
    orderBy: { createdAt: "asc" },
  })
  const llm = llmStatus()
  const tallies = tallyStatus(await ensureTallies())

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl">Your learners</h1>
          <p className="mt-1 text-[#5C6578]">
            One account holds every child. Each child keeps a separate year, interests, streak, and points.
            {" "}
            {llm.enabled
              ? `Fresh questions and the guide can use ${llm.model}. Seeded facts still set the numbers.`
              : "Fresh questions and the guide use the built-in coach until you add an LLM API key."}
            {" "}
            Live player tallies are checked weekly
            {tallies.nextCheck ? ` (next check ${tallies.nextCheck})` : ""}. Weekly is enough: the numbers
            move, but a child should meet the same fact all week.
          </p>
        </div>
      </div>

      {records.length === 0 ? (
        <section className="rounded-[2rem] bg-white p-6 ring-1 ring-[#F0DCC4]">
          <h2 className="text-2xl">Add your first child</h2>
          <p className="mt-2 text-sm leading-6 text-[#5C6578]">
            Choose a year level and a few interests. Practice questions will mix those interests
            with the usual topics.
          </p>
          <Link
            href="/parent/child/new"
            className="mt-4 inline-flex h-14 items-center rounded-full bg-[#FF6A3D] px-6 text-lg font-semibold text-white"
          >
            Add a child
          </Link>
        </section>
      ) : (
        <div className="space-y-4">
          {records.map((record) => {
            const child = toChildView(record)
            const stats = subjectStats(record.progress)
            return (
              <article key={child.id} className="rounded-[2rem] bg-white p-5 ring-1 ring-[#F0DCC4]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl">
                      <span className="mr-2" aria-hidden="true">
                        {avatarEmoji(child.avatar)}
                      </span>
                      {child.name}
                    </h2>
                    <p className="text-sm text-[#5C6578]">
                      {yearLabel(child.yearLevel)} · {child.points} points · {child.streak}-day streak
                    </p>
                  </div>
                  <Link href={`/parent/child/${child.id}`} className="text-sm font-semibold text-[#E24E22]">
                    Details
                  </Link>
                </div>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {child.interests.map((interest) => {
                    const item = interestById(interest)
                    return (
                      <li key={interest} className="rounded-full bg-[#EAF0FF] px-3 py-1 text-xs font-semibold">
                        {item.emoji} {item.label}
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-4 space-y-3">
                  {stats.map((subject) => (
                    <Progress key={subject.id} value={subject.pct} indicatorClassName={subject.bar}>
                      <span className="text-sm font-semibold">{subject.label}</span>
                      <span className="ml-auto text-sm text-[#5C6578]">
                        {subject.attempted ? `${subject.pct}%` : "Not yet"}
                      </span>
                    </Progress>
                  ))}
                </div>
                {record.quizzes[0] && (
                  <p className="mt-3 text-sm text-[#5C6578]">
                    Latest: {record.quizzes[0].subject} {record.quizzes[0].score}/{record.quizzes[0].total}
                    {record.quizzes[0].finishedAt ? ` · ${ago(record.quizzes[0].finishedAt)}` : ""}
                  </p>
                )}
                <Link
                  href={`/play/${child.id}`}
                  className="mt-4 inline-flex h-12 items-center rounded-full bg-[#1E2430] px-5 font-semibold text-white"
                >
                  Practise as {child.name}
                </Link>
              </article>
            )
          })}
          <Link
            href="/parent/child/new"
            className="inline-flex h-12 items-center rounded-full border border-[#F0DCC4] bg-white px-5 font-semibold"
          >
            Add another child
          </Link>
        </div>
      )}
      <InstallHint />
    </div>
  )
}
