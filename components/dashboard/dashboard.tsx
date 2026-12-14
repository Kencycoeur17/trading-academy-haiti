'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen, Flame, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { EmptyState, PageHeader, Stat } from '@/components/page-header'
import { useAppState } from '@/lib/store/store'
import { COURSES } from '@/lib/content'
import { equity, performance } from '@/lib/engine/lab'
import { dateTime, money, pct, signed } from '@/lib/format'
import { NAV } from '@/lib/nav'
import { pedagogicalTips } from '@/components/shell/notifications'
import { StudyCalendar } from './study-calendar'
import { BADGES } from '@/lib/achievements'

export function Dashboard() {
  const s = useAppState()
  const doneCount = s.progress.done.length
  const progressPct = (doneCount / COURSES.length) * 100
  const eq = equity(s.lab)
  const perf = performance(s.lab)
  const quizzes = s.progress.attempts
  const avg = quizzes.length ? (quizzes.reduce((n, a) => n + a.score / a.total, 0) / quizzes.length) * 100 : null
  const resume = s.progress.lastLesson ?? COURSES.find((c) => !s.progress.done.includes(c.level))?.level ?? null
  const goal = pedagogicalTips(s)[0]
  const earned = BADGES.filter((b) => b.check(s))
  const recent = [...s.progress.activity].reverse().slice(0, 6)
  const shortcuts = s.shortcuts.map((h) => NAV.find((n) => n.href === h)).filter((n) => n !== undefined)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Tablo bò" title={`Bonjou, ${s.profile.name}`} description="Tout chif ou wè la a soti nan aktivite ou te fè vrèman nan aplikasyon an." />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-medium">Pwogrè jeneral</p>
            <span className="font-mono text-sm text-muted-foreground">
              {doneCount}/{COURSES.length} nivo
            </span>
          </div>
          <Progress value={progressPct} className="h-3" aria-label="Pwogrè jeneral" />
          <div className="flex flex-wrap gap-2">
            {COURSES.map((c) => (
              <Link
                key={c.level}
                href={`/app/academy/${c.level}`}
                className={`flex size-9 items-center justify-center rounded-lg border font-mono text-sm ${s.progress.done.includes(c.level) ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary'}`}
                aria-label={`Nivo ${c.level}: ${c.title}${s.progress.done.includes(c.level) ? ' (valide)' : ''}`}
              >
                {c.level}
              </Link>
            ))}
          </div>
          {resume !== null && (
            <Button asChild className="w-fit">
              <Link href={`/app/academy/${resume}`}>
                Kontinye: Nivo {resume} — {COURSES[resume].title} <ArrowRight className="size-4" />
              </Link>
            </Button>
          )}
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-5">
          <p className="flex items-center gap-2 font-medium">
            <Flame className="size-5 text-primary" /> Objektif jodi a
          </p>
          {goal ? (
            <>
              <p className="leading-relaxed">{goal.text}</p>
              <Button asChild variant="outline" className="w-fit">
                <Link href={goal.href}>Ale</Link>
              </Button>
            </>
          ) : (
            <p className="leading-relaxed">Ou fini tout etap yo. Revize yon nivo oswa fè egzamen final la.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Nivo aktyèl" value={doneCount === COURSES.length ? 'Fini' : `Nivo ${resume ?? 0}`} />
        <Stat label="Tan aprantisaj" value={`${s.progress.studyMinutes} min`} hint="Tan ou pase sou leson yo" />
        <Stat label="Mwayèn quiz" value={avg === null ? '—' : pct(avg, 0)} hint={`${quizzes.length} tantativ`} />
        <Stat label="Kapital fiktif" value={money(eq)} tone="gold" hint="Lajan fiktif" />
        <Stat label="P&L reyalize" value={signed(s.lab.realized)} tone={s.lab.realized >= 0 ? 'gain' : 'loss'} />
        <Stat label="Tranzaksyon fèmen" value={perf.closedTrades} hint={`${perf.protectedExits} ak SL/TP`} />
        <Stat label="Drawdown max" value={pct(s.lab.dd)} tone={s.lab.dd > 10 ? 'loss' : undefined} />
        <Stat label="Nòt jounal" value={s.journal.length} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 lg:col-span-2" aria-labelledby="cal">
          <h2 id="cal" className="font-medium">
            Kalandriye aprantisaj
          </h2>
          <StudyCalendar activity={s.progress.activity} />
          <Button asChild variant="outline" className="w-fit">
            <Link href="/app/calendar">Louvri kalandriye a <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </section>
        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5" aria-labelledby="badges">
          <h2 id="badges" className="flex items-center gap-2 font-medium">
            <Trophy className="size-4 text-gold" /> Badj ({earned.length}/{BADGES.length})
          </h2>
          {earned.length === 0 ? (
            <p className="text-sm leading-relaxed text-muted-foreground">Valide premye nivo a pou jwenn premye badj ou.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {earned.map((b) => (
                <li key={b.id} className="text-sm">
                  <span className="font-medium">{b.title}</span> <span className="text-muted-foreground">— {b.description}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/app/lms?tab=exam" className="text-sm text-primary hover:underline">
            Wè evalyasyon ak sètifika sou kont ou
          </Link>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 lg:col-span-2" aria-labelledby="recent">
          <h2 id="recent" className="font-medium">
            Aktivite resan
          </h2>
          {recent.length === 0 ? (
            <EmptyState icon={BookOpen} title="Pa gen aktivite ankò">
              Louvri premye leson an pou kòmanse.
            </EmptyState>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {recent.map((a, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>{a.label}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{dateTime(a.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5" aria-labelledby="shortcuts">
          <div className="flex items-center justify-between">
            <h2 id="shortcuts" className="font-medium">
              Rakousi
            </h2>
            <Link href="/app/settings#shortcuts" className="text-xs text-primary hover:underline">
              Modifye
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {shortcuts.map((n) => (
              <Link key={n.href} href={n.href} className="flex flex-col gap-2 rounded-lg border border-border p-3 text-sm hover:border-primary">
                <n.icon className="size-5 text-primary" aria-hidden="true" />
                {n.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
