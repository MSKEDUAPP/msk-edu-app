"use client"

import { useState } from "react"
import type { Question } from "@/content/curriculum"

export function SampleQuestion({ question }: { question: Question }) {
  const [picked, setPicked] = useState<string | null>(null)
  const revealed = picked !== null
  return (
    <div className="rounded-[2rem] bg-white p-5 shadow-[0_16px_50px_rgba(255,106,61,0.12)] ring-1 ring-[#F0DCC4]">
      <div className="flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wide">
        <span className="rounded-full bg-[#FFF1EA] px-3 py-1 text-[#C2410C]">Maths</span>
        <span className="rounded-full bg-[#EAF0FF] px-3 py-1 text-[#2747B5]">⚽ Soccer fact</span>
      </div>
      <p className="mt-4 text-xl leading-snug font-semibold">{question.prompt}</p>
      <div className="mt-4 grid gap-2">
        {question.choices.map((choice) => {
          const selected = picked === choice
          const correct = choice === question.answer
          let tone = "border-[#F0DCC4]"
          if (revealed && correct) tone = "border-[#0F9B8E] bg-[#E7F7F4]"
          else if (revealed && selected) tone = "border-[#E7B3A2] bg-[#FFF1EA]"
          return (
            <button
              key={choice}
              type="button"
              onClick={() => setPicked(choice)}
              className={`min-h-12 rounded-2xl border px-4 text-left font-semibold ${tone}`}
            >
              {choice}
            </button>
          )
        })}
      </div>
      {revealed && (
        <p className="mt-4 text-sm leading-6 text-[#3E4654]" role="status">
          <span className="font-semibold">{picked === question.answer ? "Yes. " : "Not quite. "}</span>
          {question.explanation}
        </p>
      )}
    </div>
  )
}
