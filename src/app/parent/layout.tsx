import type { ReactNode } from "react"
import Link from "next/link"
import { logout } from "@/lib/actions"
import { requireParent } from "@/lib/auth"
import { Logo } from "@/components/logo"

export default async function ParentLayout({ children }: { children: ReactNode }) {
  const parent = await requireParent()
  return (
    <div className="min-h-full">
      <header className="border-b border-[#F0DCC4] bg-white/80">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/parent" className="flex items-center gap-2 font-heading text-xl">
            <Logo className="size-9" />
            WonderQuest
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden font-semibold sm:inline">{parent.name}</span>
            <form action={logout}>
              <button type="submit" className="font-semibold text-[#5C6578]">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-6">{children}</main>
    </div>
  )
}
