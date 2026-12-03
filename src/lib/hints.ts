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

const TOPIC_HINTS: Record<string, string> = {
  shapes:
    "Look at the shape. Count the sides or corners, or picture a square corner. This one is not a sum.",
  measurement: "Picture the two things. Which is longer, taller, or heavier? You are comparing, not adding a long list.",
  number: "Look at the numbers. Which is bigger, or which number comes next when you count?",
  operations: "Find the numbers. Decide if you should add them together or take one away.",
  multiply: "Think in groups. How many groups, and how many in each group?",
  fractions: "Picture one whole split into equal parts. How many parts does the question use?",
  patterns: "Say the pattern out loud. What repeats, or what is added each time?",
  stats: "Count what the question already tells you. You may need to add the groups, or think about an equal chance.",
  reading: "Read the short passage again. The answer is in one of the sentences.",
  spelling: "Say the word slowly and listen to each sound. Then match those sounds to the letters.",
  grammar: "Check the start and the end. Does it need a capital letter or a full stop?",
  living: "Ask if it grows, eats, or breathes. Living things do. Toys, rocks, and balls do not.",
  materials: "Ask what it is made of, and if it is a solid, a liquid, or a gas.",
  earth: "Think about day and night, weather, or the sky. What is the question asking about the world?",
  physical: "Look for a push, a pull, a sound, or light. Name the force or the sense.",
}

export function coachHint(
  question: {
    subject: SubjectId
    answer: string
    explanation: string
    topicId?: string
    prompt?: string
  },
  step: 1 | 2,
) {
  if (step === 1) return firstHint(question)
  const hidden = question.explanation.split(question.answer).join("the matching choice")
  return `Here is one way through it. ${hidden} You still tap the choice yourself.`
}

function firstHint(question: { subject: SubjectId; topicId?: string; prompt?: string }) {
  const prompt = (question.prompt ?? "").toLowerCase()
  if (prompt.includes("angle") || prompt.includes("corner") || prompt.includes("sides")) {
    return TOPIC_HINTS.shapes
  }
  if (prompt.includes("rhyme")) return "Say the word, then say each choice. Pick the one that ends with the same sound."
  if (question.topicId && TOPIC_HINTS[question.topicId]) return TOPIC_HINTS[question.topicId]
  return STEP_ONE[question.subject]
}

export async function coachHintWithModel(input: {
  yearLevel: number
  subject: SubjectId
  topicId?: string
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
