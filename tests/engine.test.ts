import { describe, expect, it } from 'vitest'
import { advance, cancelOrder, createLab, equity, marketBuy, marketSellAll, placeLimit, setProtection, changeScenario, markPrice } from '@/lib/engine/lab'
import { CLASSIC_SERIES, SCENARIOS, SCENARIO_LIST, WARMUP, aggregate } from '@/lib/engine/scenarios'
import { ema, rsi } from '@/lib/engine/indicators'
import { runBacktest } from '@/lib/engine/backtest'
import { breakEvenWinRate, positionSize, recoveryNeeded } from '@/lib/engine/risk'
import { migrateV1 } from '@/lib/store/state'
import { QUESTION_BANK, GLOSSARY, COURSES, passed } from '@/lib/content'

const costs = { feePct: 0.1, slippagePct: 0.05 }

describe('scenarios', () => {
  it('preserves v1 classic closes after warmup', () => {
    for (const id of ['up', 'down', 'mix'] as const) {
      CLASSIC_SERIES[id].forEach((c, i) => expect(SCENARIOS[id].candles[WARMUP + i].close).toBe(c))
    }
  })
  it('produces valid OHLC everywhere', () => {
    for (const s of SCENARIO_LIST)
      for (const c of s.candles) {
        expect(c.high).toBeGreaterThanOrEqual(Math.max(c.open, c.close))
        expect(c.low).toBeLessThanOrEqual(Math.min(c.open, c.close))
        expect(c.low).toBeGreaterThan(0)
      }
  })
  it('aggregation never includes candles after the tick', () => {
    const s = SCENARIOS.mix
    const agg = aggregate(s.candles, 210, 4)
    expect(agg[agg.length - 1].close).toBe(s.candles[210].close)
  })
})

describe('indicators are causal', () => {
  it('ema/rsi prefix does not change when future values are appended', () => {
    const v = SCENARIOS.volatile.candles.map((c) => c.close)
    const a = ema(v.slice(0, 120), 20)
    const b = ema(v, 20).slice(0, 120)
    expect(a).toEqual(b)
    expect(rsi(v.slice(0, 120))).toEqual(rsi(v).slice(0, 120))
  })
})

describe('lab invariants', () => {
  it('rejects orders over available funds and invalid amounts', () => {
    const lab = createLab(10_000)
    expect(marketBuy(lab, 10_000, costs).ok).toBe(false)
    expect(marketBuy(lab, -5, costs).ok).toBe(false)
    expect(marketBuy(lab, Number.NaN, costs).ok).toBe(false)
    expect(marketSellAll(lab, costs).ok).toBe(false)
  })
  it('round trip at same candle loses money (no capital creation)', () => {
    const lab = createLab(10_000)
    const b = marketBuy(lab, 5_000, costs)
    expect(b.ok).toBe(true)
    const s = marketSellAll(b.lab, costs)
    expect(s.lab.cash).toBeLessThan(10_000)
    expect(s.lab.units).toBe(0)
  })
  it('reserves funds for buy limits and releases them on cancel', () => {
    const lab = createLab(10_000)
    const p = markPrice(lab)
    const r = placeLimit(lab, 'buy', 4_000, p * 0.5, costs)
    expect(r.ok).toBe(true)
    expect(r.lab.reserved).toBeCloseTo(4_004)
    expect(r.lab.cash).toBeCloseTo(5_996)
    expect(equity(r.lab)).toBeCloseTo(10_000)
    expect(marketBuy(r.lab, 6_000, costs).ok).toBe(false)
    const c = cancelOrder(r.lab, r.lab.orders[0].id)
    expect(c.lab.cash).toBeCloseTo(10_000)
    expect(c.lab.reserved).toBe(0)
  })
  it('never goes negative over a full random session', () => {
    let lab = createLab(10_000, 'volatile')
    for (let i = 0; i < 80; i++) {
      if (i % 7 === 0) lab = marketBuy(lab, lab.cash * 0.5, costs).lab
      if (i % 7 === 2 && lab.units > 0) lab = setProtection(lab, markPrice(lab) * 0.97, markPrice(lab) * 1.04).lab
      if (i % 11 === 0) lab = placeLimit(lab, 'buy', lab.cash * 0.3, markPrice(lab) * 0.98, costs).lab
      lab = advance(lab, costs).lab
      expect(lab.cash).toBeGreaterThanOrEqual(0)
      expect(lab.reserved).toBeGreaterThanOrEqual(-1e-9)
      expect(lab.units).toBeGreaterThanOrEqual(0)
    }
  })
  it('stop loss gaps fill at the open, below the planned stop', () => {
    let lab = createLab(10_000, 'crash')
    while (lab.tick < SCENARIOS.crash.startTick + 31) lab = advance(lab, costs).lab
    lab = marketBuy(lab, 5_000, costs).lab
    lab = setProtection(lab, markPrice(lab) * 0.99, 0).lab
    const stop = lab.stop
    for (let i = 0; i < 5 && lab.units > 0; i++) lab = advance(lab, costs).lab
    const exit = lab.ledger.find((t) => t.reason === 'Stop Loss')
    expect(exit).toBeDefined()
    expect(exit!.refPrice).toBeLessThanOrEqual(stop)
  })
  it('blocks scenario change while exposed', () => {
    const lab = marketBuy(createLab(10_000), 1_000, costs).lab
    expect(changeScenario(lab, 'up').ok).toBe(false)
  })
})

describe('backtest', () => {
  it('buy & hold accounts for fees and completes', () => {
    const r = runBacktest({ scenario: 'up', capital: 10_000, exposurePct: 50, feePct: 0.1, slippagePct: 0.05, rule: { kind: 'buyHold' } })
    expect(r.trades).toBe(1)
    expect(r.feesPaid).toBeGreaterThan(0)
    expect(r.maxDrawdown).toBeGreaterThanOrEqual(0)
  })
})

describe('risk', () => {
  it('position size respects the risk budget', () => {
    const r = positionSize({ capital: 10_000, riskPct: 1, stopPct: 5, targetPct: 10, feePct: 0.1, slippagePct: 0.05 })
    expect(r.expectedLoss).toBeLessThanOrEqual(100 + 1e-9)
  })
  it('break-even and recovery formulas', () => {
    expect(breakEvenWinRate(2)).toBeCloseTo(33.333, 2)
    expect(recoveryNeeded(50)).toBeCloseTo(100)
  })
})

describe('v1 migration', () => {
  it('migrates progress, lab and journal and cancels unreserved pending orders', () => {
    const v1 = {
      done: [0, 1],
      attempts: [{ level: 0, score: 3, total: 3, date: '2025-01-01' }],
      lab: { initial: 10000, cash: 6000, units: 40, cost: 4004, realized: 0, fees: 4, peak: 10000, dd: 0, scenario: 'up', tick: 9, stop: 90, target: 0, orders: [{ id: 1, side: 'buy', amount: 100, limit: 50, status: 'pending' }], ledger: [{ side: 'buy', reason: 'Market', p: 100, amount: 4000, fee: 4, pnl: null, tick: 9 }] },
      journal: [{ id: 1, date: '2025-01-01', obs: 'obs', reflection: 'ref', risk: 1, discipline: 'Wi' }],
      notes: [],
      settings: { name: 'Ken', fee: 0.1, slippage: 0.05 },
    }
    const m = migrateV1(v1)!
    expect(m.state.lab.tick).toBe(WARMUP + 9)
    expect(markPrice(m.state.lab)).toBe(100)
    expect(m.state.progress.done).toEqual([0, 1])
    expect(m.report.cancelledOrders).toBe(1)
    expect(m.state.lab.reserved).toBe(0)
    expect(m.state.journal[0].lessons).toBe('ref')
    expect(m.state.profile.name).toBe('Ken')
  })
  it('rejects garbage', () => {
    expect(migrateV1({ foo: 1 })).toBeNull()
  })
})

describe('content', () => {
  it('keeps 8 levels with 3 questions each and unique question ids', () => {
    expect(COURSES).toHaveLength(8)
    COURSES.forEach((c) => expect(c.questions).toHaveLength(3))
    expect(new Set(QUESTION_BANK.map((q) => q.id)).size).toBe(QUESTION_BANK.length)
    QUESTION_BANK.forEach((q) => expect(q.answer).toBeLessThan(q.options.length))
  })
  it('glossary terms are unique', () => {
    expect(new Set(GLOSSARY.map((t) => t.en.toLowerCase())).size).toBe(GLOSSARY.length)
  })
  it('80% threshold', () => {
    expect(passed(2, 3, 80)).toBe(false)
    expect(passed(3, 3, 80)).toBe(true)
    expect(passed(7, 8, 80)).toBe(true)
  })
})
