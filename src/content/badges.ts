export const BADGES = [
  {
    id: "first-quiz",
    name: "First splash",
    emoji: "🌟",
    hint: "Finish your first quiz",
  },
  {
    id: "returner",
    name: "Came back",
    emoji: "👋",
    hint: "Practise two days in a row",
  },
  {
    id: "triple",
    name: "Triple play",
    emoji: "🎯",
    hint: "Finish 3 quizzes",
  },
  {
    id: "streak-3",
    name: "Three-day streak",
    emoji: "🔥",
    hint: "Practise on 3 days in a row",
  },
  {
    id: "streak-7",
    name: "Week of wonder",
    emoji: "🗓️",
    hint: "Practise on 7 days in a row",
  },
  {
    id: "all-subjects",
    name: "All three",
    emoji: "🧭",
    hint: "Finish a quiz in Maths, English, and Science",
  },
  {
    id: "perfect",
    name: "Perfect round",
    emoji: "💯",
    hint: "Score full marks on a quiz",
  },
  {
    id: "fact-finder",
    name: "Fact finder",
    emoji: "🔎",
    hint: "Get 10 interest questions right",
  },
  {
    id: "century",
    name: "Century",
    emoji: "⭐",
    hint: "Earn 100 points",
  },
  {
    id: "high-flyer",
    name: "High flyer",
    emoji: "🪁",
    hint: "Earn 250 points",
  },
  {
    id: "explorer",
    name: "Topic explorer",
    emoji: "🗺️",
    hint: "Practise 5 different topics",
  },
  {
    id: "marathon",
    name: "Marathon",
    emoji: "🏃",
    hint: "Finish 10 quizzes",
  },
  {
    id: "ready-pack",
    name: "Packed and ready",
    emoji: "🎒",
    hint: "Save a quiz pack for offline",
  },
] as const

export type BadgeId = (typeof BADGES)[number]["id"]

export function badgeById(id: string) {
  return BADGES.find((badge) => badge.id === id)
}
