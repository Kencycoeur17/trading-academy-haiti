'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { PageHeader, Stat } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { COURSES } from '@/lib/content'
import { dayDate, haitiDay, learningByDay, monthCells, parseStudyPlan, shiftDay, shiftMonth, STUDY_PLAN_KEY, type StudySession } from '@/lib/study-calendar'
import { useAppState } from '@/lib/store/store'
import { cn } from '@/lib/utils'

const weekday = ['Len', 'Madi', 'Mèk', 'Jedi', 'Van', 'Sam', 'Dim']
const months = ['Janvye', 'Fevriye', 'Mas', 'Avril', 'Me', 'Jen', 'Jiyè', 'Out', 'Septanm', 'Oktòb', 'Novanm', 'Desanm']
const dayNames = ['Dimanch', 'Lendi', 'Madi', 'Mèkredi', 'Jedi', 'Vandredi', 'Samdi']

function dayLabel(day: string) {
  return `${dayNames[dayDate(day).getUTCDay()]} ${Number(day.slice(8))} ${months[Number(day.slice(5, 7)) - 1]}`
}

export function LearningCalendar() {
  const { progress } = useAppState()
  const today = haitiDay(new Date())
  const [month, setMonth] = useState(today.slice(0, 7))
  const [selectedDay, setSelectedDay] = useState(today)
  const [draftLevel, setDraftLevel] = useState<number | null>(null)
  const [plan, setPlan] = useState<StudySession[]>([])
  const [loaded, setLoaded] = useState(false)
  const [notice, setNotice] = useState('')
  const byDay = useMemo(() => learningByDay(progress.activity), [progress.activity])
  const byPlan = useMemo(() => new Map(plan.map((s) => [s.day, s])), [plan])
  const nextLevel = COURSES.find((c) => !progress.done.includes(c.level))
  const nextSession = plan.find((s) => s.day >= today)
  const selectedSession = byPlan.get(selectedDay)
  const selectedActivity = byDay.get(selectedDay) ?? []
  const last7 = Array.from({ length: 7 }, (_, i) => shiftDay(today, -i))
  const activeDays = last7.filter((day) => byDay.has(day)).length
  const canPlan = selectedDay >= today && selectedDay <= shiftDay(today, 180)
  const monthName = `${months[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`
  const todayMonth = today.slice(0, 7)

  useEffect(() => {
    try {
      setPlan(parseStudyPlan(localStorage.getItem(STUDY_PLAN_KEY)))
    } catch {
      setNotice('Navigatè a pa pèmèt li plan an. Ou toujou ka wè aktivite ou yo.')
    } finally {
      setLoaded(true)
    }
  }, [])

  function select(day: string) {
    setSelectedDay(day)
    setMonth(day.slice(0, 7))
    setDraftLevel(null)
    setNotice('')
  }

  function save(next: StudySession[], message: string) {
    try {
      const sorted = [...next].sort((a, b) => a.day.localeCompare(b.day))
      localStorage.setItem(STUDY_PLAN_KEY, JSON.stringify(sorted))
      setPlan(sorted)
      setDraftLevel(null)
      setNotice(message)
    } catch {
      setNotice('Plan an pa sove. Tcheke si navigatè a pèmèt estokaj sou aparèy sa a.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Pakou pa w"
        title="Kalandriye aprantisaj"
        description="Chwazi jou pou etidye, suiv aktivite w epi kontinye nan nivo ou poko valide. Tout dat yo se lè Ayiti."
        actions={<Button asChild variant="outline"><Link href="/app">Retounen sou tablo bò a</Link></Button>}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Jou aktif sou 7 dènye jou yo" value={`${activeDays}/7`} hint="Leson, quiz, jounal ak pratik" />
        <Stat label="Nivo valide" value={`${progress.done.length}/${COURSES.length}`} />
        <Stat label="Pwochen sesyon" value={nextSession ? dayLabel(nextSession.day) : 'Pa gen sesyon'} hint={nextSession ? `Nivo ${nextSession.level}` : 'Chwazi yon jou pou planifye'} />
      </div>
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[1.2fr_1fr]">
        <section className="min-w-0 rounded-2xl border border-border bg-card p-3 sm:p-5" aria-labelledby="calendar-month">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="calendar-month" aria-live="polite" className="flex items-center gap-2 font-semibold">
              <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden="true" />
              {monthName}
            </h2>
            <nav aria-label="Navige pa mwa" className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="size-10" aria-label="Mwa anvan" disabled={month <= shiftMonth(todayMonth, -24)} onClick={() => select(`${shiftMonth(month, -1)}-01`)}>
                <ChevronLeft aria-hidden="true" />
              </Button>
              <Button variant="outline" size="sm" className="h-10" onClick={() => select(today)}>Jodi a</Button>
              <Button variant="ghost" size="icon" className="size-10" aria-label="Mwa apre" disabled={month >= shiftMonth(todayMonth, 24)} onClick={() => select(`${shiftMonth(month, 1)}-01`)}>
                <ChevronRight aria-hidden="true" />
              </Button>
            </nav>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {weekday.map((d) => <span key={d} className="py-1 text-center text-[10px] font-medium text-muted-foreground sm:text-xs">{d}</span>)}
            {monthCells(month).map((day) => {
              const inMonth = day.startsWith(month)
              const count = byDay.get(day)?.length ?? 0
              const hasPlan = byPlan.has(day)
              return (
                <button
                  key={day}
                  type="button"
                  aria-current={day === today ? 'date' : undefined}
                  aria-pressed={selectedDay === day}
                  aria-label={`${dayLabel(day)} ${day.slice(0, 4)}${hasPlan ? ', sesyon planifye' : ''}${count ? `, ${count} aktivite` : ''}`}
                  onClick={() => select(day)}
                  className={cn(
                    'relative flex min-h-10 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-transparent py-1 text-xs tabular-nums hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring sm:min-h-12 sm:text-sm',
                    inMonth ? 'text-foreground' : 'text-muted-foreground',
                    day === today && 'border-border font-bold',
                    selectedDay === day && 'border-primary bg-primary/10',
                  )}
                >
                  <span>{Number(day.slice(8))}</span>
                  <span aria-hidden="true" className="flex h-2 items-center gap-1">
                    {count > 0 && <span className="size-1.5 rounded-full bg-primary" />}
                    {hasPlan && <span className="size-1.5 rounded-sm border border-gold" />}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-primary" aria-hidden="true" /> Aktivite anrejistre</span>
            <span className="flex items-center gap-2"><span className="size-2 rounded-sm border border-gold" aria-hidden="true" /> Sesyon planifye</span>
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5" aria-labelledby="selected-day">
          <h2 id="selected-day" className="font-semibold">{dayLabel(selectedDay)} {selectedDay.slice(0, 4)}</h2>
          {selectedSession ? (
            <div className="mt-3 flex flex-col items-start gap-2 rounded-xl border border-gold/40 bg-gold/5 p-3">
              <p className="text-xs font-medium text-gold">Sesyon planifye</p>
              <p className="text-sm font-medium">Nivo {selectedSession.level} · {COURSES[selectedSession.level].title}</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" className="h-10"><Link href={`/app/academy/${selectedSession.level}`}>Louvri leson an <ArrowRight aria-hidden="true" /></Link></Button>
                <Button variant="ghost" size="sm" className="h-10" onClick={() => save(plan.filter((s) => s.day !== selectedDay), 'Sesyon an retire.')}>Retire nan plan an</Button>
              </div>
            </div>
          ) : null}
          {canPlan ? (
            <form className="mt-4 flex flex-col items-start gap-2" onSubmit={(event) => {
              event.preventDefault()
              if (!loaded) return
              const level = draftLevel ?? selectedSession?.level ?? nextLevel?.level ?? 0
              if (!COURSES[level]) return
              save([...plan.filter((s) => s.day !== selectedDay), { day: selectedDay, level }].slice(-366), 'Sesyon an sove sou aparèy sa a.')
            }}>
              <label htmlFor="session-level" className="text-sm font-medium">Leson pou jou sa a</label>
              <select id="session-level" value={draftLevel ?? selectedSession?.level ?? nextLevel?.level ?? 0} onChange={(event) => setDraftLevel(Number(event.target.value))} className="min-h-11 w-full min-w-0 rounded-md border border-border bg-background px-2 text-sm">
                {COURSES.map((c) => <option key={c.level} value={c.level}>Nivo {c.level} · {c.title}{progress.done.includes(c.level) ? ' (revizyon)' : ''}</option>)}
              </select>
              <Button type="submit" variant={selectedSession ? 'outline' : 'default'} className="h-10" disabled={!loaded}>{selectedSession ? 'Mete plan an ajou' : 'Planifye sesyon an'}</Button>
            </form>
          ) : <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Ou ka planifye soti jodi a pou rive nan 180 jou.</p>}
          <p role="status" className="mt-2 text-sm text-muted-foreground">{notice}</p>
          <div className="mt-4 border-t border-border pt-4">
            <h3 className="text-sm font-semibold">Aktivite pou jou sa a</h3>
            {selectedActivity.length ? (
              <ul className="mt-2 space-y-2 text-sm">
                {[...selectedActivity].reverse().slice(0, 6).map((a, i) => <li key={`${a.date}-${i}`} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><span className="break-words">{a.label}</span></li>)}
                {selectedActivity.length > 6 && <li className="text-muted-foreground">+ {selectedActivity.length - 6} lòt aktivite</li>}
              </ul>
            ) : <p className="mt-2 text-sm text-muted-foreground">Pa gen aktivite anrejistre pou jou sa a.</p>}
          </div>
        </section>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4">
        <p className="text-sm leading-relaxed text-muted-foreground">Plan an rete nan navigatè sa a. Li pa mande kont, li pa voye notifikasyon, epi li pa parèt sou yon lòt aparèy.</p>
        <Button asChild variant="outline" className="h-10"><Link href={nextLevel ? `/app/academy/${nextLevel.level}` : '/app/academy'}>{nextLevel ? `Kontinye ak Nivo ${nextLevel.level}` : 'Revize kou yo'} <ArrowRight aria-hidden="true" /></Link></Button>
      </div>
    </div>
  )
}
