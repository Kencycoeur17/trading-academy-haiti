/** Educational spot-only risk formulas. All percentages are given in percent (1 = 1%). */

export type PositionInput = { capital: number; riskPct: number; stopPct: number; targetPct: number; feePct: number; slippagePct: number }

export function validatePosition(i: PositionInput) {
  const v = [i.capital, i.riskPct, i.stopPct, i.targetPct, i.feePct, i.slippagePct]
  return (
    v.every(Number.isFinite) &&
    i.capital > 0 &&
    i.riskPct > 0 &&
    i.riskPct <= 100 &&
    i.stopPct > 0 &&
    i.stopPct < 100 &&
    i.targetPct >= 0 &&
    i.feePct >= 0 &&
    i.feePct < 100 &&
    i.slippagePct >= 0 &&
    i.slippagePct < 100
  )
}

/** Same model as v1: loss/gain fractions per HTG of notional including entry+exit fee and slippage. */
export function positionSize(i: PositionInput) {
  const f = i.feePct / 100
  const s = i.slippagePct / 100
  const budget = (i.capital * i.riskPct) / 100
  const lossPerUnit = 1 + f - ((1 - i.stopPct / 100) * (1 - s) * (1 - f)) / (1 + s)
  const gainPerUnit = ((1 + i.targetPct / 100) * (1 - s) * (1 - f)) / (1 + s) - (1 + f)
  const position = Math.min(i.capital / (1 + f), budget / lossPerUnit)
  return {
    budget,
    position,
    expectedLoss: position * lossPerUnit,
    expectedGain: position * gainPerUnit,
    rr: gainPerUnit > 0 ? gainPerUnit / lossPerUnit : null,
    lossPerUnit,
    gainPerUnit,
  }
}

/** Win rate needed to break even for a given net reward:risk ratio R. */
export function breakEvenWinRate(rr: number) {
  if (!Number.isFinite(rr) || rr <= 0) return null
  return (1 / (1 + rr)) * 100
}

/** Gain required to recover from a drawdown of `ddPct`. */
export function recoveryNeeded(ddPct: number) {
  if (!Number.isFinite(ddPct) || ddPct < 0 || ddPct >= 100) return null
  return (ddPct / (100 - ddPct)) * 100
}

export function drawdown(peak: number, current: number) {
  if (!Number.isFinite(peak) || !Number.isFinite(current) || peak <= 0 || current < 0) return null
  return Math.max(0, ((peak - current) / peak) * 100)
}

/** Capital remaining after `n` consecutive losses risking `riskPct` of current capital each time. */
export function lossStreak(capital: number, riskPct: number, n: number) {
  const out: { trade: number; capital: number }[] = [{ trade: 0, capital }]
  let c = capital
  for (let k = 1; k <= n; k++) {
    c *= 1 - riskPct / 100
    out.push({ trade: k, capital: c })
  }
  return out
}

export function spreadCost(notional: number, spreadPct: number) {
  return (notional * spreadPct) / 100 / 2
}

export function slippageCost(notional: number, slippagePct: number) {
  return (notional * slippagePct) / 100
}

export function feeCost(notional: number, feePct: number, sides = 2) {
  return ((notional * feePct) / 100) * sides
}

export function compound(principal: number, ratePct: number, years: number, perYear = 12, contribution = 0) {
  const r = ratePct / 100 / perYear
  const rows: { year: number; balance: number; contributed: number }[] = []
  let balance = principal
  let contributed = principal
  for (let y = 1; y <= years; y++) {
    for (let p = 0; p < perYear; p++) {
      balance = balance * (1 + r) + contribution
      contributed += contribution
    }
    rows.push({ year: y, balance, contributed })
  }
  return rows
}

/** Purchasing power of `amount` after `years` of `inflationPct` yearly inflation. */
export function purchasingPower(amount: number, inflationPct: number, years: number) {
  return amount / Math.pow(1 + inflationPct / 100, years)
}
