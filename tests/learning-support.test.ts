import { expect, it } from 'vitest'
import { plan } from '@/lib/study-plan'
import { question, response } from '@/lib/cohort/help'
const now = new Date('2026-12-19T15:00:00Z')
const result = (level: number, last_percent: number, last_attempt_at = '2026-12-18T10:00:00Z') => ({
  level,
  last_percent,
  last_attempt_at,
  attempts: 1,
})
it('prioritises gaps, never treats an old failed attempt as the current score', () => {
  const path = plan([0, 1], [result(0, 95), result(0, 25, '2026-12-17T10:00:00Z'), result(1, 60), result(5, 10)], 80, now)
  expect(path.next).toBe(2)
  expect(path.review.map((r) => r.level)).toEqual([1])
  expect(plan([], [], 80, now).next).toBe(0)
  expect(plan([0, 1, 2, 3, 4, 5, 6, 7], [], 80, now).next).toBeUndefined()
})
it('spaces review using Haiti dates and the student threshold', () => {
  const history = [result(0, 89, '2026-12-17T03:00:00Z'), result(1, 92, '2026-12-15T10:00:00Z')]
  expect(plan([0, 1], history, 80, now).review.map((x) => x.level)).toEqual([0])
  expect(plan([0, 1], history, 95, now).review.length).toBe(2)
})
it('rejects contact details, PINs and unexpected topics', () => {
  const q = { topic: 'lesson', level: '1', body: 'Ki jan pou kalkile frè yo?' }
  expect(question.safeParse(q).success).toBe(true)
  for (const extra of [{ level: '9' }, { body: 'PIN 1234 4321 1234' }, { body: 'test@example.org' }, { topic: 'invalid' }])
    expect(question.safeParse({ ...q, ...extra }).success).toBe(false)
})
it('requires explicit confirmation and unique ticket ids', () => {
  const id = 'd0703898-502e-4419-9236-c51c9c17e094'
  const r = { ids: [id], body: 'Verifye diferans pri yo.', confirm: 'on' }
  expect(response.safeParse(r).success).toBe(true)
  for (const patch of [{ ids: [] }, { ids: [id, id] }, { confirm: null }, { ids: ['everyone'] }])
    expect(response.safeParse({ ...r, ...patch }).success).toBe(false)
})
