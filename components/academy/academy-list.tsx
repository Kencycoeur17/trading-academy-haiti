'use client'
import {Notebook} from '@/components/studio/learning-plan'
import {useLanguage} from '@/components/studio/language'
import {guides} from '@/lib/content/french'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Bookmark, CheckCircle2, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/page-header'
import { COURSES,type Course } from '@/lib/content'
import { useAppState } from '@/lib/store/store'

export function AcademyList({courses=COURSES}:{courses?:Course[]}) {
  const {fr,t:tr}=useLanguage()
  const s = useAppState()
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return courses
    return courses.filter((c) => [c.title, c.fr, c.en, c.goal, ...c.theory,...guides[c.level]].join(' ').toLowerCase().includes(t))
  }, [q,courses])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Academy" title={tr("Akademi an","Académie")} description={tr("8 nivo pwogresif. Yon nivo valide sèlman lè ou reyisi quiz li.","8 niveaux avec fiches en français. Les quiz de validation sont en créole.")} />
      <Notebook/>
      <Link href="/app/konesans" className="rounded-xl border border-primary/40 bg-primary/5 p-4 font-medium">{tr("Dekouvri 6 kou konplemantè — ekonomi, Forex, aksyon, estatistik ak sekirite","Découvrir 6 cours complémentaires en créole")}</Link>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("Chèche yon leson (ex: RSI, bidjè, phishing)","Rechercher une leçon…")} className="pl-9" aria-label="Chèche nan leson yo" />
      </div>
      {list.length === 0 && <p className="text-sm text-muted-foreground">Pa gen leson ki koresponn ak “{q}”.</p>}
      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((c) => {
          const done = s.progress.done.includes(c.level)
          const best = s.progress.attempts.filter((a) => a.kind === 'level' && a.level === c.level).reduce((m, a) => Math.max(m, Math.round((a.score / a.total) * 100)), -1)
          return (
            <li key={c.level}>
              <Link href={`/app/academy/${c.level}`} className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-primary">{tr('NIVO','NIVEAU')} {c.level}</span>
                  <span className="flex items-center gap-2">
                    {s.progress.bookmarks.includes(c.level) && <Bookmark className="size-4 fill-gold text-gold" aria-label="Make" />}
                    {done && (
                      <span className="flex items-center gap-1 text-xs text-gain">
                        <CheckCircle2 className="size-4" /> Valide
                      </span>
                    )}
                  </span>
                </div>
                <h2 className="text-lg font-medium">{fr?c.fr:c.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {fr?c.title:c.fr} · {c.en}
                </p>
                <p className="text-pretty text-sm leading-relaxed">{fr?guides[c.level][0]:c.goal}</p>
                <p className="mt-auto text-xs text-muted-foreground">
                  {fr?<>{c.questions.length} questions en créole · 6 défis bilingues</>:<>{c.theory.length} pwen teyori · {c.questions.length} kesyon · ~{10 + c.theory.length * 3} min{best >= 0 ? ` · Pi bon nòt: ${best}%` : ''}</>}
                </p>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
