'use client'
import { dailyPractice } from '@/lib/daily'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { RotateCcw, CheckCircle2, ArrowRight } from 'lucide-react'
import { scenarios, vocabulary, concepts } from '@/lib/content/studio'
import { useLanguage } from '@/components/studio/language'
import { shuffle } from '@/components/quiz/quiz-runner'
import { COURSES } from '@/lib/content'
import { Button } from '@/components/ui/button'
import {useContext} from 'react'
import {ProfileContext} from '@/components/shell/app-shell'
type History = Record<string, boolean>
type Step = { id: number; order: number[] }
export default function Practice() {
  const key='ta-practice-v1:'+useContext(ProfileContext)
  const { t, fr } = useLanguage()
  const bank = [...scenarios(fr), ...vocabulary(fr)]
  const [daily, setDaily] = useState<ReturnType<typeof dailyPractice> | null>(null)
  const [record, setRecord] = useState<History>({})
  const [saved, setSaved] = useState(true)
  const [steps, setSteps] = useState<Step[]>([])
  const [answers, answer] = useState<number[]>([])
  const [picked, pick] = useState<number | null>(null)
  const [level, select] = useState(-1)
  const [card, flip] = useState(0)
  const [open, reveal] = useState(false)
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || '{}')
      if (data && typeof data === 'object') setRecord(data)
    } catch {
      setSaved(false)
    }
    function refresh() {
      setDaily(dailyPractice(new Date()))
    }
    refresh()
    window.addEventListener('focus', refresh)
    const n = new URLSearchParams(location.search).get('level')
    if (n && /^[0-7]$/.test(n)) select(+n)
    return () => window.removeEventListener('focus', refresh)
  }, [key])
  const pool = bank.map((_, i) => i).filter((i) => level === -1 || Math.floor((i % 24) / 3) === level)
  const retry = pool.filter((i) => record[bank[i].id] === false)
  const mastered = pool.filter((i) => record[bank[i].id] === true).length
  function start(ids: number[]) {
    setSteps(shuffle(ids).map((id) => ({ id, order: shuffle([0, 1, 2]) })))
    answer([])
    pick(null)
  }
  const step = steps[answers.length]
  const q = step && bank[step.id]
  const wrong = steps.filter((s, i) => answers[i] !== bank[s.id].answer)
  function next() {
    if (picked === null) return
    const updated = { ...record, [q.id]: picked === q.answer }
    setRecord(updated)
    try {
      localStorage.setItem(key, JSON.stringify(updated))
    } catch {
      setSaved(false)
    }
    answer([...answers, picked])
    pick(null)
  }
  const index = level < 0 ? card : level * 3 + card
  const word = concepts[index]
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <header className="studio-banner">
        <p className="kicker">Trading Academy · HT / FR</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{t('Defi pratik', 'Défis pratiques')}</h1>
        <p className="mt-2 text-sm">
          {t(
            'Egzèsis fiktif sou aparèy sa a. Yo pa konte pou sètifika a.',
            'Simulations sur cet appareil, sans effet sur le certificat.',
          )}
        </p>
      </header>
      {!saved && <p role="alert">{t('Navigatè a pa ka sove rezilta yo.', 'Enregistrement local indisponible.')}</p>}
      {!steps.length ? (
        <>
          <section className="space-y-5 rounded-2xl border bg-card p-5">
            <label className="block text-sm font-medium">
              {t('Chwazi yon nivo', 'Choisis un niveau')}
              <select
                className="mt-2 block w-full rounded-xl border bg-background p-3"
                value={level}
                onChange={(e) => {
                  select(+e.target.value)
                  flip(0)
                  reveal(false)
                }}
              >
                <option value={-1}>{t('Tout nivo yo', 'Tous niveaux')}</option>
                {COURSES.map((c) => (
                  <option key={c.level} value={c.level}>
                    {c.level} · {fr ? c.fr : c.title}
                  </option>
                ))}
              </select>
            </label>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>{t('Dènye repons ki kòrèk', 'Dernières réponses correctes')}</span>
                <b>
                  {mastered} / {pool.length}
                </b>
              </div>
              <div className="flex gap-0.5">
                {pool.map((i) => (
                  <div
                    key={i}
                    className={
                      'h-2 flex-1 rounded-sm ' +
                      (record[bank[i].id] ? 'bg-primary' : record[bank[i].id] === false ? 'bg-gold' : 'bg-muted')
                    }
                  />
                ))}
              </div>
            </div>
            {level === -1 && daily && (
              <button
                className="flex w-full items-center justify-between gap-2 rounded-xl bg-primary p-4 text-left font-semibold text-primary-foreground"
                onClick={() => start(daily.ids)}
              >
                <span>
                  {t('Defi jodi a', 'Défi du jour')} · 4 {t('kesyon', 'questions')}
                  <span className="mt-1 block text-xs font-normal">Haïti · {daily.local}</span>
                </span>
                <ArrowRight />
              </button>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                t('Ka pratik', 'Études de cas'),
                t('Vokabilè', 'Vocabulaire'),
                t('Tès konplè', 'Test complet'),
                t('Revize erè yo', 'Revoir mes erreurs'),
              ].map((label, i) => {
                const ids = [pool.filter((n) => n < 24), pool.filter((n) => n >= 24), pool, retry][i]
                return (
                  <button
                    disabled={!ids.length}
                    key={i}
                    onClick={() => start(ids)}
                    className="flex items-center justify-between rounded-xl border px-4 py-4 text-left font-semibold hover:border-primary disabled:opacity-50"
                  >
                    {label}
                    <span className="font-mono text-primary">{ids.length}</span>
                  </button>
                )
              })}
            </div>
          </section>
          <section className="rounded-2xl border bg-card p-5">
            <p className="kicker text-primary">
              {t('Kat memwa', 'Carte mémoire')} · {card + 1}/{level < 0 ? 24 : 3}
            </p>
            <button
              className="my-4 flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-xl bg-primary/5 p-4"
              aria-expanded={open}
              onClick={() => reveal(!open)}
            >
              <strong className="text-2xl">{word[0]}</strong>
              {open ? (
                <>
                  <b>
                    {word[2]} · {word[1]}
                  </b>
                  {word[fr ? 4 : 3]}
                </>
              ) : (
                <span className="text-sm">{t('Peze pou w wè sans mo a', 'Toucher pour voir la définition')}</span>
              )}
            </button>
            <Button
              variant="outline"
              onClick={() => {
                flip((card + 1) % (level < 0 ? 24 : 3))
                reveal(false)
              }}
            >
              {t('Pwochen kat', 'Carte suivante')} <ArrowRight />
            </Button>
          </section>
        </>
      ) : (
        <section className="space-y-4 rounded-2xl border bg-card p-5">
          {step ? (
            <>
              <div className="flex items-center justify-between">
                <span className="font-mono">
                  {answers.length + 1} / {steps.length}
                </span>
                <button className="text-sm underline" onClick={() => start([])}>
                  {t('Kite', 'Quitter')}
                </button>
              </div>
              <progress className="w-full accent-primary" value={answers.length} max={steps.length} />
              <h2 className="text-xl font-semibold" aria-live="polite">
                {q.prompt}
              </h2>
              {step.order.map((i) => (
                <button
                  key={i}
                  disabled={picked !== null}
                  onClick={() => pick(i)}
                  className={
                    'flex w-full items-center justify-between rounded-xl border p-4 text-left ' +
                    (picked === null
                      ? 'hover:border-primary'
                      : i === q.answer
                        ? 'border-primary bg-primary/10'
                        : i === picked
                          ? 'border-loss bg-loss/10'
                          : '')
                  }
                >
                  {q.options[i]}
                  {picked !== null && i === q.answer && <CheckCircle2 className="shrink-0 text-primary" />}
                </button>
              ))}
              {picked !== null && (
                <div role="status" className="space-y-3 rounded-xl bg-muted p-4">
                  <b>{picked === q.answer ? t('Bravo!', 'Bravo !') : t('Ann gade sa ankò', 'À revoir')}</b>
                  <p>{q.explanation}</p>
                  <Button onClick={next}>
                    {answers.length === steps.length - 1 ? t('Rezilta', 'Résultats') : t('Kontinye', 'Continuer')}{' '}
                    <ArrowRight />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <h2 role="status" className="text-3xl font-bold">
                {steps.length - wrong.length} / {steps.length} · {Math.round(100 * (1 - wrong.length / steps.length))}%
              </h2>
              <div className="flex flex-wrap gap-2">
                {!!wrong.length && (
                  <Button onClick={() => start(wrong.map((s) => s.id))}>
                    <RotateCcw />
                    {t('Refè erè yo', 'Reprendre les erreurs')}
                  </Button>
                )}
                <Button variant="outline" onClick={() => start([])}>
                  {t('Retounen', 'Retour')}
                </Button>
              </div>
              {wrong.length === 0 ? (
                <p>{t('Bravo! Ou metrize seri sa a.', 'Bravo ! Cette série est maîtrisée.')}</p>
              ) : (
                wrong.map(({ id }) => {
                  const level = Math.floor((id % 24) / 3)
                  return (
                    <article key={id} className="space-y-2 border-t pt-4">
                      <b>{bank[id].prompt}</b>
                      <p>
                        {bank[id].options[bank[id].answer]} · {bank[id].explanation}
                      </p>
                      <Link className="text-primary underline" href={'/app/academy/' + level}>
                        {t('Revize nivo', 'Revoir le niveau')} {level}
                      </Link>
                    </article>
                  )
                })
              )}
            </>
          )}
        </section>
      )}
    </div>
  )
}
