'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { submitCohortQuiz } from '@/lib/cohort/actions'

type Question = { id:string; prompt:string; options:string[] }
export function VerifiedQuiz({level,questions,version=0}:{level:number;questions:Question[];version?:number}) {
  const [answers,setAnswers] = useState<Record<string,number>>({})
  const [result,setResult] = useState<Awaited<ReturnType<typeof submitCohortQuiz>>|null>(null)
  const [pending,start] = useTransition()
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    start(async()=>{try { setResult(await submitCohortQuiz(level,questions.map(q=>answers[q.id]),version)) } catch {setResult({status:'failed'})}})
  }
  if (result?.status === 'graded' && result.passed) return <p role="status" className="rounded-xl border border-primary p-4">Bravo! {result.score}/{result.total}. Nivo {level} valide sou kont ou.</p>
  return <form onSubmit={submit} className="grid gap-4">
    {questions.map(q=><fieldset key={q.id} className="min-w-0 space-y-2 rounded-xl border p-3 sm:p-4">
      <legend className="max-w-full break-words px-2 font-semibold">{q.prompt}</legend>
      {q.options.map((option,i)=><label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm" key={i}>
        <input required name={q.id} type="radio" checked={answers[q.id]===i} disabled={pending} onChange={()=>setAnswers(prev=>({...prev,[q.id]:i}))}/>
        {option}
      </label>)}
    </fieldset>)}
    {result && <p role="status">{result.status==='failed' ? 'Nou pa ka verifye rezilta a. Tcheke koneksyon an epi eseye ankò.' : `${result.score}/${result.total}. Revize leson an epi eseye ankò.`}</p>}
    <Button disabled={pending} className="w-fit">{pending ? 'N ap verifye…' : 'Verifye repons mwen'}</Button>
  </form>
}
