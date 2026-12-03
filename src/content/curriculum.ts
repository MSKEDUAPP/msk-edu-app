export const SUBJECTS = [
  {
    id: "maths",
    label: "Maths",
    blurb: "Number, measurement, and problems worth solving",
    soft: "bg-[#FFF1EA]",
    text: "text-[#C2410C]",
    bar: "bg-[#FF6A3D]",
    solid: "bg-[#FF6A3D]",
  },
  {
    id: "english",
    label: "English",
    blurb: "Reading, spelling, and sentences that make sense",
    soft: "bg-[#E7F7F4]",
    text: "text-[#0F6E65]",
    bar: "bg-[#0F9B8E]",
    solid: "bg-[#0F9B8E]",
  },
  {
    id: "science",
    label: "Science",
    blurb: "Living things, Earth, materials, and forces",
    soft: "bg-[#EAF0FF]",
    text: "text-[#2747B5]",
    bar: "bg-[#3A6FF0]",
    solid: "bg-[#3A6FF0]",
  },
] as const

export type SubjectId = (typeof SUBJECTS)[number]["id"]

export const TOPICS: Record<
  SubjectId,
  { id: string; title: string; strand: string; fromYear: number }[]
> = {
  maths: [
    { id: "number", title: "Number and place value", strand: "Number", fromYear: 0 },
    { id: "operations", title: "Addition and subtraction", strand: "Number", fromYear: 0 },
    { id: "multiply", title: "Multiplication and division", strand: "Number", fromYear: 2 },
    { id: "fractions", title: "Fractions and decimals", strand: "Number", fromYear: 2 },
    { id: "patterns", title: "Patterns", strand: "Algebra", fromYear: 1 },
    { id: "measurement", title: "Measurement", strand: "Measurement", fromYear: 1 },
    { id: "shapes", title: "Shapes and space", strand: "Space", fromYear: 0 },
    { id: "stats", title: "Data and chance", strand: "Statistics", fromYear: 1 },
  ],
  english: [
    { id: "reading", title: "Reading", strand: "Literacy", fromYear: 0 },
    { id: "spelling", title: "Spelling and vocabulary", strand: "Literacy", fromYear: 0 },
    { id: "grammar", title: "Grammar and punctuation", strand: "Literacy", fromYear: 0 },
  ],
  science: [
    { id: "living", title: "Living things", strand: "Biological sciences", fromYear: 0 },
    { id: "materials", title: "Materials and change", strand: "Chemical sciences", fromYear: 0 },
    { id: "earth", title: "Earth and space", strand: "Earth and space sciences", fromYear: 0 },
    { id: "physical", title: "Forces and energy", strand: "Physical sciences", fromYear: 0 },
  ],
}

export const INTERESTS = [
  { id: "soccer", label: "Soccer", emoji: "⚽" },
  { id: "dinosaurs", label: "Dinosaurs", emoji: "🦕" },
  { id: "space", label: "Space", emoji: "🚀" },
  { id: "animals", label: "Animals", emoji: "🐾" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "blocks", label: "Block games", emoji: "🧱" },
  { id: "cricket", label: "Cricket", emoji: "🏏" },
  { id: "afl", label: "AFL", emoji: "🏉" },
  { id: "swimming", label: "Swimming", emoji: "🏊" },
] as const

export type InterestId = (typeof INTERESTS)[number]["id"]

export const AVATARS = [
  { id: "fox", emoji: "🦊", label: "Fox" },
  { id: "koala", emoji: "🐨", label: "Koala" },
  { id: "roo", emoji: "🦘", label: "Kangaroo" },
  { id: "penguin", emoji: "🐧", label: "Penguin" },
  { id: "frog", emoji: "🐸", label: "Frog" },
  { id: "lion", emoji: "🦁", label: "Lion" },
  { id: "owl", emoji: "🦉", label: "Owl" },
  { id: "dolphin", emoji: "🐬", label: "Dolphin" },
] as const

export const YEAR_LEVELS = [
  { id: 0, label: "Foundation", hint: "Prep, Kindergarten, or Reception" },
  { id: 1, label: "Year 1", hint: "First year of primary" },
  { id: 2, label: "Year 2", hint: "" },
  { id: 3, label: "Year 3", hint: "" },
  { id: 4, label: "Year 4", hint: "" },
  { id: 5, label: "Year 5", hint: "" },
  { id: 6, label: "Year 6", hint: "" },
] as const

export function isSubjectId(value: string): value is SubjectId {
  return SUBJECTS.some((subject) => subject.id === value)
}

export function isInterestId(value: string): value is InterestId {
  return INTERESTS.some((interest) => interest.id === value)
}

export function subjectById(id: SubjectId) {
  return SUBJECTS.find((subject) => subject.id === id)!
}

export function interestById(id: InterestId) {
  return INTERESTS.find((interest) => interest.id === id)!
}

export function yearLabel(year: number) {
  return year === 0 ? "Foundation" : `Year ${year}`
}

export function avatarEmoji(id: string) {
  return AVATARS.find((avatar) => avatar.id === id)?.emoji ?? "🌟"
}

export function topicById(subject: SubjectId, topicId: string) {
  return TOPICS[subject].find((topic) => topic.id === topicId)
}

export type Question = {
  id: string
  subject: SubjectId
  topicId: string
  yearMin: number
  yearMax: number
  interests: InterestId[]
  prompt: string
  choices: string[]
  answer: string
  explanation: string
  factId?: string
}

export type Fact = {
  id: string
  interest: InterestId
  title: string
  summary: string
  source: string
  asOf: string
  subjects: SubjectId[]
  topics: string[]
  /** A generated question must quote at least one of these, when the list is not empty. */
  anchors: string[]
}
