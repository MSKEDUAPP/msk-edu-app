"use client"

import Link from "next/link"
import { useActionState } from "react"
import { login, loginDemo, signup, type FormState } from "@/lib/actions"
import { SubmitButton } from "@/components/submit-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function ErrorNote({ error }: { error?: string }) {
  if (!error) return null
  return (
    <p className="rounded-2xl bg-[#FFE1D6] px-4 py-3 text-sm font-semibold text-[#9A3412]" role="alert">
      {error}
    </p>
  )
}

export function LoginForm() {
  const [state, action] = useActionState(login, {} as FormState)
  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        <ErrorNote error={state.error} />
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <SubmitButton className="w-full" pendingLabel="Logging in…">
          Log in
        </SubmitButton>
      </form>
      <form action={loginDemo}>
        <Button type="submit" variant="secondary" className="h-auto w-full whitespace-normal py-3">
          Try the demo family
        </Button>
        <p className="mt-2 text-center text-xs leading-5 text-[#5C6578]">
          demo@wonderquest.local · password wonderquest · PIN 1234
        </p>
      </form>
      <p className="text-center text-sm">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-[#E24E22]">
          Create a parent account
        </Link>
      </p>
    </div>
  )
}

export function SignupForm() {
  const [state, action] = useActionState(signup, {} as FormState)
  return (
    <form action={action} className="space-y-4">
      <ErrorNote error={state.error} />
      <div className="space-y-2">
        <Label htmlFor="name">Your name</Label>
        <Input id="name" name="name" autoComplete="name" required placeholder="Alex" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="pin">4-digit grown-up PIN</Label>
        <Input
          id="pin"
          name="pin"
          inputMode="numeric"
          autoComplete="off"
          pattern="[0-9]{4}"
          maxLength={4}
          required
          placeholder="1234"
        />
        <p className="text-sm text-[#5C6578]">Your child needs this PIN to leave practice mode.</p>
      </div>
      <SubmitButton className="w-full" pendingLabel="Creating account…">
        Create account
      </SubmitButton>
      <p className="text-center text-sm">
        Already joined?{" "}
        <Link href="/login" className="font-semibold text-[#E24E22]">
          Log in
        </Link>
      </p>
    </form>
  )
}
