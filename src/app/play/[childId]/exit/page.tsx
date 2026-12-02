"use client"

import { useActionState } from "react"
import { useParams } from "next/navigation"
import { checkPin, type FormState } from "@/lib/actions"
import { SubmitButton } from "@/components/submit-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function ExitPage() {
  const params = useParams<{ childId: string }>()
  const [state, action] = useActionState(checkPin, {} as FormState)
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-4xl">Grown-ups only</h1>
      <p className="text-[#5C6578]">Enter the 4-digit PIN to open the parent dashboard.</p>
      <input type="hidden" name="childId" value={params.childId} />
      {state.error && (
        <p className="rounded-2xl bg-[#FFE1D6] px-4 py-3 text-sm font-semibold" role="alert">
          {state.error}
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="pin">PIN</Label>
        <Input id="pin" name="pin" inputMode="numeric" autoComplete="off" pattern="[0-9]{4}" maxLength={4} required />
      </div>
      <SubmitButton className="w-full" pendingLabel="Checking…">
        Unlock
      </SubmitButton>
    </form>
  )
}
