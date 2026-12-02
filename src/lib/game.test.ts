import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { QUESTIONS } from "../content/questions"
import { coachHint } from "./hints"
import { levelFor, streakDots } from "./game"
import { materializeQuestion, type TallyFigures } from "./tallies"

describe("weekly tallies", () => {
  it("rebuilds the Ronaldo question from the current figures", () => {
    const question = QUESTIONS.find((item) => item.id === "soccer-ronaldo")!
    const tally: TallyFigures = {
      factId: "ronaldo-messi",
      figures: { ronaldo: 990, messi: 940 },
      asOf: "2026-12-01",
      labelDate: "1 December 2026",
      source: "Example update",
    }
    const next = materializeQuestion(question, [tally])
    assert.match(next.prompt, /990/)
    assert.match(next.prompt, /940/)
    assert.equal(next.answer, "50 goals")
    assert.equal(next.choices.includes(next.answer), true)
  })
})

describe("hints", () => {
  it("keeps the first hint free of the answer text", () => {
    const question = QUESTIONS.find((item) => item.id === "space-spelling")!
    const hint = coachHint(
      { subject: question.subject, answer: question.answer, explanation: question.explanation },
      1,
    )
    assert.equal(hint.toLowerCase().includes(question.answer.toLowerCase()), false)
  })
})

describe("levels", () => {
  it("names a starting child Spark and a 100-point child Ranger", () => {
    assert.equal(levelFor(0).name, "Spark")
    assert.equal(levelFor(100).name, "Ranger")
  })

  it("marks a three-day streak on the last three dots", () => {
    const dots = streakDots(3, "2026-12-02", "2026-12-02")
    assert.equal(dots.filter((dot) => dot.practised).length, 3)
    assert.equal(dots.at(-1)?.practised, true)
  })
})
