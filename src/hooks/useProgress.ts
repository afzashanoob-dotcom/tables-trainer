import { useCallback, useEffect, useState } from 'react'
import type { Progress, QuizRecord } from '../types'
import { createProgress, recordFactAnswer, recordQuiz } from '../lib/facts'
import { loadProgress, saveProgress } from '../lib/storage'

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(loadProgress)

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const recordAnswer = useCallback(
    (a: number, b: number, correct: boolean) => {
      setProgress((current) => recordFactAnswer(current, a, b, correct))
    },
    [],
  )

  const saveQuiz = useCallback((record: QuizRecord) => {
    setProgress((current) => recordQuiz(current, record))
  }, [])

  const reset = useCallback(() => {
    setProgress(createProgress())
  }, [])

  return { progress, recordAnswer, saveQuiz, reset }
}
