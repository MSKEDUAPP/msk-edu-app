import Link from "next/link"
import { redirect } from "next/navigation"
import { SignupForm } from "@/components/auth-forms"
import { Logo } from "@/components/logo"
import { getParent } from "@/lib/auth"

export const metadata = { title: "Create account" }

export default async function SignupPage() {
  if (await getParent()) redirect("/parent")
  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col px-4 py-8">
      <Link href="/" className="mb-8 flex items-center gap-2 font-heading text-xl">
        <Logo className="size-10" />
        WonderQuest
      </Link>
      <h1 className="text-4xl">Parents and carers start here</h1>
      <p className="mt-2 mb-6 text-[#5C6578]">
        You will add each child next: name, year level, and the interests that shape their questions.
      </p>
      <SignupForm />
    </main>
  )
}
