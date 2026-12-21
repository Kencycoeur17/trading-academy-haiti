'use client'
import {useActionState,useState} from 'react'
import Link from 'next/link'
import {useLanguage} from '@/components/studio/language'
import {lesson,challengeXp} from '@/lib/cohort/challenge'
import {finishDay} from '@/lib/cohort/challenge-action'
import {COURSES} from '@/lib/content'
import {concepts} from '@/lib/content/studio'
import {guides} from '@/lib/content/french'
import {Button} from '@/components/ui/button'

export function Challenge({completed,today}:{completed:number;today:boolean}){
 const {t,fr}=useLanguage()
 const [review,select]=useState(0)
 const [status,action,busy]=useActionState(finishDay,'')
 const current=Math.min(30,completed+(today?0:1))
 const day=review||current
 const {level,index,questions}=lesson(day,fr)
 const base=level*3,c=COURSES[level],g=guides[level]
 const reading=fr?[g[1],g[2],g[3]]:[c.theory[0],c.theory[1]||c.goal,c.demo]
 const locked=day<=completed
 return <div className="mx-auto w-full max-w-3xl space-y-5">
 <section className="studio-banner space-y-4">
 <p className="kicker">30 {t('jou','jours')} · {challengeXp(completed)} XP</p>
 <h1 className="text-3xl font-bold">{completed===30?t('🏆 Defi 30 jou reyisi','🏆 Défi de 30 jours réussi'):t('Yon etap chak jou','Une étape par jour')}</h1>
 <p>{completed}/30 · {t('20 XP pa jou, 100 anplis lè w fini. Ou ka pran poz san pèdi pwogrè w.','20 XP par jour et 100 de bonus à la fin. Une pause conserve tes progrès.')}</p>
 <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">{Array.from({length:30},(_,i)=><button key={i} type="button" disabled={i>=current} aria-pressed={day===i+1} onClick={()=>select(i+1)} className={'rounded-lg py-2 font-mono disabled:opacity-40 aria-pressed:ring-2 aria-pressed:ring-amber-300 '+(i<completed?'bg-emerald-300 text-slate-950':'bg-white/10')}>{i+1}</button>)}</div>
 </section>
 {today&&completed<30&&<p className="rounded-xl border p-4 text-primary" role="status">{t('Jodi a fini! Pwochen etap la ap louvri a minwi, lè Ayiti. Ou ka revize.','Étape réussie ! La prochaine ouvre à minuit, heure d’Haïti. Tu peux réviser.')}</p>}
 <section className="space-y-4 rounded-2xl border bg-card p-5">
 <p className="kicker">{t('Jou','Jour')} {day} · {day===30?t('Evalyasyon final','Évaluation finale'):day>24?t('Revizyon','Révision'):concepts[index][fr?1:2]}</p>
 <h2 className="text-xl font-semibold">{fr?g[0]:c.goal}</h2>
 <p>{reading[index%3]}</p>
 <div className="grid gap-2">{concepts.slice(base,base+3).map(term=><details key={term[0]} className="rounded-lg bg-muted p-3"><summary className="cursor-pointer">{term[2]} · {term[1]} · {term[0]}</summary><p className="mt-2">{term[fr?4:3]}</p></details>)}</div>
 <p>{fr?g[4]:c.exercise}</p>
 <details><summary className="cursor-pointer text-primary">{t('Gade koreksyon an','Voir le corrigé')}</summary>{fr?g[5]:c.correction}</details>
 <Link className="block underline" href={'/app/academy/'+level}>{t('Li kou a','Lire la leçon')}</Link>
 </section>
 <form key={day} action={action} className="space-y-4">
 <input type="hidden" name="day" value={day}/>
 {questions.map((q,i)=><fieldset className="grid min-w-0 gap-2 rounded-2xl border p-4" key={q.id}><legend className="px-2 text-primary">Quiz {i+1}/{questions.length}</legend><p>{q.prompt}</p>
 {q.options.map((item,j)=><label key={j} className="flex gap-3 rounded-xl bg-muted p-3"><input type="radio" name={'q'+i} required disabled={locked} defaultChecked={locked&&q.answer===j} value={j}/>{item}</label>)}
 {(locked||status==='retry')&&<p className="text-sm text-primary">{q.explanation}</p>}</fieldset>)}
 {!locked&&<Button disabled={busy} className="w-full">{t('Valide jounen an','Valider la journée')}</Button>}
 {!locked&&status==='retry'&&<p role="alert">{t('Revize eksplikasyon yo epi eseye ankò.','Relis les explications et réessaie.')}</p>}
 {['error','session','refresh'].includes(status)&&<a href="/app/30-jou" className="underline">{t('Rechaje pou verifye pwogrè w','Actualise pour vérifier tes progrès')}</a>}
 </form><Link className="block text-primary" href="/app/lab">Trading Lab Pro →</Link></div>
}
