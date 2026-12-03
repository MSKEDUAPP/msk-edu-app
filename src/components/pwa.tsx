"use client"

import { useEffect, useState } from "react"

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return
    navigator.serviceWorker.register("/sw.js").catch(() => {})
  }, [])
  return null
}

export function InstallHint() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setDeferred(event as BeforeInstallPromptEvent)
    }
    window.addEventListener("beforeinstallprompt", onPrompt)
    return () => window.removeEventListener("beforeinstallprompt", onPrompt)
  }, [])

  if (hidden) return null

  return (
    <aside className="install-hint rounded-3xl border border-[#F0DCC4] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-heading text-lg text-[#1E2430]">Add it to the home screen</p>
          <p className="mt-1 text-sm leading-6 text-[#5C6578]">
            WonderQuest works like an app on a phone or tablet. On iPhone or iPad, use Share, then
            Add to Home Screen. On Android, use the install prompt or the browser menu.
          </p>
        </div>
        <button
          type="button"
          className="text-sm text-[#5C6578]"
          onClick={() => setHidden(true)}
          aria-label="Hide install tip"
        >
          Hide
        </button>
      </div>
      {deferred && (
        <button
          type="button"
          className="mt-3 h-11 rounded-full bg-[#1E2430] px-4 text-sm font-semibold text-white"
          onClick={async () => {
            await deferred.prompt()
            setDeferred(null)
          }}
        >
          Install WonderQuest
        </button>
      )}
    </aside>
  )
}
