'use client'
import {useLanguage} from '@/components/studio/language'

import {StudyPath} from '@/components/studio/path'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { EmptyState, PageHeader } from '@/components/page-header'
import { QuizRunner, newId, shuffle } from './quiz-runner'
import { FINAL_EXAM, QUESTION_BANK, findQuestion, passed, type Question } from '@/lib/content'
import { logActivity, update, useAppState } from '@/lib/store/store'
import type { Attempt } from '@/lib/store/state'
import { dateTime } from '@/lib/format'
import { ListChecks } from 'lucide-react'

type Mode = 'practice' | 'final' | 'mistakes'

const LABELS: Record<Attempt['kind'], string> = { level: 'Nivo', final: 'Egzamen pratik', practice: 'Pratik o aza', mistakes: 'Revizyon erè', placement: 'Tès nivo', security: 'Anti-arnaksyon' }

export function QuizHub({bank=QUESTION_BANK}:{bank?:Question[]}) {
  const s = useAppState()
  const {fr,t:tr}=useLanguage()
  const params = useSearchParams()
  const router = useRouter()
  const initial = (params.get('mode') as Mode | null) ?? null
  const [session, setSession] = useState<{ mode: Mode; questions: Question[]; key: string } | null>(null)

  const [count,setCount]=useState(10)
  const [topic,setTopic]=useState('all')
  const filtered=bank.filter(q=>topic==='all'||(q.topic??'general')===topic)
  const wrongIds = [...new Set(s.progress.attempts.flatMap((a) => a.wrong))]
  const mistakes = wrongIds.map(id=>bank.find(q=>q.id===id)??findQuestion(id)).filter((q): q is Question => Boolean(q))

  const start = (mode: Mode) => {
    const questions = mode === 'final' ? shuffle(FINAL_EXAM) : mode === 'mistakes' ? shuffle(mistakes).slice(0, 15) : shuffle(filtered).slice(0,count)
    if (questions.length === 0) return toast('Pa gen erè pou revize. Bravo!')
    setSession({ mode, questions, key: newId() })
    router.replace('/app/quiz')
  }

  const startedMode=useRef<string|null>(null)
  useEffect(()=>{if(!initial){startedMode.current=null;return}if(!session&&['practice','final','mistakes'].includes(initial)&&startedMode.current!==initial){startedMode.current=initial;start(initial)}},[initial,session])

  const history = [...s.progress.attempts].reverse().slice(0, 15)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Trading Quiz" title={tr("Kesyonè","Quiz")} description={fr?`${bank.length} questions en créole. Les défis pratiques sont bilingues. Seuil de réussite de ${s.settings.passThresholdPct} %.`:`${bank.length} kesyon nan bank lan. Sèy validasyon: ${s.settings.passThresholdPct}%.`} />

      {!session&&<StudyPath/>}
      {session ? (
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">{session.mode === 'final' ? 'Egzamen pratik' : session.mode === 'mistakes' ? 'Revizyon erè' : 'Pratik o aza'}</h2>
            <Button variant="ghost" size="sm" onClick={() => setSession(null)}>
              Kite
            </Button>
          </div>
          <QuizRunner
            key={session.key}
            questions={session.questions}
            thresholdPct={s.settings.passThresholdPct}
            onFinish={(r) =>
              update((d) => {
                // Questions answered correctly in mistakes mode are cleared from earlier attempts.
                if (session.mode === 'mistakes') {
                  const fixed = new Set(session.questions.map((q) => q.id).filter((id) => !r.wrong.includes(id)))
                  for (const a of d.progress.attempts) a.wrong = a.wrong.filter((w) => !fixed.has(w))
                }
                d.progress.attempts.push({ id: newId(), kind: session.mode, score: r.score, total: r.total, wrong: r.wrong, date: new Date().toISOString() })
                logActivity(d, { kind: 'quiz', label: `${LABELS[session.mode]}: ${r.score}/${r.total}${session.mode === 'final' && passed(r.score, r.total, d.settings.passThresholdPct) ? ' (reyisi)' : ''}` })
              })
            }
          />
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-3"><div className="grid gap-2 rounded-xl border p-4 sm:grid-cols-2 md:col-span-3"><label className="text-sm">{tr("Sijè","Thème")}<select value={topic} onChange={e=>setTopic(e.target.value)} className="block w-full rounded-lg border bg-background p-2"><option value="all">{tr("Tout sijè","Tous les thèmes")}</option>{Array.from(new Set(bank.map(q=>q.topic??'general'))).map(t=><option key={t} value={t}>{t.startsWith('level-')?'Nivo '+t.slice(6):t}</option>)}</select></label><label className="text-sm">{tr("Kantite kesyon","Nombre de questions")}<select value={count} onChange={e=>setCount(Number(e.target.value))} className="block w-full rounded-lg border bg-background p-2">{[5,10,20,30].map(n=><option key={n} value={n}>{n}</option>)}</select></label></div>
          <ModeCard title={tr("Pratik o aza","Quiz aléatoire")} text={fr?Math.min(count,filtered.length)+' questions tirées au hasard.':Math.min(count,filtered.length)+" kesyon chwazi o aza nan sijè a."} action={tr("Kòmanse","Commencer")} onClick={() => start('practice')} />
          <ModeCard title={tr("Revizyon erè","Mes erreurs")} text={fr?`${mistakes.length} questions à revoir.`:`${mistakes.length} kesyon ou te rate. Repons kòrèk yo retire yo nan lis la.`} action={tr("Revize","Réviser")} onClick={() => start('mistakes')} disabled={mistakes.length === 0} />
          <ModeCard title={tr("Egzamen pratik","Examen blanc")} text={fr?'Une question par niveau. Entraînement local sans certificat.':`${FINAL_EXAM.length} kesyon, youn pa nivo. Egzèsis lokal, pa sètifika.`} action={tr("Pratike","Pratiquer")} onClick={() => start('final')} />
        </div>
      )}

      <section className="rounded-xl border border-primary/30 bg-primary/5 p-4"><h2 className="font-semibold">{tr("Evalyasyon pou sètifika","Évaluation pour le certificat")}</h2><p className="my-2 text-sm text-muted-foreground">{tr("Egzamen ofisyèl akademi an fèt sou kont elèv ou, epi administratè a valide li. Pratik lokal pa bay sètifika.","L’examen de l’académie nécessite un compte élève et une validation administrative. Les exercices locaux ne donnent pas de certificat.")}</p><Button asChild variant="outline"><Link href="/app/lms?tab=exam">{tr("Ale nan egzamen ofisyèl","Accéder à l’examen")}</Link></Button></section>
      <section className="flex flex-col gap-3" aria-labelledby="hist">
        <h2 id="hist" className="font-medium">
          {tr("Istorik rezilta","Historique")}
        </h2>
        {history.length === 0 ? (
          <EmptyState icon={ListChecks} title={tr("Pa gen rezilta ankò","Aucun résultat")}>
            {tr("Fè yon quiz pou wè rezilta w isit la.","Passe un quiz pour retrouver tes résultats ici.")}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Dat</th>
                  <th className="px-3 py-2 font-medium">Tip</th>
                  <th className="px-3 py-2 text-right font-medium">Nòt</th>
                </tr>
              </thead>
              <tbody>
                {history.map((a) => {
                  const p = Math.round((a.score / a.total) * 100)
                  return (
                    <tr key={a.id} className="border-t border-border">
                      <td className="px-3 py-2 text-muted-foreground">{dateTime(a.date)}</td>
                      <td className="px-3 py-2">
                        {LABELS[a.kind]}
                        {a.level !== undefined ? ` ${a.level}` : ''}
                      </td>
                      <td className={`px-3 py-2 text-right font-mono ${p >= s.settings.passThresholdPct ? 'text-gain' : 'text-loss'}`}>
                        {a.score}/{a.total} ({p}%)
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

function ModeCard({ title, text, action, onClick, disabled }: { title: string; text: string; action: string; onClick: () => void; disabled?: boolean }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
      <h2 className="font-medium">{title}</h2>
      <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
      <Button onClick={onClick} disabled={disabled} className="w-fit">
        {action}
      </Button>
    </div>
  )
}
