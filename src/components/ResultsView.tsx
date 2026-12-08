import type { CSSProperties } from 'react'
import type { Fact, QuizOutcome } from '../types'
import {
  CheckIcon,
  RotateIcon,
  TargetIcon,
  TrophyIcon,
  XIcon,
} from './Icons'

interface ResultsViewProps {
  outcome: QuizOutcome
  onRetry: () => void
  onPracticeMistakes: (facts: Fact[]) => void
}

function headline(percent: number): string {
  if (percent === 100) return 'Perfect score!'
  if (percent >= 80) return 'Great work!'
  if (percent >= 50) return 'Good effort!'
  return 'Keep going!'
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(1, Math.round(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return `${seconds}s`
  return `${minutes}m ${seconds}s`
}

export default function ResultsView({
  outcome,
  onRetry,
  onPracticeMistakes,
}: ResultsViewProps) {
  const total = outcome.answers.length
  const score = outcome.answers.filter(
    (answer) => answer.selected === answer.question.answer,
  ).length
  const percent = total > 0 ? Math.round((score / total) * 100) : 0
  const missed = outcome.answers.filter(
    (answer) => answer.selected !== answer.question.answer,
  )
  const missedFacts = missed.map((answer) => ({
    a: answer.question.a,
    b: answer.question.b,
  }))
  const duration = formatDuration(outcome.finishedAt - outcome.startedAt)

  return (
    <main className="view">
      <section className="card results-hero">
        <div
          className="score-ring"
          style={{ '--score': percent } as CSSProperties}
          aria-hidden="true"
        >
          <div className="score-ring-inner">
            <strong>{percent}%</strong>
            <span>
              {score} / {total}
            </span>
          </div>
        </div>

        <div className="results-copy">
          <span className="eyebrow">
            <TrophyIcon />
            Quiz complete
          </span>
          <h1>{headline(percent)}</h1>
          <p className="muted">
            You answered {score} of {total} correctly in {duration}.
            {missed.length > 0
              ? ' The facts below are worth another look.'
              : ' Every answer was spot on.'}
          </p>
          <div className="result-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={onRetry}
            >
              <RotateIcon />
              Try another quiz
            </button>
            {missed.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-lg"
                onClick={() => onPracticeMistakes(missedFacts)}
              >
                <TargetIcon />
                Practise {missed.length} missed
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="card review-card" aria-labelledby="review-title">
        <div className="section-head">
          <div>
            <h2 id="review-title">Question review</h2>
            <p className="muted">Every question from this quiz.</p>
          </div>
          <span className="count-pill">
            {score}/{total} correct
          </span>
        </div>

        <ul className="review-list">
          {outcome.answers.map((answer, index) => {
            const correct = answer.selected === answer.question.answer
            return (
              <li
                key={`${answer.question.id}-${index}`}
                className={correct ? 'is-correct' : 'is-wrong'}
              >
                <span className="review-index">{index + 1}</span>
                <span className="review-fact">
                  {answer.question.a} × {answer.question.b} ={' '}
                  <strong>{answer.question.answer}</strong>
                </span>
                <span className="review-your">
                  {correct ? (
                    <>
                      <CheckIcon />
                      Correct
                    </>
                  ) : (
                    <>
                      <XIcon />
                      You chose {answer.selected}
                    </>
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </main>
  )
}
