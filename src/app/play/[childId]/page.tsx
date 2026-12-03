import Link from "next/link"
import { SUBJECTS, interestById } from "@/content/curriculum"
import { PackButton } from "@/components/pack-button"
import { requireChild } from "@/lib/auth"
import { sydneyDate } from "@/lib/dates"
import { prisma } from "@/lib/db"
import { DAILY_BONUS, levelFor, nextGoal, streakDots } from "@/lib/game"
import { subjectStats } from "@/lib/stats"
import { startQuiz } from "@/lib/actions"
import { SubmitButton } from "@/components/submit-button"

export default async function ChildHomePage({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params
  const { child } = await requireChild(childId)
  const progress = await prisma.topicProgress.findMany({ where: { childId: child.id } })
  const badges = await prisma.earnedBadge.findMany({ where: { childId: child.id } })
  const quizCount = await prisma.quiz.count({ where: { childId: child.id, status: "finished" } })
  const active = await prisma.quiz.findFirst({
    where: { childId: child.id, status: "active" },
    orderBy: { createdAt: "desc" },
  })
  const stats = subjectStats(progress)
  const today = sydneyDate()
  const level = levelFor(child.points)
  const dots = streakDots(child.streak, child.lastPracticeDate, today)
  const goal = nextGoal({
    points: child.points,
    streak: child.streak,
    quizzes: quizCount,
    earned: badges.map((badge) => badge.badgeId),
  })
  const questDone = child.lastPracticeDate === today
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
      <section className="rounded-[2rem] bg-[#FFF4D6] p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#8A5A00]">
              {level.emoji} Level · {level.name}
            </p>
            <h2 className="text-2xl">{questDone ? "Quest complete" : "Today's quest"}</h2>
            <p className="text-sm leading-6">
              {questDone
                ? "You showed up today. Come back tomorrow for another bonus and to keep the streak."
                : `Finish one quiz for ${DAILY_BONUS} bonus points. The streak grows when you come back on the next day.`}
            </p>
          </div>
        </div>
        <ol className="mt-3 flex gap-1" aria-label="Last seven days">
          {dots.map((dot) => (
            <li
              key={dot.date}
              className={`h-3 flex-1 rounded-full ${dot.practised ? "bg-[#FF6A3D]" : "bg-white"} ${dot.today ? "ring-2 ring-[#1E2430]" : ""}`}
            />
          ))}
        </ol>
        {goal && (
          <p className="mt-3 text-sm font-semibold">
            Next: {goal.label} · {goal.have} of {goal.need}
          </p>
        )}
        {level.remaining > 0 && (
          <p className="text-sm text-[#5C6578]">{level.remaining} points to the next level.</p>
        )}
      </section>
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
      <PackButton childId={child.id} />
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
