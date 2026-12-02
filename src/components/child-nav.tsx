"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export function ChildNav({ childId }: { childId: string }) {
  const path = usePathname()
  const items = [
    { href: `/play/${childId}`, label: "Home", icon: "🏠" },
    { href: `/play/${childId}/badges`, label: "Badges", icon: "🏅" },
    { href: `/play/${childId}/exit`, label: "Grown-ups", icon: "🔒" },
  ]
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#F0DCC4] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto grid max-w-3xl grid-cols-3">
        {items.map((item) => {
          const active =
            item.href === `/play/${childId}` ? path === item.href : path.startsWith(item.href)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-semibold ${
                  active ? "text-[#E24E22]" : "text-[#5C6578]"
                }`}
              >
                <span aria-hidden="true" className="text-lg">
                  {item.icon}
                </span>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
