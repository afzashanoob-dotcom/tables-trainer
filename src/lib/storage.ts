import type { Progress } from '../types'
import { TABLES, createProgress } from './facts'

const PROGRESS_KEY = 'tables-trainer.progress.v1'
const TABLES_KEY = 'tables-trainer.tables.v1'
const THEME_KEY = 'tables-trainer.theme'

export type Theme = 'light' | 'dark'

export const DEFAULT_TABLES = [2, 5, 10]

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return createProgress()
    const parsed = JSON.parse(raw) as Partial<Progress>
    if (parsed.version !== 1) return createProgress()

    return {
      ...createProgress(),
      ...parsed,
      version: 1,
      facts:
        parsed.facts && typeof parsed.facts === 'object' ? parsed.facts : {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 20) : [],
      dayStreak:
        typeof parsed.dayStreak === 'number' ? parsed.dayStreak : 0,
      lastActiveDay:
        typeof parsed.lastActiveDay === 'string' ? parsed.lastActiveDay : null,
      updatedAt:
        typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    }
  } catch {
    return createProgress()
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
  } catch {
    // Progress is a nice-to-have; the app still works without storage.
  }
}

export function loadSelectedTables(): number[] {
  try {
    const raw = localStorage.getItem(TABLES_KEY)
    if (!raw) return DEFAULT_TABLES
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return DEFAULT_TABLES
    const tables = parsed.filter(
      (value): value is number =>
        typeof value === 'number' && TABLES.includes(value),
    )
    const unique = [...new Set(tables)]
    return unique.length > 0 ? unique.sort((a, b) => a - b) : DEFAULT_TABLES
  } catch {
    return DEFAULT_TABLES
  }
}

export function saveSelectedTables(tables: number[]): void {
  try {
    localStorage.setItem(TABLES_KEY, JSON.stringify(tables))
  } catch {
    // Ignore storage failures.
  }
}

export function loadTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Fall through to the system preference.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Ignore storage failures.
  }
}
