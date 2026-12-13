export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number }

export type ScenarioId = 'up' | 'down' | 'mix' | 'volatile' | 'fakeBreakout' | 'crash' | 'lowLiquidity' | 'highSlippage'

export type Scenario = {
  id: ScenarioId
  label: string
  description: string
  /** Full bid/ask spread, in percent of the reference price. */
  spreadPct: number
  /** Multiplier applied to the user's slippage setting. */
  slippageMult: number
  candles: Candle[]
  /** First tick a new session starts on; everything before is history used for indicators. */
  startTick: number
}

/** Number of history candles before each exercise so EMA 200 / RSI / MACD are defined from the first visible step. */
export const WARMUP = 200
const BASE_TIME = 1704067200 // 2024-01-01T00:00Z — fictitious timeline
const STEP = 3600

/** Original v1 closes. Kept verbatim so existing student sessions migrate with identical prices. */
export const CLASSIC_SERIES: Record<'up' | 'down' | 'mix', number[]> = {
  up: [80, 83, 81, 88, 90, 86, 93, 95, 91, 100, 105, 98, 108, 112, 106, 117, 120, 114, 123, 119, 127, 132, 125, 136],
  down: [130, 126, 129, 120, 118, 123, 114, 109, 113, 104, 99, 105, 95, 90, 94, 86, 80, 85, 77, 72, 78, 68, 64, 70],
  mix: [94, 98, 95, 101, 104, 100, 107, 105, 110, 103, 99, 106, 112, 108, 100, 96, 104, 109, 102, 98, 105, 111, 104, 97],
}

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-12)
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** Brownian bridge in log space through fixed anchor points: deterministic, hits every anchor exactly. */
function bridgePath(anchors: [number, number][], vol: number, rand: () => number) {
  const out: number[] = []
  for (let s = 0; s < anchors.length - 1; s++) {
    const [i0, p0] = anchors[s]
    const [i1, p1] = anchors[s + 1]
    const n = i1 - i0
    const walk = [0]
    for (let k = 1; k <= n; k++) walk.push(walk[k - 1] + gaussian(rand) * vol)
    const l0 = Math.log(p0)
    const l1 = Math.log(p1)
    for (let k = s === 0 ? 0 : 1; k <= n; k++) {
      const f = k / n
      out.push(Math.exp(l0 + (l1 - l0) * f + walk[k] - f * walk[n]))
    }
  }
  return out
}

function round(n: number) {
  return Math.round(n * 100) / 100
}

function toCandles(closes: number[], rand: () => number, opts: { wick: number; gap: number; volume: number }): Candle[] {
  return closes.map((close, i) => {
    const prev = i === 0 ? close * (1 - 0.01) : closes[i - 1]
    const open = i === 0 ? prev : prev * (1 + gaussian(rand) * opts.gap)
    const high = Math.max(open, close) * (1 + rand() * opts.wick)
    const low = Math.min(open, close) * (1 - rand() * opts.wick)
    const move = Math.abs(close - open) / open
    const volume = Math.round(opts.volume * (0.6 + rand()) * (1 + move * 25))
    return { time: BASE_TIME + i * STEP, open: round(open), high: round(high), low: round(low), close: round(close), volume }
  })
}

function classic(id: 'up' | 'down' | 'mix', seed: number) {
  const rand = mulberry32(seed)
  const closes = CLASSIC_SERIES[id]
  const first = closes[0]
  const warm = bridgePath(
    [
      [0, first * 0.92],
      [WARMUP / 2, first * 1.04],
      [WARMUP, first],
    ],
    0.008,
    rand,
  ).slice(0, WARMUP)
  const candles = toCandles([...warm, ...closes], rand, { wick: 0.018, gap: 0.002, volume: 1200 })
  // Restore exact legacy closes (rounding must not alter migrated sessions).
  closes.forEach((c, i) => {
    const k = WARMUP + i
    candles[k].close = c
    candles[k].high = Math.max(candles[k].high, c, candles[k].open)
    candles[k].low = Math.min(candles[k].low, c, candles[k].open)
  })
  return candles
}

function generated(anchors: [number, number][], vol: number, seed: number, opts: { wick: number; gap: number; volume: number }) {
  const rand = mulberry32(seed)
  const shifted: [number, number][] = [
    [0, anchors[0][1] * 0.94],
    [WARMUP / 2, anchors[0][1] * 1.03],
    ...anchors.map(([i, p]) => [i + WARMUP, p] as [number, number]),
  ]
  return toCandles(bridgePath(shifted, vol, rand), rand, opts)
}

const DEFS: Omit<Scenario, 'candles' | 'startTick'>[] = [
  { id: 'mix', label: 'Lateral / varyab', description: 'Pri a monte desann san direksyon klè.', spreadPct: 0.1, slippageMult: 1 },
  { id: 'up', label: 'Mache k ap monte', description: 'Tandans jeneral monte, ak koreksyon.', spreadPct: 0.1, slippageMult: 1 },
  { id: 'down', label: 'Mache k ap desann', description: 'Tandans jeneral desann, ak rebon.', spreadPct: 0.1, slippageMult: 1 },
  { id: 'volatile', label: 'Gwo volatilite', description: 'Gwo mouvman nan de direksyon; stop yo ka touche souvan.', spreadPct: 0.25, slippageMult: 2 },
  { id: 'fakeBreakout', label: 'Fo breakout', description: 'Pri a sòti anwo yon zòn, epi li tounen desann anba li.', spreadPct: 0.1, slippageMult: 1 },
  { id: 'crash', label: 'Chit brital', description: 'Yon bès rapid ak gap: stop loss ka egzekite pi ba pase pri planifye.', spreadPct: 0.3, slippageMult: 3 },
  { id: 'lowLiquidity', label: 'Likidite fèb', description: 'Ti volim, gwo spread: chak tranzaksyon koute plis.', spreadPct: 1.5, slippageMult: 2 },
  { id: 'highSlippage', label: 'Slippage enpòtan', description: 'Pri egzekisyon an souvan diferan de pri ou wè a.', spreadPct: 0.2, slippageMult: 8 },
]

function build(): Record<ScenarioId, Scenario> {
  const candles: Record<ScenarioId, Candle[]> = {
    up: classic('up', 11),
    down: classic('down', 12),
    mix: classic('mix', 13),
    volatile: generated([[0, 100], [20, 118], [35, 92], [50, 112], [65, 88], [80, 104]], 0.028, 21, { wick: 0.03, gap: 0.006, volume: 2200 }),
    fakeBreakout: generated([[0, 100], [40, 101], [46, 109], [52, 99], [60, 94], [80, 97]], 0.007, 22, { wick: 0.012, gap: 0.002, volume: 1400 }),
    crash: generated([[0, 100], [30, 106], [33, 78], [45, 72], [80, 80]], 0.01, 23, { wick: 0.02, gap: 0.015, volume: 1800 }),
    lowLiquidity: generated([[0, 100], [40, 96], [80, 103]], 0.014, 24, { wick: 0.035, gap: 0.01, volume: 120 }),
    highSlippage: generated([[0, 100], [40, 110], [80, 100]], 0.018, 25, { wick: 0.025, gap: 0.004, volume: 900 }),
  }
  const out = {} as Record<ScenarioId, Scenario>
  for (const d of DEFS) {
    const isClassic = d.id === 'up' || d.id === 'down' || d.id === 'mix'
    out[d.id] = { ...d, candles: candles[d.id], startTick: isClassic ? WARMUP + 7 : WARMUP }
  }
  return out
}

export const SCENARIOS = build()
export const SCENARIO_LIST = DEFS.map((d) => SCENARIOS[d.id])

export function isScenarioId(v: unknown): v is ScenarioId {
  return typeof v === 'string' && v in SCENARIOS
}

/** Aggregates base candles into a higher simulated timeframe, using only candles up to `tick` (no look-ahead). */
export function aggregate(candles: Candle[], tick: number, factor: number): Candle[] {
  const visible = candles.slice(0, tick + 1)
  if (factor <= 1) return visible
  const out: Candle[] = []
  for (let i = 0; i < visible.length; i += factor) {
    const group = visible.slice(i, i + factor)
    out.push({
      time: group[0].time,
      open: group[0].open,
      high: Math.max(...group.map((c) => c.high)),
      low: Math.min(...group.map((c) => c.low)),
      close: group[group.length - 1].close,
      volume: group.reduce((n, c) => n + c.volume, 0),
    })
  }
  return out
}
