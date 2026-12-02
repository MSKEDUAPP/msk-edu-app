import { SUBJECTS, TOPICS, type SubjectId } from "@/content/curriculum"

export type ProgressRow = {
  subject: string
  topicId: string
  attempted: number
  correct: number
}

export function subjectStats(progress: ProgressRow[]) {
  return SUBJECTS.map((subject) => {
    const rows = progress.filter((row) => row.subject === subject.id)
    const attempted = rows.reduce((sum, row) => sum + row.attempted, 0)
    const correct = rows.reduce((sum, row) => sum + row.correct, 0)
    return {
      ...subject,
      attempted,
      correct,
      pct: attempted ? Math.round((correct / attempted) * 100) : 0,
    }
  })
}

export function topicStats(progress: ProgressRow[], subject: SubjectId) {
  return TOPICS[subject].map((topic) => {
    const row = progress.find((item) => item.subject === subject && item.topicId === topic.id)
    const attempted = row?.attempted ?? 0
    const correct = row?.correct ?? 0
    return {
      ...topic,
      attempted,
      correct,
      pct: attempted ? Math.round((correct / attempted) * 100) : 0,
    }
  })
}

export function focusAndStrengths(progress: ProgressRow[]) {
  const ready = progress
    .filter((row) => row.attempted >= 3)
    .map((row) => {
      const subject = SUBJECTS.find((item) => item.id === row.subject)
      const topic = subject ? TOPICS[subject.id].find((item) => item.id === row.topicId) : undefined
      return {
        label: topic?.title ?? row.topicId,
        subject: subject?.label ?? row.subject,
        pct: Math.round((row.correct / row.attempted) * 100),
      }
    })
    .sort((a, b) => a.pct - b.pct)
  return {
    focus: ready.slice(0, 2),
    strengths: [...ready].sort((a, b) => b.pct - a.pct).slice(0, 2),
  }
}
