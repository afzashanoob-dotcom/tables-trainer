import type { Fact, FactStats, Progress, QuizRecord } from '../types'

export const MAX_TABLE = 12
export const TABLES: number[] = Array.from({ length: MAX_TABLE }, (_, i) => i + 1)
export const QUESTIONS_PER_ROUND = 10
export const MASTERED_STREAK = 3

export function factKey(a: number, b: number): string {
  return `${a}x${b}`
}

export function createProgress(): Progress {
  return {
    version: 1,
    facts: {},
    history: [],
    dayStreak: 0,
    lastActiveDay: null,
    updatedAt: Date.now(),
  }
}

export function emptyStats(): FactStats {
  return { correct: 0, wrong: 0, streak: 0, bestStreak: 0, lastPracticed: null }
}

export function getStats(progress: Progress, a: number, b: number): FactStats {
  return progress.facts[factKey(a, b)] ?? emptyStats()
}

export function isMastered(stats: FactStats): boolean {
  return stats.streak >= MASTERED_STREAK
}

export function factsForTables(tables: number[]): Fact[] {
  return tables.flatMap((a) => TABLES.map((b) => ({ a, b })))
}

export interface ProgressSummary {
  attempts: number
  correct: number
  accuracy: number
  mastered: number
  practiced: number
  total: number
}

export function summarize(progress: Progress, tables: number[]): ProgressSummary {
  const facts = factsForTables(tables)
  let attempts = 0
  let correct = 0
  let mastered = 0
  let practiced = 0

  for (const fact of facts) {
    const stats = progress.facts[factKey(fact.a, fact.b)]
    if (!stats) continue
    const factAttempts = stats.correct + stats.wrong
    if (factAttempts > 0) practiced += 1
    attempts += factAttempts
    correct += stats.correct
    if (isMastered(stats)) mastered += 1
  }

  return {
    attempts,
    correct,
    accuracy: attempts > 0 ? correct / attempts : 0,
    mastered,
    practiced,
    total: facts.length,
  }
}

export interface TrickyFact extends Fact {
  stats: FactStats
  score: number
}

export function findTrickyFacts(
  progress: Progress,
  tables: number[],
  limit = 6,
): TrickyFact[] {
  const tricky: TrickyFact[] = []

  for (const fact of factsForTables(tables)) {
    const stats = progress.facts[factKey(fact.a, fact.b)]
    if (!stats || stats.wrong === 0 || isMastered(stats)) continue
    const score = stats.wrong * 2 - stats.correct + (stats.streak === 0 ? 1 : 0)
    tricky.push({ ...fact, stats, score })
  }

  return tricky
    .sort((x, y) => y.score - x.score || y.stats.wrong - x.stats.wrong)
    .slice(0, limit)
}

export function localDayKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function previousDayKey(): string {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return localDayKey(date)
}

export function recordFactAnswer(
  progress: Progress,
  a: number,
  b: number,
  correct: boolean,
): Progress {
  const key = factKey(a, b)
  const previous = progress.facts[key] ?? emptyStats()
  const streak = correct ? previous.streak + 1 : 0

  const nextStats: FactStats = {
    correct: previous.correct + (correct ? 1 : 0),
    wrong: previous.wrong + (correct ? 0 : 1),
    streak,
    bestStreak: Math.max(previous.bestStreak, streak),
    lastPracticed: Date.now(),
  }

  const today = localDayKey()
  let dayStreak = progress.dayStreak
  let lastActiveDay = progress.lastActiveDay

  if (lastActiveDay !== today) {
    dayStreak = lastActiveDay === previousDayKey() ? dayStreak + 1 : 1
    lastActiveDay = today
  }

  return {
    ...progress,
    facts: { ...progress.facts, [key]: nextStats },
    dayStreak,
    lastActiveDay,
    updatedAt: Date.now(),
  }
}

export function recordQuiz(
  progress: Progress,
  record: QuizRecord,
): Progress {
  return {
    ...progress,
    history: [record, ...progress.history].slice(0, 20),
    updatedAt: Date.now(),
  }
}
