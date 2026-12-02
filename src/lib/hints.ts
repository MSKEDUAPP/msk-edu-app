import type { SubjectId } from "@/content/curriculum"
import { llmStatus } from "@/lib/llm"

const STEP_ONE: Record<SubjectId, string> = {
  maths:
    "Find the numbers in the question. Decide if you should add, take away, share, or compare. You can jot the sum down. Leave the tap until you have had a go.",
  english:
    "Read it once more, slowly. Look for a capital letter, a full stop, or the spelling that matches the sound. The choice is still yours.",
  science:
    "Ask what kind of idea this is: a living thing, a material, Earth and space, or a push and a pull. Cross out the choice that cannot be true.",
}

export function coachHint(
  question: { subject: SubjectId; answer: string; explanation: string },
  step: 1 | 2,
) {
  if (step === 1) return STEP_ONE[question.subject]
  const hidden = question.explanation.split(question.answer).join("the matching choice")
  return `Here is one way through it. ${hidden} You still tap the choice yourself.`
}

export async function coachHintWithModel(input: {
  yearLevel: number
  subject: SubjectId
  prompt: string
  choices: string[]
  answer: string
  explanation: string
  step: 1 | 2
}) {
  const seeded = coachHint(input, input.step)
  const status = llmStatus()
  if (!status.enabled) return { hint: seeded, source: "guide" as const }
  const yearName = input.yearLevel === 0 ? "Foundation" : `Year ${input.yearLevel}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(`${status.baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${process.env.LLM_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: status.model,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content:
              "You are a warm tutor for an Australian primary student. Use short sentences. Never insult. Never add scary or personal content.",
          },
          {
            role: "user",
            content: JSON.stringify({
              year: yearName,
              subject: input.subject,
              question: input.prompt,
              choices: input.choices,
              correctChoice: input.answer,
              explanation: input.explanation,
              step: input.step,
              rules:
                input.step === 1
                  ? [
                      "Give one hint in under 45 words.",
                      "Do not say which choice is correct.",
                      "Do not include the correct choice text.",
                      "Tell the child what to look at next.",
                    ]
                  : [
                      "Give a short worked explanation in under 70 words.",
                      "You may show the working, then name the correct choice at the end.",
                      "The child will still tap it themselves.",
                    ],
            }),
          },
        ],
      }),
    })
    if (!response.ok) return { hint: seeded, source: "guide" as const }
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const text = payload.choices?.[0]?.message?.content?.trim()
    if (!text || text.length < 8 || text.length > 500) return { hint: seeded, source: "guide" as const }
    if (input.step === 1 && text.toLowerCase().includes(input.answer.toLowerCase())) {
      return { hint: seeded, source: "guide" as const }
    }
    return { hint: text, source: "fresh" as const }
  } catch {
    return { hint: seeded, source: "guide" as const }
  } finally {
    clearTimeout(timer)
  }
}
