import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { FACTS } from "../../content/facts"
import { QUESTIONS } from "../../content/questions"
import { INTERESTS, SUBJECTS, TOPICS, isInterestId, isSubjectId } from "../../content/curriculum"
import { buildQuiz } from "./build"

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

describe("question bank", () => {
  it("has unique, well-formed questions grounded in real facts", () => {
    const ids = new Set<string>()
    const topicIds = new Map(SUBJECTS.map((subject) => [subject.id, new Set(TOPICS[subject.id].map((topic) => topic.id))]))
    for (const question of QUESTIONS) {
      assert.equal(ids.has(question.id), false, question.id)
      ids.add(question.id)
      assert.equal(isSubjectId(question.subject), true)
      assert.equal(topicIds.get(question.subject)?.has(question.topicId), true, question.id)
      assert.ok(question.yearMin >= 0 && question.yearMax <= 6)
      assert.ok(question.yearMin <= question.yearMax)
      assert.ok(question.choices.includes(question.answer), question.id)
      assert.equal(new Set(question.choices).size, question.choices.length, question.id)
      assert.ok(question.explanation.length > 20, question.id)
      if (question.interests.length) {
        assert.ok(question.factId, `${question.id} needs a fact`)
        const fact = FACTS.find((item) => item.id === question.factId)
        assert.ok(fact, question.factId)
        assert.equal(question.interests.includes(fact.interest), true, question.id)
        assert.equal(fact.subjects.includes(question.subject), true, question.id)
      }
      for (const interest of question.interests) assert.equal(isInterestId(interest), true)
    }
  })

  it("covers at least five interests in all three subjects", () => {
    const covered = INTERESTS.filter((interest) =>
      SUBJECTS.every((subject) =>
        QUESTIONS.some(
          (question) =>
            question.subject === subject.id && question.interests.includes(interest.id),
        ),
      ),
    )
    assert.ok(covered.length >= 5, `only ${covered.map((item) => item.id).join(", ")}`)
  })

  it("gives middle and upper primary a themed mix", () => {
    for (const year of [1, 3, 5]) {
      for (const subject of SUBJECTS) {
        const quiz = buildQuiz({
          subject: subject.id,
          topicId: "mix",
          year,
          interests: ["soccer", "dinosaurs", "space", "animals", "music"],
          count: year <= 2 ? 6 : 8,
          rng: rng(year + subject.id.length),
        })
        assert.ok(quiz.length >= 4, `${subject.id} year ${year}`)
        const themed = quiz.filter((question) => question.interests.length > 0)
        assert.ok(themed.length >= 2, `${subject.id} year ${year} themed ${themed.length}`)
      }
    }
  })

  it("gives Foundation, Year 1, and Year 2 a deep early bank", () => {
    for (const year of [0, 1, 2]) {
      for (const subject of SUBJECTS) {
        const inYear = QUESTIONS.filter(
          (question) =>
            question.subject === subject.id &&
            question.yearMin <= year &&
            question.yearMax >= year,
        )
        const core = inYear.filter((question) => question.interests.length === 0)
        assert.ok(core.length >= 12, `${subject.id} year ${year} core ${core.length}`)
        for (const interest of INTERESTS) {
          const themed = inYear.filter((question) => question.interests.includes(interest.id))
          assert.ok(
            themed.length >= 4,
            `${interest.id} ${subject.id} year ${year} has ${themed.length}`,
          )
        }
      }
      const history: string[][] = []
      for (let round = 0; round < 3; round += 1) {
        const quiz = buildQuiz({
          subject: "maths",
          topicId: "mix",
          year,
          interests: ["soccer"],
          count: 6,
          avoidIds: history.flat(),
          rng: rng(20 + year * 10 + round),
        })
        assert.equal(quiz.length, 6)
        assert.ok(quiz.every((question) => question.yearMin <= 2))
        history.push(quiz.map((question) => question.id))
      }
      const used = new Set(history.flat())
      assert.ok(used.size >= 16, `year ${year} repeated too soon: ${used.size}`)
    }
  })

  it("still builds a quiz with no interests selected", () => {
    const quiz = buildQuiz({
      subject: "maths",
      topicId: "mix",
      year: 0,
      interests: [],
      count: 6,
      rng: rng(4),
    })
    assert.ok(quiz.length >= 4)
    assert.equal(
      quiz.every((question) => question.interests.length === 0),
      true,
    )
  })
})
