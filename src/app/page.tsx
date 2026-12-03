import Link from "next/link"
import { INTERESTS, SUBJECTS } from "@/content/curriculum"
import { QUESTIONS } from "@/content/questions"
import { Logo } from "@/components/logo"
import { InstallHint } from "@/components/pwa"
import { SampleQuestion } from "@/components/sample-question"
import { getParent } from "@/lib/auth"
import { loginDemo } from "@/lib/actions"

const sample = QUESTIONS.find((question) => question.id === "soccer-ronaldo")!

export default async function HomePage() {
  const parent = await getParent()
  return (
    <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-4 pb-16">
      <header className="flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-2 font-heading text-xl">
          <Logo className="size-10" />
          WonderQuest
        </Link>
        <div className="flex items-center gap-2">
          {parent ? (
            <Link
              href="/parent"
              className="inline-flex h-11 items-center rounded-full bg-[#1E2430] px-4 text-sm font-semibold text-white"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="px-3 text-sm font-semibold">
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-11 items-center rounded-full bg-[#FF6A3D] px-4 text-sm font-semibold text-white"
              >
                Start
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="grid items-center gap-8 py-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-bold tracking-wide text-[#0F6E65] uppercase">
            Australian primary · Foundation to Year 6
          </p>
          <h1 className="mt-3 max-w-xl text-5xl leading-[1.05] sm:text-6xl">
            Practice that follows what they love.
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-[#3E4654]">
            Soccer sums. Dinosaur science. Cricket reading. Parents set a year level and a few
            interests, then WonderQuest mixes ordinary topic practice with questions built from
            real, dated facts.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {parent ? (
              <Link
                href="/parent"
                className="inline-flex h-14 items-center justify-center rounded-full bg-[#FF6A3D] px-6 text-lg font-semibold text-white"
              >
                Go to your learners
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="inline-flex h-14 items-center justify-center rounded-full bg-[#FF6A3D] px-6 text-lg font-semibold text-white"
                >
                  Create a parent account
                </Link>
                <form action={loginDemo}>
                  <button
                    type="submit"
                    className="inline-flex h-14 w-full items-center justify-center rounded-full bg-[#FFE7C4] px-6 text-lg font-semibold"
                  >
                    Try the demo family
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
        <SampleQuestion question={sample} />
      </main>

      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {SUBJECTS.map((subject) => (
          <article key={subject.id} className={`rounded-3xl p-5 ${subject.soft}`}>
            <h2 className="text-2xl">{subject.label}</h2>
            <p className="mt-1 text-sm leading-6">{subject.blurb}</p>
          </article>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">How a session works</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["1", "Pick a year and a few interests", "Soccer, dinosaurs, space, AFL, music, and more."],
            ["2", "Take a short quiz", "Topic questions sit beside interest questions with real numbers."],
            ["3", "See the why", "Every answer has an explanation. Facts show a source and an as-of date."],
          ].map(([step, title, copy]) => (
            <li key={step} className="rounded-3xl bg-white p-5 ring-1 ring-[#F0DCC4]">
              <span className="font-heading text-3xl text-[#FF6A3D]">{step}</span>
              <h3 className="mt-2 text-xl">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-[#5C6578]">{copy}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">Interests in the first version</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <li
              key={interest.id}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[#F0DCC4]"
            >
              <span aria-hidden="true" className="mr-1">
                {interest.emoji}
              </span>
              {interest.label}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[2rem] bg-[#1E2430] p-6 text-white">
          <h2 className="text-3xl text-white">For the grown-ups</h2>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-[#F6E7D4]">
            <li>One parent account, several child profiles.</li>
            <li>A PIN keeps practice mode separate from settings.</li>
            <li>Points, streaks, and badges, plus accuracy by subject and topic.</li>
            <li>Works in the browser and can be installed on a phone or tablet.</li>
          </ul>
        </div>
        <InstallHint />
      </section>
    </div>
  )
}
