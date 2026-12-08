import { useCallback, useEffect, useRef, useState } from 'react'
import type { Fact, Question } from '../types'
import { QUESTIONS_PER_ROUND } from '../lib/facts'
import { buildQuestions } from '../lib/questions'
import {
  ArrowRightIcon,
  CheckIcon,
  PlayIcon,
  RotateIcon,
  TargetIcon,
  TrophyIcon,
  XIcon,
} from './Icons'

interface PracticeViewProps {
  tables: number[]
  focusFacts?: Fact[]
  onAnswer: (a: number, b: number, correct: boolean) => void
  onStartQuiz: () => void
}

type AnswerMode = 'choice' | 'typed'

function resultMessage(percent: number): string {
  if (percent === 100) return 'Perfect round. Every single fact was correct!'
  if (percent >= 80) return 'Strong work. You are getting quicker and sharper.'
  if (percent >= 50) return 'Good effort. A short retry will lock these in.'
  return 'Every attempt builds the memory. Try the missed facts again.'
}

export default function PracticeView({
  tables,
  focusFacts,
  onAnswer,
  onStartQuiz,
}: PracticeViewProps) {
  const [questions, setQuestions] = useState<Question[]>(() =>
    buildQuestions(tables, QUESTIONS_PER_ROUND, focusFacts),
  )
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<AnswerMode>('choice')
  const [selected, setSelected] = useState<number | null>(null)
  const [typed, setTyped] = useState('')
  const [checked, setChecked] = useState(false)
  const [score, setScore] = useState(0)
  const [mistakes, setMistakes] = useState<Question[]>([])
  const [finished, setFinished] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const question = questions[index]
  const isCorrect = checked && question !== undefined && selected === question.answer

  const submitAnswer = useCallback(
    (value: number) => {
      if (checked || !question) return
      const correct = value === question.answer
      setSelected(value)
      setChecked(true)
      if (correct) setScore((current) => current + 1)
      else setMistakes((current) => [...current, question])
      onAnswer(question.a, question.b, correct)
    },
    [checked, onAnswer, question],
  )

  const advance = useCallback(() => {
    if (!checked) return
    if (index + 1 >= questions.length) {
      setFinished(true)
      return
    }
    setIndex((current) => current + 1)
    setSelected(null)
    setTyped('')
    setChecked(false)
  }, [checked, index, questions.length])

  function switchMode(nextMode: AnswerMode) {
    if (checked) return
    setMode(nextMode)
    setSelected(null)
    setTyped('')
  }

  function restart(focus?: Fact[]) {
    setQuestions(buildQuestions(tables, QUESTIONS_PER_ROUND, focus))
    setIndex(0)
    setSelected(null)
    setTyped('')
    setChecked(false)
    setScore(0)
    setMistakes([])
    setFinished(false)
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (finished) return

      if (event.key === 'Enter' && checked) {
        event.preventDefault()
        advance()
        return
      }

      if (!checked && mode === 'choice' && question) {
        const option = Number(event.key) - 1
        if (
          Number.isInteger(option) &&
          option >= 0 &&
          option < question.options.length
        ) {
          event.preventDefault()
          submitAnswer(question.options[option])
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [advance, checked, finished, mode, question, submitAnswer])

  useEffect(() => {
    if (mode === 'typed' && !checked && !finished) {
      inputRef.current?.focus()
    }
  }, [checked, finished, index, mode])

  if (finished) {
    const percent = Math.round((score / questions.length) * 100)
    const missedFacts = mistakes.map((item) => ({ a: item.a, b: item.b }))

    return (
      <main className="view">
        <section className="card result-card">
          <span className="result-medal" aria-hidden="true">
            <TrophyIcon />
          </span>
          <span className="eyebrow">
            <TargetIcon />
            Practice complete
          </span>
          <h1>{percent === 100 ? 'Perfect round!' : 'Round complete!'}</h1>
          <p className="result-score">
            <strong>{score}</strong>
            <span>/ {questions.length} correct</span>
          </p>
          <p className="result-message">{resultMessage(percent)}</p>

          {mistakes.length > 0 && (
            <div className="missed-block">
              <h2>Missed facts</h2>
              <div className="mistake-list">
                {mistakes.map((item, itemIndex) => (
                  <span
                    className="mistake-chip"
                    key={`${item.id}-${itemIndex}`}
                  >
                    {item.a} × {item.b} = <strong>{item.answer}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="result-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => restart()}
            >
              <RotateIcon />
              Practise again
            </button>
            {mistakes.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-lg"
                onClick={() => restart(missedFacts)}
              >
                <TargetIcon />
                Retry {mistakes.length} missed
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-lg"
              onClick={onStartQuiz}
            >
              <PlayIcon />
              Take a quiz
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (!question) return null

  const progress = ((index + (checked ? 1 : 0)) / questions.length) * 100

  return (
    <main className="view">
      <div className="view-head">
        <div>
          <span className="eyebrow">
            <TargetIcon />
            Practice
          </span>
          <h1>Instant feedback</h1>
        </div>
        <div className="view-meta">
          <span className="pill">
            Question {index + 1} of {questions.length}
          </span>
          <span className="pill pill-score">Score {score}</span>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-label="Practice progress"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index + (checked ? 1 : 0)}
      >
        <span style={{ width: `${progress}%` }} />
      </div>

      <section className="card question-card">
        <div className="answer-mode" role="group" aria-label="Answer mode">
          <button
            type="button"
            className={mode === 'choice' ? 'is-active' : ''}
            onClick={() => switchMode('choice')}
            disabled={checked}
          >
            Choose an answer
          </button>
          <button
            type="button"
            className={mode === 'typed' ? 'is-active' : ''}
            onClick={() => switchMode('typed')}
            disabled={checked}
          >
            Type it in
          </button>
        </div>

        <p className="question-label">What is</p>
        <p className="question-equation">
          {question.a} <span>×</span> {question.b}
        </p>

        {mode === 'choice' ? (
          <div className="option-grid">
            {question.options.map((option, optionIndex) => {
              let state = ''
              if (checked) {
                if (option === question.answer) state = 'is-correct'
                else if (option === selected) state = 'is-wrong'
                else state = 'is-dim'
              }
              return (
                <button
                  key={option}
                  type="button"
                  className={`option ${state}`}
                  onClick={() => submitAnswer(option)}
                  disabled={checked}
                >
                  <span className="option-key" aria-hidden="true">
                    {optionIndex + 1}
                  </span>
                  {option}
                </button>
              )
            })}
          </div>
        ) : (
          <form
            className="typed-form"
            onSubmit={(event) => {
              event.preventDefault()
              const value = Number(typed)
              if (typed.trim() !== '' && Number.isFinite(value)) {
                submitAnswer(value)
              }
            }}
          >
            <label className="sr-only" htmlFor="practice-answer">
              Your answer
            </label>
            <input
              id="practice-answer"
              ref={inputRef}
              className={`typed-input${checked ? (isCorrect ? ' is-correct' : ' is-wrong') : ''}`}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              placeholder="?"
              value={typed}
              disabled={checked}
              onChange={(event) =>
                setTyped(event.target.value.replace(/[^0-9]/g, ''))
              }
            />
            {!checked ? (
              <button type="submit" className="btn btn-primary">
                Check
              </button>
            ) : (
              <span className={`typed-result${isCorrect ? ' good' : ' bad'}`}>
                {isCorrect ? 'Correct!' : `Answer: ${question.answer}`}
              </span>
            )}
          </form>
        )}

        <div className="feedback" role="status" aria-live="polite">
          {checked &&
            (isCorrect ? (
              <span className="feedback-good">
                <CheckIcon />
                Nice work — that&apos;s right!
              </span>
            ) : (
              <span className="feedback-bad">
                <XIcon />
                Not quite. {question.a} × {question.b} = {question.answer}.
              </span>
            ))}
        </div>

        {checked && (
          <button
            type="button"
            className="btn btn-primary btn-next"
            onClick={advance}
          >
            {index + 1 >= questions.length ? 'See results' : 'Next question'}
            <ArrowRightIcon />
          </button>
        )}
      </section>

      <p className="keyboard-hint">
        Tip: press <kbd>1</kbd>–<kbd>4</kbd> to choose an answer and{' '}
        <kbd>Enter</kbd> to continue.
      </p>
    </main>
  )
}
