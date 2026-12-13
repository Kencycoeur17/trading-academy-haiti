import type { Metadata } from 'next'
import { Suspense } from 'react'
import { QuizHub } from '@/components/quiz/quiz-hub'

export const metadata: Metadata = { title: 'Kesyonè' }

export default function QuizPage() {
  return (
    <Suspense>
      <QuizHub />
    </Suspense>
  )
}
