import { BADGES } from "@/content/badges"
import { requireChild } from "@/lib/auth"
import { prisma } from "@/lib/db"

export const metadata = { title: "Badges" }

export default async function BadgesPage({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params
  const { child } = await requireChild(childId)
  const earned = await prisma.earnedBadge.findMany({ where: { childId: child.id } })
  const have = new Set(earned.map((badge) => badge.badgeId))
  return (
    <div className="space-y-4">
      <h1 className="text-4xl">Badges</h1>
      <p className="text-[#5C6578]">
        {have.size} of {BADGES.length} earned. Points: {child.points}. Streak: {child.streak} day
        {child.streak === 1 ? "" : "s"}.
      </p>
      <ul className="grid grid-cols-2 gap-3">
        {BADGES.map((badge) => {
          const owned = have.has(badge.id)
          return (
            <li
              key={badge.id}
              className={`rounded-3xl p-4 ${owned ? "bg-white ring-1 ring-[#F0DCC4]" : "bg-[#F6E7D4]/70 text-[#5C6578]"}`}
            >
              <span className={`text-3xl ${owned ? "" : "grayscale"}`} aria-hidden="true">
                {badge.emoji}
              </span>
              <h2 className="mt-2 text-lg">{badge.name}</h2>
              <p className="text-xs leading-5">{owned ? "Earned" : badge.hint}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
