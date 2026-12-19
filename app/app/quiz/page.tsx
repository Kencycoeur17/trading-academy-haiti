import type { Metadata } from 'next'
import {Suspense} from 'react'
import {PublicQuiz} from '@/components/academy/public-catalog'
export const metadata:Metadata={title:'Kesyonè'}
export default function QuizPage(){return <Suspense fallback={<p role="status">N ap chaje kesyonè a…</p>}><PublicQuiz/></Suspense>}
