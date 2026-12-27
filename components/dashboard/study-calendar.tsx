import type { Activity } from '@/lib/store/state'
import { dayDate, haitiDay, learningByDay, shiftDay } from '@/lib/study-calendar'
import { cn } from '@/lib/utils'

const DAYS = 35
const formatDay = new Intl.DateTimeFormat('fr-HT', { timeZone: 'UTC', dateStyle: 'long' })

/** Last five weeks of recorded learning, one cell per Haiti civil date. */
export function StudyCalendar({ activity }: { activity: Activity[] }) {
  const counts = learningByDay(activity)
  const today = haitiDay(new Date())
  const days = Array.from({ length: DAYS }, (_, i) => {
    const day = shiftDay(today, i - (DAYS - 1))
    return { day, n: counts.get(day)?.length ?? 0 }
  })
  const active = days.filter((x) => x.n > 0).length

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-7 gap-1.5" role="list" aria-label={`${active} jou aktif sou 35 dènye jou yo`}>
        {days.map(({ day, n }) => (
          <div
            key={day}
            role="listitem"
            title={`${formatDay.format(dayDate(day))}: ${n} aktivite`}
            aria-label={`${formatDay.format(dayDate(day))}: ${n} aktivite`}
            className={cn('h-4 rounded sm:h-5', n === 0 ? 'bg-muted' : n < 3 ? 'bg-primary/40' : n < 6 ? 'bg-primary/70' : 'bg-primary')}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{active} jou aktif sou 35 dènye jou yo. Regilarite pi enpòtan pase vitès.</p>
    </div>
  )
}
