import { dailyPractice } from './daily'
export type Result = { level: number; last_percent: number; last_attempt_at: string; attempts: number }
export function plan(done: number[], results: Result[], threshold: number, now: Date) {
  const today = dailyPractice(now).local
  const latest = new Map<number, Result>()
  for (const r of results) {
    if (
      Number.isInteger(r.level) &&
      r.level >= 0 &&
      r.level < 8 &&
      Number.isFinite(r.last_percent) &&
      Number.isFinite(Date.parse(r.last_attempt_at))
    ) {
      const old = latest.get(r.level)
      if (!old || Date.parse(r.last_attempt_at) >= Date.parse(old.last_attempt_at)) latest.set(r.level, r)
    }
  }
  const levels = Array.from({ length: 8 }, (_, i) => i)
  const next = levels.find((n) => !done.includes(n))
  const elapsed = (date: string) => (Date.parse(today) - Date.parse(dailyPractice(new Date(date)).local)) / 86400000
  const review = levels
    .flatMap((level) => {
      const r = latest.get(level)
      if (!r || (!done.includes(level) && level !== next)) return []
      const days = elapsed(r.last_attempt_at)
      const weak = r.last_percent < threshold
      const interval = r.last_percent < 90 ? 3 : 7
      return weak || days >= interval ? [{ ...r, days, weak }] : []
    })
    .sort((a, b) => Number(b.weak) - Number(a.weak) || a.last_percent - b.last_percent || b.days - a.days)
  return { next, review }
}
