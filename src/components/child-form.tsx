"use client"

import { useState } from "react"
import { useActionState } from "react"
import { AVATARS, INTERESTS, YEAR_LEVELS } from "@/content/curriculum"
import type { ChildView } from "@/lib/auth"
import type { FormState } from "@/lib/actions"
import { SubmitButton } from "@/components/submit-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function ChildForm({
  action,
  child,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>
  child?: ChildView
}) {
  const [state, formAction] = useActionState(action, {})
  const [yearLevel, setYearLevel] = useState<number | null>(child?.yearLevel ?? null)
  const [avatar, setAvatar] = useState(child?.avatar ?? "fox")
  const [interests, setInterests] = useState<string[]>(child?.interests ?? [])

  function toggleInterest(id: string) {
    setInterests((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  return (
    <form action={formAction} className="space-y-6">
      {child && <input type="hidden" name="childId" value={child.id} />}
      {yearLevel !== null && <input type="hidden" name="yearLevel" value={yearLevel} />}
      <input type="hidden" name="avatar" value={avatar} />
      {interests.map((id) => (
        <input key={id} type="hidden" name="interests" value={id} />
      ))}
      {state.error && (
        <p className="rounded-2xl bg-[#FFE1D6] px-4 py-3 text-sm font-semibold text-[#9A3412]" role="alert">
          {state.error}
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="child-name">First name</Label>
        <Input id="child-name" name="name" defaultValue={child?.name} maxLength={24} required placeholder="Maya" />
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Year level</legend>
        <p className="text-sm text-[#5C6578]">
          Foundation is also called Prep, Kindergarten, or Reception, depending on the state.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {YEAR_LEVELS.map((year) => {
            const selected = yearLevel === year.id
            return (
              <button
                key={year.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setYearLevel(year.id)}
                className={`min-h-14 rounded-2xl border px-2 text-center text-sm font-semibold ${
                  selected
                    ? "border-[#FF6A3D] bg-[#FF6A3D] text-white"
                    : "border-[#F0DCC4] bg-white text-[#1E2430]"
                }`}
              >
                {year.label}
              </button>
            )
          })}
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Avatar</legend>
        <div className="grid grid-cols-4 gap-2">
          {AVATARS.map((item) => {
            const selected = avatar === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setAvatar(item.id)}
                className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border text-2xl ${
                  selected
                    ? "border-[#0F9B8E] bg-[#E7F7F4]"
                    : "border-[#F0DCC4] bg-white"
                }`}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span className="text-xs font-semibold text-[#1E2430]">{item.label}</span>
              </button>
            )
          })}
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Interests</legend>
        <p className="text-sm leading-6 text-[#5C6578]">
          Pick what they love. Practice mixes those topics with ordinary questions, and the themed
          ones use real facts.
        </p>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((interest) => {
            const selected = interests.includes(interest.id)
            return (
              <button
                key={interest.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleInterest(interest.id)}
                className={`inline-flex min-h-12 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${
                  selected
                    ? "border-[#3A6FF0] bg-[#3A6FF0] text-white"
                    : "border-[#F0DCC4] bg-white text-[#1E2430]"
                }`}
              >
                <span aria-hidden="true">{interest.emoji}</span>
                {interest.label}
              </button>
            )
          })}
        </div>
      </fieldset>
      <SubmitButton className="w-full" pendingLabel="Saving…">
        {child ? "Save changes" : "Create profile"}
      </SubmitButton>
    </form>
  )
}
