import type { InterestId, SubjectId } from "@/content/curriculum"

export type StoredQuestion = {
  id: string
  bankId: string
  subject: SubjectId
  topicId: string
  prompt: string
  choices: string[]
  answer: string
  explanation: string
  interest: InterestId | null
  factId: string | null
  origin: "bank" | "llm"
}

export type PublicQuestion = Omit<StoredQuestion, "answer" | "explanation">

export type StoredAnswer = {
  questionId: string
  choice: string
  correct: boolean
}

export function toPublic(question: StoredQuestion): PublicQuestion {
  return {
    id: question.id,
    bankId: question.bankId,
    subject: question.subject,
    topicId: question.topicId,
    prompt: question.prompt,
    choices: question.choices,
    interest: question.interest,
    factId: question.factId,
    origin: question.origin,
  }
}
