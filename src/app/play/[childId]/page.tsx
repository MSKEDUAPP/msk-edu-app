import Link from "next/link"
import { SUBJECTS, interestById } from "@/content/curriculum"
import { requireChild } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { subjectStats } from "@/lib/stats"
import { startQuiz } from "@/lib/actions"
import { SubmitButton } from "@/components/submit-button"

export default async function ChildHomePage({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params
  const { child } = await requireChild(childId)
  const progress = await prisma.topicProgress.findMany({ where: { childId: child.id } })
  const active = await prisma.quiz.findFirst({
    where: { childId: child.id, status: "active" },
    orderBy: { createdAt: "desc" },
  })
  const stats = subjectStats(progress)
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-4xl">Hi {child.name}</h1>
        <p className="mt-1 text-[#5C6578]">
          {child.streak > 0
            ? `${child.streak}-day streak. `
            : "Finish a quiz today to start a streak. "}
          Questions can include{" "}
          {child.interests.map((id) => interestById(id).label.toLowerCase()).join(", ")}.
        </p>
      </div>
      {active && (
        <Link
          href={`/play/${child.id}/run/${active.id}`}
          className="block rounded-3xl bg-[#FFF4D6] px-4 py-4 font-semibold"
        >
          You have a quiz in progress. Tap to continue.
        </Link>
      )}
      <section className="rounded-[2rem] bg-[#1E2430] p-5 text-white">
        <h2 className="text-2xl text-white">Today&apos;s mix</h2>
        <p className="mt-1 text-sm text-[#F6E7D4]">
          A short quiz in one subject, half interest facts and half ordinary topics.
        </p>
        <div className="mt-4 grid gap-2">
          {SUBJECTS.map((subject) => (
            <form key={subject.id} action={startQuiz}>
              <input type="hidden" name="childId" value={child.id} />
              <input type="hidden" name="subject" value={subject.id} />
              <input type="hidden" name="topicId" value="mix" />
              <SubmitButton
                pendingLabel="Mixing questions…"
                className="w-full bg-white text-[#1E2430] hover:bg-[#FFF6EA]"
              >
                {subject.label} mix
              </SubmitButton>
            </form>
          ))}
        </div>
      </section>
      <section className="grid gap-3">
        {stats.map((subject) => (
          <Link
            key={subject.id}
            href={`/play/${child.id}/${subject.id}`}
            className={`rounded-3xl p-5 ${subject.soft}`}
          >
            <h2 className="text-2xl">{subject.label}</h2>
            <p className="text-sm">{subject.blurb}</p>
            <p className="mt-2 text-sm font-semibold">
              {subject.attempted ? `${subject.pct}% correct so far` : "Ready when you are"}
            </p>
          </Link>
        ))}
      </section>
    </div>
  )
}
