import type { Fact, Question } from '../types'
import { QUESTIONS_PER_ROUND, factKey, factsForTables } from './facts'

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function makeOptions(a: number, b: number, answer: number): number[] {
  const values = new Set<number>([answer])
  const nearby = shuffle([
    a * (b + 1),
    a * (b - 1),
    (a + 1) * b,
    (a - 1) * b,
    answer + 1,
    answer - 1,
    answer + 2,
    answer - 2,
  ])

  for (const value of nearby) {
    if (value > 0 && values.size < 4) values.add(value)
  }

  for (let delta = 3; values.size < 4; delta += 1) {
    if (answer - delta > 0) values.add(answer - delta)
    if (values.size < 4) values.add(answer + delta)
  }

  return shuffle([...values])
}

export function makeQuestion(a: number, b: number): Question {
  const answer = a * b
  return {
    id: `${a}x${b}-${Math.random().toString(36).slice(2, 8)}`,
    a,
    b,
    answer,
    options: makeOptions(a, b, answer),
  }
}

function uniqueFacts(facts: Fact[]): Fact[] {
  const seen = new Set<string>()
  return facts.filter((fact) => {
    const key = factKey(fact.a, fact.b)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function buildQuestions(
  tables: number[],
  count = QUESTIONS_PER_ROUND,
  focusFacts?: Fact[],
): Question[] {
  const focus = focusFacts && focusFacts.length > 0 ? uniqueFacts(focusFacts) : []
  const pool = focus.length > 0 ? focus : factsForTables(tables)
  const questions: Question[] = []
  let bag: Fact[] = []

  while (questions.length < count) {
    if (bag.length === 0) bag = shuffle(pool)
    const fact = bag.pop()
    if (!fact) break
    questions.push(makeQuestion(fact.a, fact.b))
  }

  return questions
}
