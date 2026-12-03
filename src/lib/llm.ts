import { FACTS } from "@/content/facts"
import type { Fact, InterestId, SubjectId } from "@/content/curriculum"
import type { StoredQuestion } from "@/lib/quiz/types"

const BLOCKED =
  /\b(kill|killing|blood|gun|weapon|sex|drug|suicide|hate|stupid|idiot|dumb)\b/i

export function llmStatus() {
  const key = process.env.LLM_API_KEY?.trim()
  return {
    enabled: Boolean(key),
    model: process.env.LLM_MODEL?.trim() || "gpt-4o-mini",
    baseUrl: (process.env.LLM_BASE_URL?.trim() || "https://api.openai.com/v1").replace(
      /\/$/,
      "",
    ),
  }
}

type RawQuestion = {
  factId?: string
  prompt?: string
  choices?: string[]
  answer?: string
  explanation?: string
}

export async function generateFreshQuestions(input: {
  yearLevel: number
  subject: SubjectId
  topicTitle: string
  interests: InterestId[]
  count: number
}): Promise<StoredQuestion[]> {
  const status = llmStatus()
  if (!status.enabled) return []

  const facts = FACTS.filter(
    (fact) =>
      input.interests.includes(fact.interest) && fact.subjects.includes(input.subject),
  ).slice(0, 8)
  if (!facts.length) return []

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
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You write safe, age-appropriate Australian primary-school practice questions. Use only the facts provided. Do not invent statistics, names, or dates. Return JSON only.",
          },
          {
            role: "user",
            content: JSON.stringify({
              task: `Write ${input.count} multiple-choice questions for a ${yearName} child.`,
              subject: input.subject,
              topic: input.topicTitle,
              rules: [
                "Each question must use exactly one factId from the list.",
                "Quote at least one anchor string from that fact in the prompt or explanation.",
                "The answer must be one of 3 or 4 short choices.",
                "The explanation should show the working and mention that the fact has a source and date.",
                "Keep language friendly. No scary, violent, or personal content.",
                "Do not copy more than a short phrase from the fact summary.",
              ],
              facts: facts.map((fact) => ({
                factId: fact.id,
                interest: fact.interest,
                summary: fact.summary,
                source: fact.source,
                asOf: fact.asOf,
                anchors: fact.anchors,
              })),
              shape: {
                questions: [
                  {
                    factId: "string",
                    prompt: "string",
                    choices: ["string"],
                    answer: "string",
                    explanation: "string",
                  },
                ],
              },
            }),
          },
        ],
      }),
    })
    if (!response.ok) return []
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const text = payload.choices?.[0]?.message?.content
    if (!text) return []
    return validate(text, facts, input.subject).slice(0, input.count)
  } catch {
    return []
  } finally {
    clearTimeout(timer)
  }
}

function validate(text: string, facts: Fact[], subject: SubjectId) {
  const cleaned = text.replace(/```json|```/g, "").trim()
  let parsed: { questions?: RawQuestion[] }
  try {
    parsed = JSON.parse(cleaned) as { questions?: RawQuestion[] }
  } catch {
    return []
  }
  const questions = Array.isArray(parsed.questions) ? parsed.questions : []
  const accepted: StoredQuestion[] = []
  questions.forEach((item, index) => {
    const fact = facts.find((candidate) => candidate.id === item.factId)
    if (!fact || !item.prompt || !item.explanation || !item.answer) return
    const choices = (item.choices ?? []).map((choice) => choice.trim()).filter(Boolean)
    const answer = item.answer.trim()
    const prompt = item.prompt.trim()
    const explanation = item.explanation.trim()
    if (choices.length < 3 || choices.length > 4) return
    if (new Set(choices).size !== choices.length) return
    if (!choices.includes(answer)) return
    if (prompt.length < 12 || explanation.length < 12) return
    if (BLOCKED.test(`${prompt} ${explanation} ${choices.join(" ")}`)) return
    const haystack = `${prompt} ${explanation}`.toLowerCase()
    const anchored = fact.anchors.some((anchor) => haystack.includes(anchor.toLowerCase()))
    if (!anchored) return
    accepted.push({
      id: `llm-${fact.id}-${index}`,
      bankId: `llm-${fact.id}-${index}`,
      subject,
      topicId: fact.topics[0] ?? "reading",
      prompt,
      choices,
      answer,
      explanation,
      interest: fact.interest,
      factId: fact.id,
      origin: "llm",
    })
  })
  return accepted
}
