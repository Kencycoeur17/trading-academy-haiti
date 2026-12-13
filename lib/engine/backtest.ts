import { ema } from './indicators'
import { SCENARIOS, type ScenarioId } from './scenarios'

export type BacktestRule = { kind: 'buyHold' } | { kind: 'emaCross'; fast: number; slow: number }

export type BacktestConfig = {
  scenario: ScenarioId
  capital: number
  exposurePct: number
  feePct: number
  slippagePct: number
  rule: BacktestRule
}

export type BacktestReport = {
  scenario: ScenarioId
  finalEquity: number
  pnl: number
  returnPct: number
  maxDrawdown: number
  trades: number
  winRate: number
  profitFactor: number
  feesPaid: number
  curve: { i: number; equity: number }[]
}

export function validateConfig(c: BacktestConfig): string | null {
  if (!Number.isFinite(c.capital) || c.capital < 100 || c.capital > 10_000_000) return 'Kapital dwe ant 100 ak 10 000 000 G.'
  if (!Number.isFinite(c.exposurePct) || c.exposurePct <= 0 || c.exposurePct > 99) return 'Ekspozisyon dwe ant 1% ak 99%.'
  if (!Number.isFinite(c.feePct) || c.feePct < 0 || c.feePct > 5) return 'Frè dwe ant 0% ak 5%.'
  if (!Number.isFinite(c.slippagePct) || c.slippagePct < 0 || c.slippagePct > 5) return 'Slippage dwe ant 0% ak 5%.'
  if (c.rule.kind === 'emaCross') {
    const { fast, slow } = c.rule
    if (!Number.isInteger(fast) || !Number.isInteger(slow) || fast < 2 || slow > 200 || fast >= slow) return 'EMA rapid dwe pi piti pase EMA lan.'
  }
  return null
}

/**
 * Bar-by-bar simulation over the exercise window. A decision made on bar i's close executes at bar i+1's open,
 * so no future candle is used for a decision (no look-ahead bias).
 */
export function runBacktest(c: BacktestConfig): BacktestReport {
  const s = SCENARIOS[c.scenario]
  const all = s.candles
  const closes = all.map((k) => k.close)
  const start = s.startTick
  const fee = c.feePct / 100
  const half = s.spreadPct / 200
  const slip = (c.slippagePct * s.slippageMult) / 100
  const ask = (p: number) => p * (1 + half) * (1 + slip)
  const bid = (p: number) => p * (1 - half) * (1 - slip)
  const fast = c.rule.kind === 'emaCross' ? ema(closes, c.rule.fast) : []
  const slow = c.rule.kind === 'emaCross' ? ema(closes, c.rule.slow) : []

  let cash = c.capital
  let units = 0
  let cost = 0
  let fees = 0
  let peak = c.capital
  let dd = 0
  const results: number[] = []
  const curve: { i: number; equity: number }[] = []
  let pending: 'buy' | 'sell' | null = c.rule.kind === 'buyHold' ? 'buy' : null

  const buy = (price: number) => {
    const amount = (cash * c.exposurePct) / 100 / (1 + fee)
    if (amount <= 0) return
    const f = amount * fee
    units = amount / ask(price)
    cash -= amount + f
    cost = amount + f
    fees += f
  }
  const sell = (price: number) => {
    const gross = units * bid(price)
    const f = gross * fee
    cash += gross - f
    fees += f
    results.push(gross - f - cost)
    units = 0
    cost = 0
  }

  for (let i = start; i < all.length; i++) {
    const bar = all[i]
    if (pending === 'buy' && units === 0) buy(bar.open)
    else if (pending === 'sell' && units > 0) sell(bar.open)
    pending = null

    if (c.rule.kind === 'emaCross') {
      const f0 = fast[i - 1]
      const s0 = slow[i - 1]
      const f1 = fast[i]
      const s1 = slow[i]
      if (f0 !== null && s0 !== null && f1 !== null && s1 !== null) {
        if (f0 <= s0 && f1 > s1 && units === 0) pending = 'buy'
        if (f0 >= s0 && f1 < s1 && units > 0) pending = 'sell'
      }
    }

    const eq = cash + units * bar.close
    peak = Math.max(peak, eq)
    dd = Math.max(dd, ((peak - eq) / peak) * 100)
    curve.push({ i: i - start, equity: eq })
  }
  if (units > 0) sell(all[all.length - 1].close)
  const finalEquity = cash
  dd = Math.max(dd, ((peak - finalEquity) / peak) * 100)
  const wins = results.filter((r) => r > 0)
  const grossWin = wins.reduce((n, r) => n + r, 0)
  const grossLoss = results.filter((r) => r <= 0).reduce((n, r) => n - r, 0)
  curve.push({ i: curve.length, equity: finalEquity })

  return {
    scenario: c.scenario,
    finalEquity,
    pnl: finalEquity - c.capital,
    returnPct: ((finalEquity - c.capital) / c.capital) * 100,
    maxDrawdown: dd,
    trades: results.length,
    winRate: results.length ? (wins.length / results.length) * 100 : 0,
    profitFactor: grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : 0,
    feesPaid: fees,
    curve,
  }
}
