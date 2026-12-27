import { describe, expect, it } from 'vitest'
import { haitiDay, learningByDay, monthCells, parseStudyPlan, shiftDay, shiftMonth, validDay } from '@/lib/study-calendar'

describe('study calendar', () => {
  it('uses Haiti civil date and daylight savings rather than UTC midnight', () => {
    expect(haitiDay(new Date('2026-12-14T04:59:00Z'))).toBe('2026-12-13')
    expect(haitiDay(new Date('2026-12-14T05:00:00Z'))).toBe('2026-12-14')
    expect(haitiDay(new Date('2026-07-10T04:00:00Z'))).toBe('2026-07-10')
  })
  it('lays out a Monday-first grid across month and year boundaries', () => {
    const cells = monthCells('2026-01')
    expect(cells).toHaveLength(42)
    expect(cells[0]).toBe('2025-12-29')
    expect(cells[3]).toBe('2026-01-01')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftDay('2028-02-28', 1)).toBe('2028-02-29')
    expect(validDay('2026-02-29')).toBe(false)
  })
  it('only counts learning events and skips an invalid timestamp', () => {
    const rows = [
      { date: '2026-12-14T04:55:00Z', kind: 'quiz', label: 'Quiz' },
      { date: '2026-12-14T04:58:00Z', kind: 'tool', label: 'Viewed' },
      { date: 'invalid date', kind: 'lesson', label: 'Invalid' },
    ]
    expect([...learningByDay(rows)]).toEqual([['2026-12-13', [rows[0]]]])
  })
  it('rejects malformed/duplicate local plans without breaking the calendar', () => {
    expect(parseStudyPlan('{')).toEqual([])
    expect(parseStudyPlan(JSON.stringify([
      { day: '2026-12-20', level: 0 },
      { day: '2026-12-20', level: 4 },
      { day: '2026-12-19', level: 8 },
      { day: '2026-12-32', level: 1 },
      { day: '2026-12-18', level: 3, name: 'Do not keep' },
    ]))).toEqual([{ day: '2026-12-18', level: 3 }, { day: '2026-12-20', level: 0 }])
  })
})
