export const LEVELS = [
  { min: 0, name: "Spark", emoji: "✨", next: 40 },
  { min: 40, name: "Scout", emoji: "🧭", next: 100 },
  { min: 100, name: "Ranger", emoji: "🏕️", next: 200 },
  { min: 200, name: "Captain", emoji: "⭐", next: 400 },
  { min: 400, name: "Legend", emoji: "🏆", next: null },
] as const

export const DAILY_BONUS = 15

export function levelFor(points: number) {
  let current: (typeof LEVELS)[number] = LEVELS[0]
  for (const level of LEVELS) {
    if (points >= level.min) current = level
  }
  const span = current.next === null ? 1 : current.next - current.min
  const into = current.next === null ? span : Math.min(points - current.min, span)
  return {
    ...current,
    progress: Math.round((into / span) * 100),
    remaining: current.next === null ? 0 : current.next - points,
  }
}

export function streakDots(streak: number, lastPracticeDate: string | null, today: string) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(today, index - 6)
    const practised =
      Boolean(lastPracticeDate) &&
      date <= (lastPracticeDate as string) &&
      daysBetween(date, lastPracticeDate as string) < streak
    return { date, practised, today: date === today }
  })
}

function shiftDate(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function daysBetween(earlier: string, later: string) {
  const [ay, am, ad] = earlier.split("-").map(Number)
  const [by, bm, bd] = later.split("-").map(Number)
  const a = Date.UTC(ay, am - 1, ad)
  const b = Date.UTC(by, bm - 1, bd)
  return Math.round((b - a) / 86_400_000)
}

export function nextGoal(input: {
  points: number
  streak: number
  quizzes: number
  earned: string[]
}) {
  const goals = [
    { id: "returner", label: "Come back tomorrow", have: input.streak, need: 2 },
    { id: "streak-3", label: "3-day streak", have: input.streak, need: 3 },
    { id: "streak-7", label: "7-day streak", have: input.streak, need: 7 },
    { id: "triple", label: "3 quizzes", have: input.quizzes, need: 3 },
    { id: "marathon", label: "10 quizzes", have: input.quizzes, need: 10 },
    { id: "century", label: "100 points", have: input.points, need: 100 },
    { id: "high-flyer", label: "250 points", have: input.points, need: 250 },
  ].filter((goal) => !input.earned.includes(goal.id) && goal.have < goal.need)
  goals.sort((a, b) => a.need - a.have - (b.need - b.have))
  return goals[0] ?? null
}
