'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PageHeader } from '@/components/page-header'
import { QuizRunner, newId } from '@/components/quiz/quiz-runner'
import { COURSES, PLACEMENT_TEST } from '@/lib/content'
import { logActivity, update, useAppState } from '@/lib/store/store'
import type { KnowledgeLevel, Language } from '@/lib/store/state'
import { cn } from '@/lib/utils'

const GOALS = ['Jere lajan m pi byen', 'Konprann kripto', 'Aprann li grafik', 'Pwoteje m kont arnaksyon', 'Prepare yon karyè finans']
const KNOWLEDGE: { v: KnowledgeLevel; l: string }[] = [
  { v: 'beginner', l: 'Mwen pa konn anyen' },
  { v: 'some', l: 'Mwen konn kèk baz' },
  { v: 'intermediate', l: 'Mwen deja etidye trading' },
]

/** Maps the 5-question placement test score to a starting level. Level 0 is always recommended for minors and beginners. */
function recommend(score: number, knowledge: KnowledgeLevel | null, isMinor: boolean | null) {
  if (isMinor || knowledge === 'beginner') return 0
  return score >= 5 ? 3 : score >= 3 ? 1 : 0
}

export function Onboarding() {
  const s = useAppState()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [name, setName] = useState(s.profile.name)
  const [lang, setLang] = useState<Language>(s.profile.language)
  const [knowledge, setKnowledge] = useState<KnowledgeLevel | null>(s.profile.knowledge)
  const [goals, setGoals] = useState<string[]>(s.profile.goals)
  const [isMinor, setIsMinor] = useState<boolean | null>(s.profile.isMinor)
  const [rec, setRec] = useState<number | null>(null)

  const choice = (active: boolean) => cn('min-h-11 rounded-lg border px-4 py-2 text-left text-sm', active ? 'border-primary bg-primary/10' : 'border-border hover:border-primary')

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader eyebrow={`Etap ${step + 1} sou 3`} title="Ann prepare pakou w" description="Nou pa mande imel, telefòn ni dat nesans. Tout bagay rete sou aparèy ou." />

      {step === 0 && (
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Ki jan pou n rele w? (tinon)</Label>
            <Input id="name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">Lang ou prefere</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['ht', 'Kreyòl'],
                  ['fr', 'Français'],
                  ['en', 'English'],
                ] as const
              ).map(([v, l]) => (
                <button key={v} type="button" className={choice(lang === v)} aria-pressed={lang === v} onClick={() => setLang(v)}>
                  {l}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Kontni pedagojik la an kreyòl; tèm teknik yo gen tradiksyon franse ak angle.</p>
          </fieldset>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">Èske ou gen mwens pase 18 an?</legend>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={choice(isMinor === true)} aria-pressed={isMinor === true} onClick={() => setIsMinor(true)}>
                Wi
              </button>
              <button type="button" className={choice(isMinor === false)} aria-pressed={isMinor === false} onClick={() => setIsMinor(false)}>
                Non
              </button>
            </div>
            {isMinor && <p className="rounded-lg bg-gold/10 p-3 text-sm leading-relaxed">Byenveni! Aprann ak yon paran oswa yon pwofesè. Pa janm ouvri yon kont trading reyèl, epi pa janm bay okenn moun enfòmasyon pèsonèl ou.</p>}
          </fieldset>
          <Button className="w-fit" onClick={() => setStep(1)} disabled={!name.trim() || isMinor === null}>
            Kontinye
          </Button>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">Nivo konesans ou</legend>
            {KNOWLEDGE.map((k) => (
              <button key={k.v} type="button" className={choice(knowledge === k.v)} aria-pressed={knowledge === k.v} onClick={() => setKnowledge(k.v)}>
                {k.l}
              </button>
            ))}
          </fieldset>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">Objektif ou (plizyè chwa posib)</legend>
            <div className="flex flex-wrap gap-2">
              {GOALS.map((g) => {
                const on = goals.includes(g)
                return (
                  <button key={g} type="button" className={choice(on)} aria-pressed={on} onClick={() => setGoals(on ? goals.filter((x) => x !== g) : [...goals, g])}>
                    {g}
                  </button>
                )
              })}
            </div>
          </fieldset>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setStep(0)}>
              Retounen
            </Button>
            <Button onClick={() => setStep(2)} disabled={!knowledge}>
              Pase tès nivo a
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5">
          {rec === null ? (
            <QuizRunner
              questions={PLACEMENT_TEST}
              thresholdPct={60}
              onFinish={(r) => {
                const level = recommend(r.score, knowledge, isMinor)
                setRec(level)
                update((d) => {
                  d.profile = { ...d.profile, name: name.trim().slice(0, 40), language: lang, knowledge, goals, isMinor, onboarded: true, recommendedLevel: level }
                  d.progress.attempts.push({ id: newId(), kind: 'placement', score: r.score, total: r.total, wrong: r.wrong, date: new Date().toISOString() })
                  logActivity(d, { kind: 'quiz', label: `Tès nivo: ${r.score}/${r.total}` })
                })
              }}
            />
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-lg font-medium">Pakou rekòmande: kòmanse nan Nivo {rec}</p>
              <p className="leading-relaxed text-muted-foreground">
                {COURSES[rec].title}. Tès sa a pa valide okenn nivo — chak nivo toujou bezwen pwòp quiz pa li.
              </p>
              <Button className="w-fit" onClick={() => router.push(`/app/academy/${rec}`)}>
                Ale nan Nivo {rec}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
