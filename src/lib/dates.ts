export function sydneyDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Sydney",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

export function previousDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

export function nextStreak(
  current: { streak: number; lastPracticeDate: string | null },
  today = sydneyDate(),
) {
  if (current.lastPracticeDate === today) return Math.max(current.streak, 1)
  if (current.lastPracticeDate && previousDate(today) === current.lastPracticeDate) {
    return current.streak + 1
  }
  return 1
}

export function ago(date: Date, now = new Date()) {
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000)
  if (seconds < 45) return "just now"
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.round(hours / 24)
  if (days === 1) return "yesterday"
  return `${days} days ago`
}
