import Link from "next/link"
import type { ReactNode } from "react"
import { ChildNav } from "@/components/child-nav"
import { avatarEmoji, yearLabel } from "@/content/curriculum"
import { requireChild } from "@/lib/auth"
import { sydneyDate } from "@/lib/dates"
import { levelFor } from "@/lib/game"

export default async function PlayLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ childId: string }>
}) {
  const { childId } = await params
  const { child } = await requireChild(childId)
  const practisedToday = child.lastPracticeDate === sydneyDate()
  const level = levelFor(child.points)
  return (
    <div className="min-h-full pb-24">
      <header className="sticky top-0 z-20 border-b border-[#F0DCC4] bg-[#FFF6EA]/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link href={`/play/${child.id}`} className="font-heading text-lg">
            <span className="mr-1" aria-hidden="true">
              {avatarEmoji(child.avatar)}
            </span>
            {child.name}
          </Link>
          <p className="text-right text-xs font-semibold text-[#5C6578]">
            {yearLabel(child.yearLevel)}
            <br />
            {level.emoji} {level.name} · {child.points} pts · {child.streak} day{child.streak === 1 ? "" : "s"}
            {practisedToday ? " · today" : ""}
          </p>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-5">{children}</main>
      <ChildNav childId={child.id} />
    </div>
  )
}
