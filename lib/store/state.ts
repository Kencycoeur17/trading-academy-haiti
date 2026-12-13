import { z } from 'zod'
import { createLab, type LabState, type Trade } from '@/lib/engine/lab'
import { isScenarioId, WARMUP, SCENARIOS } from '@/lib/engine/scenarios'

export const LEGACY_KEY = 'ta-haiti-v1'
export const STATE_VERSION = 2

export type Language = 'ht' | 'fr' | 'en'
export type KnowledgeLevel = 'beginner' | 'some' | 'intermediate'

export type Attempt = {
  id: string
  kind: 'level' | 'final' | 'practice' | 'mistakes' | 'placement' | 'security'
  level?: number
  score: number
  total: number
  wrong: string[]
  date: string
}

export type ActivityKind = 'lesson' | 'quiz' | 'trade' | 'journal' | 'backtest' | 'tool'
export type Activity = { kind: ActivityKind; label: string; date: string; minutes?: number }

export type JournalEntry = {
  id: string
  date: string
  asset: string
  timeframe: string
  context: string
  side: 'buy' | 'sell' | 'none'
  entry: number | null
  exit: number | null
  risk: number | null
  result: number | null
  emotions: string[]
  discipline: 'Wi' | 'An pati' | 'Non'
  reasoning: string
  mistakes: string
  lessons: string
}

export type Note = { id: string; level: number; text: string }

export type MarketCoin = { id: string; symbol: string; name: string; price: number; change24h: number | null; volume: number | null; marketCap: number | null }
export type MarketCache = { at: string; source: string; coins: MarketCoin[] }

export type BudgetLine = { id: string; label: string; amount: number; kind: 'income' | 'need' | 'want' | 'saving' | 'debt' }

export type AppState = {
  version: number
  profile: { name: string; language: Language; knowledge: KnowledgeLevel | null; goals: string[]; onboarded: boolean; isMinor: boolean | null; recommendedLevel: number }
  settings: { feePct: number; slippagePct: number; passThresholdPct: number; capital: number; usdRate: number | null }
  progress: { done: number[]; attempts: Attempt[]; bookmarks: number[]; lastLesson: number | null; studyMinutes: number; activity: Activity[] }
  lab: LabState
  journal: JournalEntry[]
  notes: Note[]
  market: MarketCache | null
  watchlist: string[]
  favorites: string[]
  budget: BudgetLine[]
  shortcuts: string[]
  migratedFromV1: string | null
}

export const DEFAULT_SHORTCUTS = ['/app/academy', '/app/lab', '/app/risk', '/app/journal']

export function defaultState(): AppState {
  return {
    version: STATE_VERSION,
    profile: { name: 'Elèv', language: 'ht', knowledge: null, goals: [], onboarded: false, isMinor: null, recommendedLevel: 0 },
    settings: { feePct: 0.1, slippagePct: 0.05, passThresholdPct: 80, capital: 10_000, usdRate: null },
    progress: { done: [], attempts: [], bookmarks: [], lastLesson: null, studyMinutes: 0, activity: [] },
    lab: createLab(10_000),
    journal: [],
    notes: [],
    market: null,
    watchlist: ['bitcoin', 'ethereum', 'tether', 'usd-coin'],
    favorites: [],
    budget: [],
    shortcuts: DEFAULT_SHORTCUTS,
    migratedFromV1: null,
  }
}

const num = z.number().finite()
const levelIdx = z.number().int().min(0).max(7)

/** Loose schema for the persisted v2 blob: rejects corrupt data rather than crashing the UI. */
const persistedSchema = z.object({
  version: z.literal(STATE_VERSION),
  profile: z.object({ name: z.string().max(40), language: z.enum(['ht', 'fr', 'en']) }).passthrough(),
  settings: z.object({ feePct: num.min(0).max(5), slippagePct: num.min(0).max(5), passThresholdPct: num.min(50).max(100) }).passthrough(),
  progress: z.object({ done: z.array(levelIdx), attempts: z.array(z.any()) }).passthrough(),
  lab: z
    .object({ initial: num.positive(), cash: num.min(0), reserved: num.min(0), units: num.min(0), scenario: z.string().refine(isScenarioId), tick: z.number().int().min(0) })
    .passthrough(),
  journal: z.array(z.any()),
}).passthrough()

export function parsePersisted(raw: unknown): AppState | null {
  const r = persistedSchema.safeParse(raw)
  if (!r.success) return null
  const base = defaultState()
  const v = r.data as unknown as AppState
  const lab = { ...base.lab, ...v.lab }
  if (lab.tick > SCENARIOS[lab.scenario].candles.length - 1) lab.tick = SCENARIOS[lab.scenario].startTick
  return {
    ...base,
    ...v,
    profile: { ...base.profile, ...v.profile },
    settings: { ...base.settings, ...v.settings },
    progress: { ...base.progress, ...v.progress },
    lab,
  }
}

const legacySchema = z.object({
  done: z.array(z.number().int()),
  attempts: z.array(z.object({ level: z.union([z.number(), z.string()]), score: z.number(), total: z.number(), date: z.string() }).passthrough()).default([]),
  lab: z
    .object({
      initial: num,
      cash: num,
      units: num,
      cost: num,
      realized: num,
      fees: num,
      peak: num,
      dd: num,
      scenario: z.string(),
      tick: z.number().int(),
      stop: num.default(0),
      target: num.default(0),
      orders: z.array(z.any()).default([]),
      ledger: z.array(z.object({ side: z.enum(['buy', 'sell']), reason: z.string(), p: num, amount: num, fee: num, pnl: z.number().nullable(), tick: z.number().int() })).default([]),
    })
    .passthrough(),
  journal: z.array(z.object({ id: z.number(), date: z.string(), obs: z.string(), reflection: z.string(), risk: z.number().nullable(), discipline: z.string() }).passthrough()).default([]),
  notes: z.array(z.object({ id: z.number(), level: z.number().int(), text: z.string() })).default([]),
  settings: z.object({ name: z.string().default('Elèv'), fee: num.default(0.1), slippage: num.default(0.05) }).passthrough(),
}).passthrough()

export type MigrationReport = { ok: boolean; cancelledOrders: number; details: string }

/**
 * Converts the v1 localStorage blob. Prices are preserved because the classic series are kept verbatim
 * and only shifted by WARMUP history candles. v1 limit orders never reserved funds, so pending ones are
 * cancelled rather than silently reserving capital the student did not see reserved.
 */
export function migrateV1(raw: unknown): { state: AppState; report: MigrationReport } | null {
  const r = legacySchema.safeParse(raw)
  if (!r.success) return null
  const v = r.data
  const s = defaultState()
  const scenario = isScenarioId(v.lab.scenario) && ['up', 'down', 'mix'].includes(v.lab.scenario) ? v.lab.scenario : 'mix'
  const maxTick = 23
  const tick = WARMUP + Math.min(Math.max(v.lab.tick, 0), maxTick)
  const ledger: Trade[] = v.lab.ledger.map((t, i) => ({
    id: `v1-${i}`,
    side: t.side,
    reason: (['Market', 'Limit', 'Stop Loss', 'Take Profit'].includes(t.reason) ? t.reason : 'Market') as Trade['reason'],
    refPrice: t.p,
    price: t.p,
    amount: t.amount,
    units: t.side === 'buy' ? t.amount / t.p : 0,
    fee: t.fee,
    pnl: t.pnl,
    tick: WARMUP + t.tick,
    scenario,
  }))
  const cancelledOrders = v.lab.orders.filter((o: { status?: string }) => o?.status === 'pending').length
  const initial = Math.min(Math.max(v.lab.initial, 100), 10_000_000)
  s.lab = {
    ...createLab(initial, scenario),
    cash: Math.max(0, v.lab.cash),
    units: Math.max(0, v.lab.units),
    cost: Math.max(0, v.lab.cost),
    realized: v.lab.realized,
    fees: Math.max(0, v.lab.fees),
    peak: Math.max(v.lab.peak, initial),
    dd: Math.max(0, v.lab.dd),
    tick,
    stop: v.lab.units > 0 ? Math.max(0, v.lab.stop) : 0,
    target: v.lab.units > 0 ? Math.max(0, v.lab.target) : 0,
    ledger,
  }
  s.progress.done = [...new Set(v.done.filter((d) => d >= 0 && d <= 7))]
  s.progress.attempts = v.attempts.map((a, i) => ({
    id: `v1-${i}`,
    kind: a.level === 'final' ? 'final' : 'level',
    level: typeof a.level === 'number' ? a.level : undefined,
    score: a.score,
    total: a.total,
    wrong: [],
    date: a.date,
  }))
  s.journal = v.journal.map((j) => ({
    id: `v1-${j.id}`,
    date: j.date,
    asset: 'DEMO/HTG',
    timeframe: '1H',
    context: j.obs,
    side: 'none',
    entry: null,
    exit: null,
    risk: j.risk,
    result: null,
    emotions: [],
    discipline: (['Wi', 'An pati', 'Non'].includes(j.discipline) ? j.discipline : 'An pati') as JournalEntry['discipline'],
    reasoning: j.obs,
    mistakes: '',
    lessons: j.reflection,
  }))
  s.notes = v.notes.filter((n) => n.level >= 0 && n.level <= 7).map((n) => ({ id: `v1-${n.id}`, level: n.level, text: n.text.slice(0, 2000) }))
  s.profile.name = v.settings.name.slice(0, 40) || 'Elèv'
  s.profile.onboarded = s.progress.done.length > 0
  s.settings.feePct = Math.min(Math.max(v.settings.fee, 0), 5)
  s.settings.slippagePct = Math.min(Math.max(v.settings.slippage, 0), 5)
  s.settings.capital = initial
  s.migratedFromV1 = new Date().toISOString()
  return {
    state: s,
    report: {
      ok: true,
      cancelledOrders,
      details: `${s.progress.done.length} nivo, ${s.progress.attempts.length} evalyasyon, ${s.journal.length} nòt jounal, ${ledger.length} tranzaksyon transfere.`,
    },
  }
}
