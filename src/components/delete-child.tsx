"use client"

import { useState } from "react"
import { deleteChild } from "@/lib/actions"
import { Button } from "@/components/ui/button"

export function DeleteChild({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false)
  if (!open) {
    return (
      <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
        Delete profile
      </Button>
    )
  }
  return (
    <form action={deleteChild} className="space-y-3 rounded-2xl bg-[#FFF1EA] p-4">
      <input type="hidden" name="childId" value={id} />
      <p className="text-sm leading-6">
        Delete {name}&apos;s profile, quizzes, points, and badges? This cannot be undone.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="destructive">
          Yes, delete
        </Button>
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
          Keep profile
        </Button>
      </div>
    </form>
  )
}
