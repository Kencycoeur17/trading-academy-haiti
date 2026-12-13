import { SCENARIOS, type Candle, type ScenarioId } from './scenarios'

export type TradeReason = 'Market' | 'Limit' | 'Stop Loss' | 'Take Profit'

export type Trade = {
  id: string
  side: 'buy' | 'sell'
  reason: TradeReason
  /** Reference (mid) price of the candle used. */
  refPrice: number
  /** Executed price after spread and slippage. */
  price: number
  /** Notional in HTG (excluding fee). */
  amount: number
  units: number
  fee: number
  pnl: number | null
  tick: number
  scenario: ScenarioId
}

export type PendingOrder = {
  id: string
  side: 'buy' | 'sell'
  /** HTG notional for buys; ignored for sells (sells close the whole position). */
  amount: number
  limit: number
  /** HTG locked for a buy limit (notional + fee). */
  reserved: number
  status: 'pending' | 'filled' | 'cancelled' | 'rejected'
  createdTick: number
}

export type Annotation = { id: string; price: number; label: string }

export type LabState = {
  initial: number
  cash: number
  reserved: number
  units: number
  /** Total HTG paid for the open position, fees included. */
  cost: number
  realized: number
  fees: number
  peak: number
  dd: number
  scenario: ScenarioId
  tick: number
  stop: number
  target: number
  orders: PendingOrder[]
  ledger: Trade[]
  equityCurve: { tick: number; equity: number; scenario: ScenarioId }[]
  annotations: Annotation[]
}

export type Costs = { feePct: number; slippagePct: number }

export type Result = { ok: true; lab: LabState; message?: string } | { ok: false; lab: LabState; error: string }

export const MIN_CAPITAL = 100
export const MAX_CAPITAL = 10_000_000
const EPS = 1e-7

let counter = 0
const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`

export function createLab(initial = 10_000, scenario: ScenarioId = 'mix'): LabState {
  return {
    initial,
    cash: initial,
    reserved: 0,
    units: 0,
    cost: 0,
    realized: 0,
    fees: 0,
    peak: initial,
    dd: 0,
    scenario,
    tick: SCENARIOS[scenario].startTick,
    stop: 0,
    target: 0,
    orders: [],
    ledger: [],
    equityCurve: [{ tick: SCENARIOS[scenario].startTick, equity: initial, scenario }],
    annotations: [],
  }
}

export function candles(lab: LabState): Candle[] {
  return SCENARIOS[lab.scenario].candles
}

export function currentCandle(lab: LabState): Candle {
  return candles(lab)[lab.tick]
}

export function markPrice(lab: LabState) {
  return currentCandle(lab).close
}

export function lastTick(lab: LabState) {
  return candles(lab).length - 1
}

export function equity(lab: LabState) {
  return lab.cash + lab.reserved + lab.units * markPrice(lab)
}

export function unrealized(lab: LabState) {
  return lab.units * markPrice(lab) - lab.cost
}

export function hasPending(lab: LabState) {
  return lab.orders.some((o) => o.status === 'pending')
}

function factors(lab: LabState, costs: Costs) {
  const s = SCENARIOS[lab.scenario]
  const half = s.spreadPct / 200
  const slip = (costs.slippagePct * s.slippageMult) / 100
  return { ask: (1 + half) * (1 + slip), bid: (1 - half) * (1 - slip), fee: costs.feePct / 100 }
}

export function quote(lab: LabState, costs: Costs, ref = markPrice(lab)) {
  const f = factors(lab, costs)
  return { ask: ref * f.ask, bid: ref * f.bid, fee: f.fee }
}

function validCosts(c: Costs) {
  return Number.isFinite(c.feePct) && Number.isFinite(c.slippagePct) && c.feePct >= 0 && c.feePct <= 5 && c.slippagePct >= 0 && c.slippagePct <= 5
}

function clone(lab: LabState): LabState {
  return { ...lab, orders: lab.orders.map((o) => ({ ...o })), ledger: [...lab.ledger], equityCurve: [...lab.equityCurve], annotations: [...lab.annotations] }
}

function updateRisk(lab: LabState) {
  const e = equity(lab)
  lab.peak = Math.max(lab.peak, e)
  lab.dd = Math.max(lab.dd, lab.peak > 0 ? ((lab.peak - e) / lab.peak) * 100 : 0)
}

function fillBuy(lab: LabState, amount: number, execPrice: number, ref: number, fee: number, reason: TradeReason, fromReserve: number) {
  const units = amount / execPrice
  if (fromReserve > 0) {
    lab.reserved -= fromReserve
    lab.cash += fromReserve - (amount + fee)
  } else {
    lab.cash -= amount + fee
  }
  lab.cash = Math.max(0, lab.cash)
  lab.reserved = Math.max(0, lab.reserved)
  lab.units += units
  lab.cost += amount + fee
  lab.fees += fee
  lab.ledger.push({ id: uid(), side: 'buy', reason, refPrice: ref, price: execPrice, amount, units, fee, pnl: null, tick: lab.tick, scenario: lab.scenario })
}

function fillSell(lab: LabState, execPrice: number, ref: number, feeRate: number, reason: TradeReason) {
  const units = lab.units
  const gross = units * execPrice
  const fee = gross * feeRate
  const pnl = gross - fee - lab.cost
  lab.cash += gross - fee
  lab.realized += pnl
  lab.fees += fee
  lab.units = 0
  lab.cost = 0
  lab.stop = 0
  lab.target = 0
  for (const o of lab.orders) if (o.status === 'pending' && o.side === 'sell') o.status = 'cancelled'
  lab.ledger.push({ id: uid(), side: 'sell', reason, refPrice: ref, price: execPrice, amount: gross, units, fee, pnl, tick: lab.tick, scenario: lab.scenario })
}

export function marketBuy(input: LabState, amount: number, costs: Costs): Result {
  if (!validCosts(costs)) return { ok: false, lab: input, error: 'Paramèt frè pa valab.' }
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, lab: input, error: 'Montan pa valab.' }
  const { ask, fee } = quote(input, costs)
  if (amount * (1 + fee) > input.cash + EPS) return { ok: false, lab: input, error: 'Balans disponib ensifizan (frè enkli).' }
  const lab = clone(input)
  fillBuy(lab, amount, ask, markPrice(lab), amount * fee, 'Market', 0)
  updateRisk(lab)
  return { ok: true, lab }
}

export function marketSellAll(input: LabState, costs: Costs): Result {
  if (!validCosts(costs)) return { ok: false, lab: input, error: 'Paramèt frè pa valab.' }
  if (input.units <= 0) return { ok: false, lab: input, error: 'Ou pa gen pozisyon pou vann.' }
  const lab = clone(input)
  const { bid, fee } = quote(lab, costs)
  fillSell(lab, bid, markPrice(lab), fee, 'Market')
  updateRisk(lab)
  return { ok: true, lab }
}

export function placeLimit(input: LabState, side: 'buy' | 'sell', amount: number, limit: number, costs: Costs): Result {
  if (!validCosts(costs)) return { ok: false, lab: input, error: 'Paramèt frè pa valab.' }
  if (!Number.isFinite(limit) || limit <= 0) return { ok: false, lab: input, error: 'Pri limit pa valab.' }
  const { ask, bid, fee } = quote(input, costs)
  if (side === 'buy') {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, lab: input, error: 'Montan pa valab.' }
    const reserve = amount * (1 + fee)
    if (reserve > input.cash + EPS) return { ok: false, lab: input, error: 'Balans disponib ensifizan pou rezève lòd la.' }
    if (ask <= limit) {
      const lab = clone(input)
      fillBuy(lab, amount, ask, markPrice(lab), amount * fee, 'Limit', 0)
      updateRisk(lab)
      return { ok: true, lab, message: 'Lòd limit la egzekite touswit nan pri disponib la.' }
    }
    const lab = clone(input)
    lab.cash -= reserve
    lab.reserved += reserve
    lab.orders.push({ id: uid(), side, amount, limit, reserved: reserve, status: 'pending', createdTick: lab.tick })
    return { ok: true, lab, message: 'Lòd limit an atant. Lajan an rezève.' }
  }
  if (input.units <= 0) return { ok: false, lab: input, error: 'Ou pa gen pozisyon pou vann.' }
  if (input.orders.some((o) => o.status === 'pending' && o.side === 'sell')) return { ok: false, lab: input, error: 'Gen deja yon lòd vant an atant.' }
  if (bid >= limit) {
    const lab = clone(input)
    fillSell(lab, bid, markPrice(lab), fee, 'Limit')
    updateRisk(lab)
    return { ok: true, lab, message: 'Lòd limit la egzekite touswit nan pri disponib la.' }
  }
  const lab = clone(input)
  lab.orders.push({ id: uid(), side, amount: 0, limit, reserved: 0, status: 'pending', createdTick: lab.tick })
  return { ok: true, lab, message: 'Lòd vant limit an atant.' }
}

export function cancelOrder(input: LabState, id: string): Result {
  const o = input.orders.find((x) => x.id === id)
  if (!o || o.status !== 'pending') return { ok: false, lab: input, error: 'Lòd sa a pa an atant.' }
  const lab = clone(input)
  const order = lab.orders.find((x) => x.id === id)!
  order.status = 'cancelled'
  lab.reserved -= order.reserved
  lab.cash += order.reserved
  lab.reserved = Math.max(0, lab.reserved)
  return { ok: true, lab }
}

export function setProtection(input: LabState, stop: number, target: number): Result {
  if (input.units <= 0) return { ok: false, lab: input, error: 'Pa gen pozisyon pou pwoteje.' }
  const p = markPrice(input)
  if (!Number.isFinite(stop) || !Number.isFinite(target) || stop < 0 || target < 0) return { ok: false, lab: input, error: 'Valè pa valab.' }
  if (stop > 0 && stop >= p) return { ok: false, lab: input, error: 'Stop Loss dwe anba pri aktyèl la.' }
  if (target > 0 && target <= p) return { ok: false, lab: input, error: 'Take Profit dwe anwo pri aktyèl la.' }
  return { ok: true, lab: { ...clone(input), stop, target } }
}

/**
 * Reveals the next candle and processes triggers against it only.
 * Stop Loss is evaluated before Take Profit when both touch in one candle (conservative assumption).
 * A gap through the stop fills at the open, which can be worse than planned.
 */
export function advance(input: LabState, costs: Costs): Result {
  if (input.tick >= lastTick(input)) return { ok: false, lab: input, error: 'Seri a fini. Rekòmanse oswa chwazi yon lòt senaryo.' }
  const lab = clone(input)
  lab.tick += 1
  const c = currentCandle(lab)
  const f = factors(lab, costs)
  const events: string[] = []

  if (lab.units > 0 && lab.stop > 0 && c.low <= lab.stop) {
    const ref = Math.min(c.open, lab.stop)
    fillSell(lab, ref * f.bid, ref, f.fee, 'Stop Loss')
    events.push(ref < input.stop ? 'Stop Loss egzekite ak gap (pi ba pase plan an).' : 'Stop Loss egzekite.')
  } else if (lab.units > 0 && lab.target > 0 && c.high * f.bid >= lab.target) {
    const exec = Math.max(c.open * f.bid, lab.target)
    fillSell(lab, exec, exec / f.bid, f.fee, 'Take Profit')
    events.push('Take Profit egzekite.')
  }

  for (const o of lab.orders) {
    if (o.status !== 'pending') continue
    if (o.side === 'buy' && c.low * f.ask <= o.limit) {
      const exec = Math.min(c.open * f.ask, o.limit)
      const fee = o.amount * f.fee
      fillBuy(lab, o.amount, exec, exec / f.ask, fee, 'Limit', o.reserved)
      o.status = 'filled'
      events.push('Lòd acha limit egzekite.')
    } else if (o.side === 'sell' && c.high * f.bid >= o.limit) {
      if (lab.units <= 0) {
        o.status = 'rejected'
        continue
      }
      const exec = Math.max(c.open * f.bid, o.limit)
      fillSell(lab, exec, exec / f.bid, f.fee, 'Limit')
      o.status = 'filled'
      events.push('Lòd vant limit egzekite.')
    }
  }

  updateRisk(lab)
  lab.equityCurve.push({ tick: lab.tick, equity: equity(lab), scenario: lab.scenario })
  if (lab.equityCurve.length > 2000) lab.equityCurve = lab.equityCurve.slice(-2000)
  return { ok: true, lab, message: events.join(' ') || undefined }
}

export function changeScenario(input: LabState, scenario: ScenarioId): Result {
  if (input.units > 0 || hasPending(input)) return { ok: false, lab: input, error: 'Fèmen pozisyon an epi anile lòd yo anvan.' }
  const lab = clone(input)
  lab.scenario = scenario
  lab.tick = SCENARIOS[scenario].startTick
  lab.equityCurve.push({ tick: lab.tick, equity: equity(lab), scenario })
  return { ok: true, lab }
}

export function rewind(input: LabState): Result {
  return changeScenario(input, input.scenario)
}

export function validateCapital(v: number) {
  return Number.isFinite(v) && v >= MIN_CAPITAL && v <= MAX_CAPITAL
}

export function performance(lab: LabState) {
  const sells = lab.ledger.filter((t) => t.side === 'sell' && t.pnl !== null)
  const wins = sells.filter((t) => (t.pnl as number) > 0)
  const grossWin = wins.reduce((n, t) => n + (t.pnl as number), 0)
  const grossLoss = sells.filter((t) => (t.pnl as number) <= 0).reduce((n, t) => n - (t.pnl as number), 0)
  return {
    closedTrades: sells.length,
    winRate: sells.length ? (wins.length / sells.length) * 100 : 0,
    profitFactor: grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : 0,
    protectedExits: sells.filter((t) => t.reason === 'Stop Loss' || t.reason === 'Take Profit').length,
  }
}
