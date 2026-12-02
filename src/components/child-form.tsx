"use client"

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
  return (
    <form action={formAction} className="space-y-6">
      {child && <input type="hidden" name="childId" value={child.id} />}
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
          {YEAR_LEVELS.map((year) => (
            <label key={year.id} className="cursor-pointer">
              <input
                type="radio"
                name="yearLevel"
                value={year.id}
                defaultChecked={child?.yearLevel === year.id}
                className="peer sr-only"
                required
              />
              <span className="flex min-h-14 items-center justify-center rounded-2xl border border-[#F0DCC4] bg-white px-2 text-center text-sm font-semibold peer-checked:border-[#FF6A3D] peer-checked:bg-[#FF6A3D] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#FF6A3D]">
                {year.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Avatar</legend>
        <div className="grid grid-cols-4 gap-2">
          {AVATARS.map((avatar) => (
            <label key={avatar.id} className="cursor-pointer">
              <input
                type="radio"
                name="avatar"
                value={avatar.id}
                defaultChecked={child ? child.avatar === avatar.id : avatar.id === "fox"}
                className="peer sr-only"
              />
              <span className="flex min-h-16 flex-col items-center justify-center rounded-2xl border border-[#F0DCC4] bg-white text-2xl peer-checked:border-[#0F9B8E] peer-checked:bg-[#E7F7F4] peer-focus-visible:ring-2 peer-focus-visible:ring-[#0F9B8E]">
                <span aria-hidden="true">{avatar.emoji}</span>
                <span className="text-xs font-semibold text-[#1E2430]">{avatar.label}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Interests</legend>
        <p className="text-sm leading-6 text-[#5C6578]">
          Pick what they love. Practice mixes those topics with ordinary questions, and the themed
          ones use real facts.
        </p>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <label key={interest.id} className="cursor-pointer">
              <input
                type="checkbox"
                name="interests"
                value={interest.id}
                defaultChecked={child?.interests.includes(interest.id)}
                className="peer sr-only"
              />
              <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#F0DCC4] bg-white px-3 text-sm font-semibold peer-checked:border-[#3A6FF0] peer-checked:bg-[#3A6FF0] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#3A6FF0]">
                <span aria-hidden="true">{interest.emoji}</span>
                {interest.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <SubmitButton className="w-full" pendingLabel="Saving…">
        {child ? "Save changes" : "Create profile"}
      </SubmitButton>
    </form>
  )
}
