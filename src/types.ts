export interface Fact {
  a: number
  b: number
}

export interface FactStats {
  correct: number
  wrong: number
  streak: number
  bestStreak: number
  lastPracticed: number | null
}

export interface QuizRecord {
  id: string
  at: number
  tables: number[]
  score: number
  total: number
  durationMs: number
}

export interface Progress {
  version: 1
  facts: Record<string, FactStats>
  history: QuizRecord[]
  dayStreak: number
  lastActiveDay: string | null
  updatedAt: number
}

export interface Question extends Fact {
  id: string
  answer: number
  options: number[]
}

export interface AnsweredQuestion {
  question: Question
  selected: number
}

export interface QuizOutcome {
  answers: AnsweredQuestion[]
  startedAt: number
  finishedAt: number
  tables: number[]
}
