import liveTallies from "../../content/live-tallies.json"
import type { Question } from "@/content/curriculum"
import { prisma } from "@/lib/db"

export type TallyFigures = {
  factId: string
  figures: Record<string, number>
  asOf: string
  labelDate: string
  source: string
  checkedAt?: string
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

const FILE_TALLIES: TallyFigures[] = Object.entries(liveTallies).map(([factId, tally]) => ({
  factId,
    figures: tally.figures as Record<string, number>,
  asOf: tally.asOf,
  labelDate: tally.labelDate,
  source: tally.source,
}))

export function materializeQuestion(question: Question, tallies: TallyFigures[]) {
  const tally = tallies.find((item) => item.factId === question.factId)
  if (!tally) return question
  if (question.id === "soccer-ronaldo") {
    const scoredByRonaldo = tally.figures.ronaldo
    const scoredByMessi = tally.figures.messi
    const difference = scoredByRonaldo - scoredByMessi
    return {
      ...question,
      prompt: `As of ${tally.labelDate}, Cristiano Ronaldo had about ${scoredByRonaldo} official career goals and Lionel Messi had about ${scoredByMessi}. How many more goals had Ronaldo scored?`,
      choices: [difference - 10, difference, difference + 10, difference + 50].map(
        (value) => `${value} goals`,
      ),
      answer: `${difference} goals`,
      explanation: `Subtract the smaller tally from the larger one: ${scoredByRonaldo} − ${scoredByMessi} = ${difference}. These are published totals from ${tally.labelDate}. Both players were still playing, and some counters differ by a few goals. These two tallies are checked once a week.`,
    }
  }
  if (question.id === "soccer-kerr-maths") {
    const kerr = tally.figures.kerr
    const other = tally.figures.devanna
    const difference = kerr - other
    return {
      ...question,
      prompt: `As of ${tally.labelDate}, Sam Kerr had scored ${kerr} goals for the Matildas and Lisa De Vanna had scored ${other}. How many more goals had Kerr scored?`,
      choices: [`${difference} goals`, `${difference + 4} goals`, `${difference - 10} goals`],
      answer: `${difference} goals`,
      explanation: `${kerr} − ${other} = ${difference}. Kerr was still playing, so this tally can grow after ${tally.labelDate}. It is checked weekly, not after every match.`,
    }
  }
  if (question.id === "soccer-reading") {
    const kerr = tally.figures.kerr
    const other = tally.figures.devanna
    const leader = kerr >= other ? "Sam Kerr" : "Lisa De Vanna"
    return {
      ...question,
      prompt: `Read this.\n\nThe Matildas are Australia's women's soccer team. Their nickname comes from the song Waltzing Matilda. As of ${tally.labelDate}, Sam Kerr had scored ${kerr} goals for Australia. Lisa De Vanna's tally was ${other}.\n\nAs of that date, who had scored more goals for the Matildas?`,
      answer: leader,
      explanation: `The passage says Kerr had ${kerr} goals and De Vanna had ${other}. ${Math.max(kerr, other)} is more, so ${leader} had scored more.`,
    }
  }
  return question
}

function fromRow(row: {
  factId: string
  figures: string
  asOf: string
  labelDate: string
  source: string
  checkedAt: Date
}): TallyFigures {
  return {
    factId: row.factId,
    figures: JSON.parse(row.figures) as Record<string, number>,
    asOf: row.asOf,
    labelDate: row.labelDate,
    source: row.source,
    checkedAt: row.checkedAt.toISOString(),
  }
}

/** Apply content/live-tallies.json when a weekly check is due. Numbers are never invented. */
export async function ensureTallies(force = false) {
  const now = new Date()
  for (const tally of FILE_TALLIES) {
    const row = await prisma.tally.findUnique({ where: { factId: tally.factId } })
    const due = force || !row || now.getTime() - row.checkedAt.getTime() >= WEEK_MS
    if (!row) {
      await prisma.tally.create({
        data: {
          factId: tally.factId,
          figures: JSON.stringify(tally.figures),
          asOf: tally.asOf,
          labelDate: tally.labelDate,
          source: tally.source,
          checkedAt: now,
        },
      })
      continue
    }
    if (!due) continue
    const fileIsNewer = tally.asOf > row.asOf
    await prisma.tally.update({
      where: { factId: tally.factId },
      data: {
        checkedAt: now,
        ...(fileIsNewer
          ? {
              figures: JSON.stringify(tally.figures),
              asOf: tally.asOf,
              labelDate: tally.labelDate,
              source: tally.source,
            }
          : {}),
      },
    })
  }
  const rows = await prisma.tally.findMany({ orderBy: { factId: "asc" } })
  return rows.map(fromRow)
}

export function tallyStatus(tallies: TallyFigures[]) {
  const nextCheck = tallies
    .map((tally) => (tally.checkedAt ? new Date(tally.checkedAt).getTime() + WEEK_MS : Date.now()))
    .sort((a, b) => a - b)[0]
  return {
    count: tallies.length,
    nextCheck: nextCheck ? new Date(nextCheck).toISOString().slice(0, 10) : null,
    items: tallies,
  }
}
