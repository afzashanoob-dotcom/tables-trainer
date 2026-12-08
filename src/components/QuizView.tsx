import { useCallback, useEffect, useState } from 'react'
import type { AnsweredQuestion, Question, QuizOutcome } from '../types'
import { QUESTIONS_PER_ROUND } from '../lib/facts'
import { buildQuestions } from '../lib/questions'
import {
  ArrowRightIcon,
  CheckIcon,
  TrophyIcon,
  XIcon,
} from './Icons'

interface QuizViewProps {
  tables: number[]
  onAnswer: (a: number, b: number, correct: boolean) => void
  onFinish: (outcome: QuizOutcome) => void
  onExit: () => void
}

function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function QuizView({
  tables,
  onAnswer,
  onFinish,
  onExit,
}: QuizViewProps) {
  const [questions] = useState<Question[]>(() =>
    buildQuestions(tables, QUESTIONS_PER_ROUND),
  )
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnsweredQuestion[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [startedAt] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())

  const question = questions[index]

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const advance = useCallback(() => {
    if (selected === null || !question) return

    const nextAnswers: AnsweredQuestion[] = [
      ...answers,
      { question, selected },
    ]
    onAnswer(question.a, question.b, selected === question.answer)

    if (index + 1 >= questions.length) {
      onFinish({
        answers: nextAnswers,
        startedAt,
        finishedAt: Date.now(),
        tables,
      })
      return
    }

    setAnswers(nextAnswers)
    setIndex((current) => current + 1)
    setSelected(null)
  }, [
    answers,
    index,
    onAnswer,
    onFinish,
    question,
    questions.length,
    selected,
    startedAt,
    tables,
  ])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (selected === null && question) {
        const option = Number(event.key) - 1
        if (
          Number.isInteger(option) &&
          option >= 0 &&
          option < question.options.length
        ) {
          event.preventDefault()
          setSelected(question.options[option])
        }
        return
      }

      if (event.key === 'Enter' && selected !== null) {
        event.preventDefault()
        advance()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [advance, question, selected])

  if (!question) return null

  function quit() {
    if (
      window.confirm(
        'Leave this quiz? Your answers for this quiz will not be saved.',
      )
    ) {
      onExit()
    }
  }

  const elapsed = now - startedAt
  const progress = ((index + 1) / questions.length) * 100
  const isLast = index + 1 >= questions.length

  return (
    <main className="view">
      <div className="view-head">
        <div>
          <span className="eyebrow">
            <TrophyIcon />
            Quiz
          </span>
          <h1>Quiz time</h1>
        </div>
        <div className="view-meta">
          <span className="pill">
            Question {index + 1} of {questions.length}
          </span>
          <span className="pill pill-score">⏱ {formatTime(elapsed)}</span>
          <button type="button" className="btn btn-quiet btn-sm" onClick={quit}>
            <XIcon />
            Quit
          </button>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={1}
        aria-valuemax={questions.length}
        aria-valuenow={index + 1}
      >
        <span style={{ width: `${progress}%` }} />
      </div>

      <section className="card question-card quiz-card">
        <p className="quiz-note">
          No hints this time — pick the answer you think is right.
        </p>
        <p className="question-label">What is</p>
        <p className="question-equation">
          {question.a} <span>×</span> {question.b}
        </p>

        <div className="option-grid">
          {question.options.map((option, optionIndex) => (
            <button
              key={option}
              type="button"
              className={`option${selected === option ? ' is-selected' : ''}`}
              onClick={() => setSelected(option)}
            >
              <span className="option-key" aria-hidden="true">
                {optionIndex + 1}
              </span>
              {option}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary btn-next"
          onClick={advance}
          disabled={selected === null}
        >
          {isLast ? (
            <>
              <CheckIcon />
              Finish quiz
            </>
          ) : (
            <>
              Next question
              <ArrowRightIcon />
            </>
          )}
        </button>
      </section>

      <p className="keyboard-hint">
        Tip: press <kbd>1</kbd>–<kbd>4</kbd> to pick an answer and{' '}
        <kbd>Enter</kbd> to move on.
      </p>
    </main>
  )
}
