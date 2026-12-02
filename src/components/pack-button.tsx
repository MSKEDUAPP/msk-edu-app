"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createOfflinePack } from "@/lib/actions"
import { savePack } from "@/lib/offline-store"
import { Button } from "@/components/ui/button"

export function PackButton({ childId }: { childId: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  return (
    <div className="rounded-3xl bg-white p-4 ring-1 ring-[#F0DCC4]">
      <h2 className="text-xl">Pack for later</h2>
      <p className="mt-1 text-sm leading-6 text-[#5C6578]">
        Save a Maths, English, and Science quiz on this device. You can play them if the connection
        drops, then the scores wait here until you are online again.
      </p>
      {note && <p className="mt-2 text-sm font-semibold">{note}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={pending}
          onClick={async () => {
            setPending(true)
            try {
              const pack = await createOfflinePack(childId)
              await savePack(pack)
              setNote("Saved on this device.")
              router.refresh()
            } catch {
              setNote("Could not save a pack just now.")
            } finally {
              setPending(false)
            }
          }}
        >
          {pending ? "Saving…" : "Save a pack"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push(`/saved/${childId}`)}>
          Open saved pack
        </Button>
      </div>
    </div>
  )
}
