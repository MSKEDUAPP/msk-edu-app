"use client"

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-4xl">Something snagged</h1>
      <p className="mt-2 text-[#5C6578]">The page did not load. You can try again.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 h-12 rounded-full bg-[#FF6A3D] px-5 font-semibold text-white"
      >
        Try again
      </button>
    </main>
  )
}
