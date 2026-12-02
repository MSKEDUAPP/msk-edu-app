"use client"

import { useState } from "react"

export function SpeakButton({ text, label = "Read aloud" }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false)

  function speak() {
    if (typeof window === "undefined" || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = "en-AU"
    utterance.rate = 0.92
    const voice =
      window.speechSynthesis.getVoices().find((item) => item.lang === "en-AU") ??
      window.speechSynthesis.getVoices().find((item) => item.lang.startsWith("en"))
    if (voice) utterance.voice = voice
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  return (
    <button
      type="button"
      onClick={speak}
      className="inline-flex h-10 items-center rounded-full border border-[#F0DCC4] bg-white px-3 text-sm font-semibold"
    >
      {speaking ? "Reading…" : label}
    </button>
  )
}
