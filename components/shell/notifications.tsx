'use client'

import Link from 'next/link'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAppState } from '@/lib/store/store'
import { COURSES } from '@/lib/content'
import type { AppState } from '@/lib/store/state'

type Tip = { text: string; href: string }

/** Pedagogical reminders computed only from recorded activity — no fake alerts. */
export function pedagogicalTips(s: AppState): Tip[] {
  const tips: Tip[] = []
  if (!s.profile.onboarded) tips.push({ text: 'Fè tès nivo a pou jwenn yon pakou rekòmande.', href: '/app/onboarding' })
  const next = COURSES.find((c) => !s.progress.done.includes(c.level))
  if (next) tips.push({ text: `Pwochen etap: Nivo ${next.level} — ${next.title}.`, href: `/app/academy/${next.level}` })
  const wrong = new Set(s.progress.attempts.flatMap((a) => a.wrong))
  if (wrong.size > 0) tips.push({ text: `${wrong.size} kesyon pou revize nan mòd erè yo.`, href: '/app/quiz?mode=mistakes' })
  const closed = s.lab.ledger.filter((t) => t.pnl !== null).length
  if (closed > 0 && s.journal.length === 0) tips.push({ text: 'Ou fè tranzaksyon nan Lab la: ekri premye nòt jounal ou.', href: '/app/journal' })
  if (s.lab.dd > 10) tips.push({ text: `Drawdown ou rive ${s.lab.dd.toFixed(1)}%. Revize jesyon risk la.`, href: '/app/academy/5' })
  return tips
}

export function Notifications() {
  const tips = pedagogicalTips(useAppState())
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifikasyon (${tips.length})`}>
          <Bell className="size-5" />
          {tips.length > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-gold" aria-hidden="true" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <p className="mb-2 text-sm font-medium">Rapèl pedagojik</p>
        {tips.length === 0 ? (
          <p className="text-sm text-muted-foreground">Pa gen anyen pou kounye a. Bon travay!</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {tips.map((t) => (
              <li key={t.text}>
                <Link href={t.href} className="block rounded-md px-2 py-2 text-sm leading-relaxed hover:bg-accent">
                  {t.text}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
