import { useEffect, useState } from 'react'
import type { Progress } from '../types'
import {
  TABLES,
  factKey,
  getStats,
  isMastered,
} from '../lib/facts'
import {
  BookIcon,
  EyeIcon,
  EyeOffIcon,
  PlayIcon,
  VolumeIcon,
} from './Icons'

interface LearnViewProps {
  initialTable: number
  progress: Progress
  onPracticeTable: (table: number) => void
}

function speak(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = 0.9
  window.speechSynthesis.speak(utterance)
}

export default function LearnView({
  initialTable,
  progress,
  onPracticeTable,
}: LearnViewProps) {
  const [table, setTable] = useState(
    TABLES.includes(initialTable) ? initialTable : TABLES[0],
  )
  const [hideAnswers, setHideAnswers] = useState(false)
  const [revealed, setRevealed] = useState<Set<number>>(new Set())

  useEffect(() => {
    setRevealed(new Set())
  }, [table, hideAnswers])

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel()
    }
  }, [])

  const masteredCount = TABLES.filter((n) =>
    isMastered(getStats(progress, table, n)),
  ).length

  function reveal(n: number) {
    setRevealed((current) => {
      const next = new Set(current)
      next.add(n)
      return next
    })
  }

  function readAll() {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    for (let n = 1; n <= TABLES.length; n += 1) {
      const utterance = new SpeechSynthesisUtterance(
        `${table} times ${n} equals ${table * n}`,
      )
      utterance.rate = 0.9
      window.speechSynthesis.speak(utterance)
    }
  }

  return (
    <main className="view">
      <div className="view-head learn-head">
        <div>
          <span className="eyebrow">
            <BookIcon />
            Flashcards
          </span>
          <h1>The {table} times table</h1>
          <p className="muted">
            Tap a card to hear the fact. Hide the answers to test your memory.
          </p>
        </div>
        <span className="pill">
          {masteredCount}/{TABLES.length} mastered
        </span>
      </div>

      <section className="card learn-toolbar" aria-label="Table controls">
        <div className="learn-tables" role="group" aria-label="Choose a table">
          {TABLES.map((n) => (
            <button
              key={n}
              type="button"
              className={`learn-table-btn${n === table ? ' is-active' : ''}`}
              aria-pressed={n === table}
              aria-label={`${n} times table`}
              onClick={() => setTable(n)}
            >
              {n}×
            </button>
          ))}
        </div>

        <div className="learn-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setHideAnswers((value) => !value)}
          >
            {hideAnswers ? <EyeIcon /> : <EyeOffIcon />}
            {hideAnswers ? 'Show answers' : 'Hide answers'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={readAll}>
            <VolumeIcon />
            Read aloud
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onPracticeTable(table)}
          >
            <PlayIcon />
            Practise {table}×
          </button>
        </div>
      </section>

      <div className="learn-grid">
        {TABLES.map((n) => {
          const answer = table * n
          const stats = getStats(progress, table, n)
          const mastered = isMastered(stats)
          const visible = !hideAnswers || revealed.has(n)

          return (
            <button
              key={factKey(table, n)}
              type="button"
              className={`learn-card${mastered ? ' is-mastered' : ''}${
                visible ? '' : ' is-hidden'
              }`}
              onClick={() => {
                if (visible) speak(`${table} times ${n} equals ${answer}`)
                else reveal(n)
              }}
              aria-label={
                visible
                  ? `${table} times ${n} equals ${answer}. Tap to hear it.`
                  : `Reveal ${table} times ${n}`
              }
            >
              <span className="learn-eq">
                {table} × {n}
              </span>
              <span className="learn-answer">{visible ? answer : '?'}</span>
              <span className="learn-foot">
                {visible ? (
                  <>
                    <VolumeIcon />
                    Tap to hear
                  </>
                ) : (
                  'Tap to reveal'
                )}
              </span>
              {mastered && (
                <span className="learn-star" aria-hidden="true">
                  ★
                </span>
              )}
            </button>
          )
        })}
      </div>
    </main>
  )
}
