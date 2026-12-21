'use client'
import {QuizRunner} from '@/components/quiz/quiz-runner'
import type {LmsQuestion} from '@/lib/cohort/lms-model'
export function GuestCourseQuiz({id,questions}:{id:string;questions:LmsQuestion[]}){return <QuizRunner questions={questions.map((q,i)=>({...q,id:id+'-'+i}))} onFinish={()=>{}}/>}
