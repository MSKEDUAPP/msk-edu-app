import Link from "next/link"
import { redirect } from "next/navigation"
import { LoginForm } from "@/components/auth-forms"
import { Logo } from "@/components/logo"
import { getParent } from "@/lib/auth"

export const metadata = { title: "Log in" }

export default async function LoginPage() {
  if (await getParent()) redirect("/parent")
  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col px-4 py-8">
      <Link href="/" className="mb-8 flex items-center gap-2 font-heading text-xl">
        <Logo className="size-10" />
        WonderQuest
      </Link>
      <h1 className="text-4xl">Welcome back</h1>
      <p className="mt-2 mb-6 text-[#5C6578]">Log in to see your learners and their practice.</p>
      <LoginForm />
    </main>
  )
}
