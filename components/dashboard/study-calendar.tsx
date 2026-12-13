import type { Activity } from '@/lib/store/state'
import { cn } from '@/lib/utils'

const DAYS = 35

function key(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

/** Last five weeks of recorded activity, one cell per day. */
export function StudyCalendar({ activity }: { activity: Activity[] }) {
  const counts = new Map<string, number>()
  for (const a of activity) {
    const k = key(new Date(a.date))
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  const today = new Date()
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (DAYS - 1 - i))
    return { d, n: counts.get(key(d)) ?? 0 }
  })
  const active = days.filter((x) => x.n > 0).length

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-7 gap-1.5" role="list" aria-label={`${active} jou aktif sou 35 dènye jou yo`}>
        {days.map(({ d, n }) => (
          <div
            key={d.toISOString()}
            role="listitem"
            title={`${d.toLocaleDateString('fr-HT')}: ${n} aktivite`}
            aria-label={`${d.toLocaleDateString('fr-HT')}: ${n} aktivite`}
            className={cn('aspect-square rounded', n === 0 ? 'bg-muted' : n < 3 ? 'bg-primary/40' : n < 6 ? 'bg-primary/70' : 'bg-primary')}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{active} jou aktif sou 35 dènye jou yo. Regilarite pi enpòtan pase vitès.</p>
    </div>
  )
}
