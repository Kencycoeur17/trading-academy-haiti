'use client'
import {Assessment} from '@/components/cohort/lms-forms'
import type {SupplementaryCourse} from '@/lib/cohort/legacy-courses'
import {SUPPLEMENTARY} from '@/lib/content'
import {QuizRunner,newId} from '@/components/quiz/quiz-runner'
import {update,logActivity} from '@/lib/store/store'
import {PageHeader} from '@/components/page-header'
export function Supplementary({courses=SUPPLEMENTARY,student=false}:{courses?:SupplementaryCourse[];student?:boolean}){
  return <div className="space-y-5"><PageHeader eyebrow="Konesans jeneral" title="Kou konplemantè" description="6 kou gratis pou elèv ak vizitè. Elèv konekte ka anrejistre nòt yo sou kont yo; vizitè ka pratike lokalman."/>
    {courses.map(c=><details key={c.id} className="space-y-4 rounded-2xl border bg-card p-5"><summary className="cursor-pointer font-semibold">{c.title} · {c.fr} / {c.en}</summary><p>{c.goal}</p><ul className="list-disc space-y-2 ps-5">{c.theory.map(t=><li key={t}>{t}</li>)}</ul><div className="rounded-xl border p-4"><h3 className="font-semibold">Egzèsis san entènèt</h3><p>{c.exercise}</p><details className="mt-2"><summary className="cursor-pointer underline">Koreksyon</summary><p>{c.correction}</p></details></div>{student&&c.lmsId&&c.version!==undefined?<Assessment id={c.lmsId} version={c.version} questions={c.questions.map(({prompt,options})=>({prompt,options}))}/>:<QuizRunner questions={c.questions} onFinish={r=>update(d=>{d.progress.attempts.push({id:newId(),kind:'practice',score:r.score,total:r.total,wrong:r.wrong,date:new Date().toISOString()});logActivity(d,{kind:'quiz',label:c.title+': '+r.score+'/'+r.total})})}/>}</details>)}
  </div>
}
