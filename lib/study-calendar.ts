const HAITI_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Port-au-Prince', year: 'numeric', month: '2-digit', day: '2-digit',
})
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
export const STUDY_PLAN_KEY = 'ta-study-plan-v1'

export type StudySession = { day: string; level: number }
export type CalendarActivity = { date: string; kind: string; label: string }
const STUDY_KINDS = new Set(['lesson', 'quiz', 'journal', 'backtest', 'trade'])

export function haitiDay(date: Date): string {
  const parts = Object.fromEntries(HAITI_DAY.formatToParts(date).map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function dayDate(day: string): Date {
  return new Date(`${day}T12:00:00.000Z`)
}

export function validDay(day: unknown): day is string {
  return typeof day === 'string' && DATE_PATTERN.test(day) && Number.isFinite(dayDate(day).getTime()) && dayDate(day).toISOString().slice(0, 10) === day
}

/** Work in UTC for date-only arithmetic; Haiti timezone is applied only to real timestamps. */
export function shiftDay(day: string, days: number): string {
  const date = dayDate(day)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function shiftMonth(month: string, offset: number): string {
  const date = dayDate(`${month}-01`)
  date.setUTCMonth(date.getUTCMonth() + offset)
  return date.toISOString().slice(0, 7)
}

export function monthCells(month: string): string[] {
  const first = `${month}-01`
  const offset = (dayDate(first).getUTCDay() + 6) % 7
  return Array.from({ length: 42 }, (_, i) => shiftDay(first, i - offset))
}

export function learningByDay<T extends CalendarActivity>(activity: readonly T[]): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const item of activity) {
    const date = new Date(item.date)
    if (!Number.isFinite(date.getTime()) || !STUDY_KINDS.has(item.kind)) continue
    const day = haitiDay(date)
    const bucket = map.get(day)
    if (bucket) bucket.push(item)
    else map.set(day, [item])
  }
  return map
}

export function parseStudyPlan(raw: string | null): StudySession[] {
  if (!raw) return []
  try {
    const values: unknown = JSON.parse(raw)
    if (!Array.isArray(values)) return []
    const seen = new Set<string>()
    return values.slice(0, 366).flatMap((value): StudySession[] => {
      if (!value || typeof value !== 'object') return []
      const { day, level } = value
      if (!validDay(day) || typeof level !== 'number' || !Number.isInteger(level) || level < 0 || level > 7 || seen.has(day)) return []
      seen.add(day)
      return [{ day, level }]
    }).sort((a, b) => a.day.localeCompare(b.day))
  } catch {
    return []
  }
}
