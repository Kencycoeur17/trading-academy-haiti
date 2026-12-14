import type { Metadata } from 'next'
import { Suspense } from 'react'
import {liveBank} from '@/lib/cohort/legacy-courses'
import { QuizHub } from '@/components/quiz/quiz-hub'

export const metadata: Metadata = { title: 'Kesyonè' }

export const dynamic='force-dynamic'
export default async function QuizPage() {
  const bank=await liveBank().catch(()=>undefined)
  return (
    <Suspense>
      <QuizHub bank={bank} />
    </Suspense>
  )
}
