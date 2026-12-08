import { useEffect, useState } from 'react'
import type { Fact, QuizOutcome } from './types'
import { factsForTables } from './lib/facts'
import { loadSelectedTables, saveSelectedTables } from './lib/storage'
import { useProgress } from './hooks/useProgress'
import { useTheme } from './hooks/useTheme'
import Header from './components/Header'
import Home from './components/Home'
import LearnView from './components/LearnView'
import PracticeView from './components/PracticeView'
import QuizView from './components/QuizView'
import ResultsView from './components/ResultsView'

type Screen = 'home' | 'learn' | 'practice' | 'quiz' | 'results'

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const { progress, recordAnswer, saveQuiz, reset } = useProgress()

  const [screen, setScreen] = useState<Screen>('home')
  const [selectedTables, setSelectedTables] = useState<number[]>(
    loadSelectedTables,
  )
  const [practiceFocus, setPracticeFocus] = useState<Fact[] | undefined>(
    undefined,
  )
  const [practiceKey, setPracticeKey] = useState(0)
  const [quizKey, setQuizKey] = useState(0)
  const [quizOutcome, setQuizOutcome] = useState<QuizOutcome | null>(null)

  useEffect(() => {
    saveSelectedTables(selectedTables)
  }, [selectedTables])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  function goHome() {
    setScreen('home')
    setQuizOutcome(null)
  }

  function startPractice(focus?: Fact[]) {
    setPracticeFocus(focus)
    setPracticeKey((current) => current + 1)
    setScreen('practice')
  }

  function startQuiz() {
    setQuizKey((current) => current + 1)
    setQuizOutcome(null)
    setScreen('quiz')
  }

  function finishQuiz(outcome: QuizOutcome) {
    const score = outcome.answers.filter(
      (answer) => answer.selected === answer.question.answer,
    ).length
    saveQuiz({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      at: Date.now(),
      tables: outcome.tables,
      score,
      total: outcome.answers.length,
      durationMs: outcome.finishedAt - outcome.startedAt,
    })
    setQuizOutcome(outcome)
    setScreen('results')
  }

  const canGoHome = screen !== 'home'

  return (
    <div className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        canGoHome={canGoHome}
        onHome={goHome}
      />

      {screen === 'home' && (
        <Home
          selectedTables={selectedTables}
          onSelectTables={setSelectedTables}
          progress={progress}
          onStartLearn={() => setScreen('learn')}
          onStartPractice={startPractice}
          onStartQuiz={startQuiz}
          onReset={reset}
        />
      )}

      {screen === 'learn' && (
        <LearnView
          key={`learn-${selectedTables.join('-')}`}
          initialTable={selectedTables[0]}
          progress={progress}
          onPracticeTable={(table) => startPractice(factsForTables([table]))}
        />
      )}

      {screen === 'practice' && (
        <PracticeView
          key={`practice-${practiceKey}`}
          tables={selectedTables}
          focusFacts={practiceFocus}
          onAnswer={recordAnswer}
          onStartQuiz={startQuiz}
        />
      )}

      {screen === 'quiz' && (
        <QuizView
          key={`quiz-${quizKey}`}
          tables={selectedTables}
          onAnswer={recordAnswer}
          onFinish={finishQuiz}
          onExit={goHome}
        />
      )}

      {screen === 'results' && quizOutcome && (
        <ResultsView
          outcome={quizOutcome}
          onRetry={startQuiz}
          onPracticeMistakes={startPractice}
        />
      )}

      <footer className="app-footer">
        <span>Practice little and often — ten questions a day adds up.</span>
        <span className="app-footer-note">
          Progress is saved in this browser. No account needed.
        </span>
      </footer>
    </div>
  )
}
