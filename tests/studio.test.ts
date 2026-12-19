import { dailyPractice } from '@/lib/daily'
import { definitions } from '@/lib/content/definitions'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { scenarios, vocabulary, concepts } from '@/lib/content/studio'
import { guides } from '@/lib/content/french'
import { levelDistribution } from '@/lib/level-distribution'
import { GLOSSARY } from '@/lib/content'
import { GET } from '@/app/api/change/route'
vi.mock('@/lib/cohort/server',()=>({currentSession:async()=>({role:'student'})}))
describe('Learning studio', () => {
  it('rotates four distinct prompts at midnight in Haiti', () => {
    const a = dailyPractice(new Date('2026-01-01T04:59:59Z'))
    const b = dailyPractice(new Date('2026-01-01T05:00:00Z'))
    expect(a.local).toBe('2025-12-31')
    expect(b.local).toBe('2026-01-01')
    expect(b.ids).not.toEqual(a.ids)
    expect(new Set(b.ids).size).toBe(4)
    expect(b.ids.every((i) => i >= 0 && i < 48)).toBe(true)
  })
  it('covers every level and keeps identical answers across languages', () => {
    const ht = [...scenarios(false), ...vocabulary(false)]
    const fr = [...scenarios(true), ...vocabulary(true)]
    expect(guides.length).toBe(8)
    expect(new Set(ht.map((q) => q.id)).size).toBe(48)
    expect(new Set(GLOSSARY.map((g) => g.en.toLowerCase())).size).toBe(GLOSSARY.length)
    expect(concepts.length).toBe(24)
    expect(GLOSSARY.filter((term) => !definitions[term.en])).toEqual([])
    ht.forEach((q, i) => {
      expect(fr[i].id).toEqual(q.id)
      expect(fr[i].answer).toEqual(q.answer)
      for (const x of [q, fr[i]]) {
        expect(x.prompt.length).toBeGreaterThan(10)
        expect(new Set(x.options).size).toBe(3)
        expect(x.options[x.answer]).toBeTruthy()
        expect(x.explanation).toBeTruthy()
      }
    })
  })
  it('counts each learner once even when levels are out of order', () => {
    expect(levelDistribution([{ levels: [1, 2] }, { levels: [0, 0, 2] }, { levels: [0, 1, 2, 3, 4, 5, 6, 7] }])).toEqual([
      1, 1, 0, 0, 0, 0, 0, 0, 1,
    ])
  })
  afterEach(() => vi.unstubAllGlobals())
  it('only returns positive rates for the selected currencies', async () => {
    vi.stubGlobal('fetch', async () =>
      Response.json({ data: { currency: 'USD', rates: { HTG: '130', CAD: '-1', BTC: '0', OTHER: '12', DOP: 'NaN' } } }),
    )
    expect((await (await GET()).json()).rates).toEqual({ HTG: 130 })
  })
  it('does not invent a price during outages', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 429 }))
    expect((await GET()).status).toBe(503)
  })
})
