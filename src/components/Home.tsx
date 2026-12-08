import { useMemo, useState } from 'react'
import type { Fact, Progress } from '../types'
import { findTrickyFacts, summarize } from '../lib/facts'
import TablePicker from './TablePicker'
import {
  ArrowRightIcon,
  BookIcon,
  FlameIcon,
  PlayIcon,
  RotateIcon,
  SparklesIcon,
  TargetIcon,
  TrophyIcon,
} from './Icons'

interface HomeProps {
  selectedTables: number[]
  onSelectTables: (tables: number[]) => void
  progress: Progress
  onStartLearn: () => void
  onStartPractice: (focus?: Fact[]) => void
  onStartQuiz: () => void
  onReset: () => void
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint: string
}) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      <span className="stat-hint">{hint}</span>
    </div>
  )
}

function formatQuizDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export default function Home({
  selectedTables,
  onSelectTables,
  progress,
  onStartLearn,
  onStartPractice,
  onStartQuiz,
  onReset,
}: HomeProps) {
  const [confirmReset, setConfirmReset] = useState(false)

  const summary = useMemo(
    () => summarize(progress, selectedTables),
    [progress, selectedTables],
  )
  const tricky = useMemo(
    () => findTrickyFacts(progress, selectedTables),
    [progress, selectedTables],
  )

  const masteryPercent =
    summary.total > 0 ? Math.round((summary.mastered / summary.total) * 100) : 0
  const accuracyPercent = Math.round(summary.accuracy * 100)
  const lastQuiz = progress.history[0]

  return (
    <main className="view">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <SparklesIcon />
            Times table trainer
          </span>
          <h1>Become a times-table hero.</h1>
          <p>
            Choose your tables, warm up with flashcards, then prove it in a
            quiz. Every answer is saved on this device so you can watch your
            streak grow.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-light btn-lg"
              onClick={() => onStartPractice()}
            >
              <PlayIcon />
              Start practising
            </button>
            <button
              type="button"
              className="btn btn-glass btn-lg"
              onClick={onStartQuiz}
            >
              Take a quiz
              <ArrowRightIcon />
            </button>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <span className="hero-ring" />
          <span className="hero-ring hero-ring-two" />
          <span className="hero-chip hero-chip-a">3 × 4 = 12</span>
          <span className="hero-chip hero-chip-b">9 × 6 = 54</span>
          <div className="hero-equation">
            <span>7 × 8</span>
            <strong>56</strong>
          </div>
        </div>
      </section>

      <TablePicker selected={selectedTables} onChange={onSelectTables} />

      <section className="mode-grid" aria-label="Learning modes">
        <button type="button" className="mode-card" onClick={onStartLearn}>
          <span className="mode-icon mode-icon-learn">
            <BookIcon />
          </span>
          <span className="mode-copy">
            <span className="mode-title">Learn</span>
            <span className="mode-desc">
              Flip through a whole table, hear each fact, and hide the answers
              when you feel ready.
            </span>
          </span>
          <span className="mode-cta">
            Open flashcards
            <ArrowRightIcon />
          </span>
        </button>

        <button
          type="button"
          className="mode-card"
          onClick={() => onStartPractice()}
        >
          <span className="mode-icon mode-icon-practice">
            <TargetIcon />
          </span>
          <span className="mode-copy">
            <span className="mode-title">Practice</span>
            <span className="mode-desc">
              Ten questions with instant feedback. Choose an answer or type it
              in yourself.
            </span>
          </span>
          <span className="mode-cta">
            Start a round
            <ArrowRightIcon />
          </span>
        </button>

        <button type="button" className="mode-card" onClick={onStartQuiz}>
          <span className="mode-icon mode-icon-quiz">
            <TrophyIcon />
          </span>
          <span className="mode-copy">
            <span className="mode-title">Quiz</span>
            <span className="mode-desc">
              Ten questions, no hints, then a full review of every answer you
              gave.
            </span>
          </span>
          <span className="mode-cta">
            Test yourself
            <ArrowRightIcon />
          </span>
        </button>
      </section>

      <section className="card progress-card" aria-labelledby="progress-title">
        <div className="section-head">
          <div>
            <h2 id="progress-title">Your progress</h2>
            <p className="muted">
              For the {selectedTables.length === 1 ? 'table' : 'tables'} you
              picked.
            </p>
          </div>
          <span className="streak-pill">
            <FlameIcon />
            {progress.dayStreak} day{progress.dayStreak === 1 ? '' : 's'} streak
          </span>
        </div>

        <div className="stat-grid">
          <Stat
            label="Facts mastered"
            value={`${summary.mastered}/${summary.total}`}
            hint="3 correct in a row"
          />
          <Stat
            label="Accuracy"
            value={summary.attempts > 0 ? `${accuracyPercent}%` : '—'}
            hint={`${summary.attempts} answer${summary.attempts === 1 ? '' : 's'} so far`}
          />
          <Stat
            label="Facts practised"
            value={`${summary.practiced}/${summary.total}`}
            hint="Tried at least once"
          />
          <Stat
            label="Quizzes taken"
            value={String(progress.history.length)}
            hint={
              lastQuiz
                ? `Last: ${lastQuiz.score}/${lastQuiz.total} on ${formatQuizDate(lastQuiz.at)}`
                : 'Finish one to save it'
            }
          />
        </div>

        <div
          className="mastery-track"
          role="progressbar"
          aria-label="Facts mastered"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={masteryPercent}
        >
          <span style={{ width: `${masteryPercent}%` }} />
        </div>
        <p className="mastery-note">
          {summary.mastered === 0
            ? 'Answer a fact correctly three times in a row to master it.'
            : `${masteryPercent}% of the facts in these tables are mastered.`}
        </p>

        {tricky.length > 0 && (
          <div className="tricky-block">
            <div className="tricky-head">
              <h3>Facts to revisit</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  onStartPractice(tricky.map(({ a, b }) => ({ a, b })))
                }
              >
                <TargetIcon />
                Practise these
              </button>
            </div>
            <div className="tricky-list">
              {tricky.map((fact) => (
                <span className="tricky-chip" key={`${fact.a}x${fact.b}`}>
                  {fact.a} × {fact.b}
                  <span className="tricky-count">
                    {fact.stats.wrong} miss{fact.stats.wrong === 1 ? '' : 'es'}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="progress-foot">
          {confirmReset ? (
            <div className="confirm-row" role="group" aria-label="Confirm reset">
              <span>Reset all saved progress?</span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  onReset()
                  setConfirmReset(false)
                }}
              >
                Yes, reset
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-quiet btn-sm"
              onClick={() => setConfirmReset(true)}
            >
              <RotateIcon />
              Reset progress
            </button>
          )}
        </div>
      </section>
    </main>
  )
}
