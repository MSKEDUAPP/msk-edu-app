"use client"

import { useParams } from "next/navigation"
import { OfflinePlayer } from "@/components/offline-player"

export default function SavedPackPage() {
  const params = useParams<{ childId: string }>()
  return (
    <main className="mx-auto min-h-full w-full max-w-3xl px-4 py-6">
      <OfflinePlayer childId={params.childId} />
    </main>
  )
}