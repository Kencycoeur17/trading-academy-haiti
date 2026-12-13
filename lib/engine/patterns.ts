export type Ohlc = { open: number; high: number; low: number; close: number }
export type SinglePattern = 'doji' | 'hammer' | 'shootingStar' | 'marubozuBull' | 'marubozuBear' | 'bullish' | 'bearish'

export const PATTERN_INFO: Record<SinglePattern | 'bullEngulfing' | 'bearEngulfing', { name: string; desc: string }> = {
  doji: { name: 'Doji', desc: 'Ouvèti ak fèmen prèske menm pri. Achtè ak vandè an ekilib: endesizyon.' },
  hammer: { name: 'Hammer (Mato)', desc: 'Ti kò anlè, mèch anba long. Vandè te pouse pri a desann, men achtè te remonte l.' },
  shootingStar: { name: 'Shooting Star', desc: 'Ti kò anba, mèch anlè long. Achtè te pouse pri a monte, men vandè te rale l desann.' },
  marubozuBull: { name: 'Marubozu monte', desc: 'Gwo kò vèt prèske san mèch. Achtè te kontwole tout peryòd la.' },
  marubozuBear: { name: 'Marubozu desann', desc: 'Gwo kò wouj prèske san mèch. Vandè te kontwole tout peryòd la.' },
  bullish: { name: 'Bougi monte', desc: 'Fèmen pi wo pase ouvèti.' },
  bearish: { name: 'Bougi desann', desc: 'Fèmen pi ba pase ouvèti.' },
  bullEngulfing: { name: 'Bullish Engulfing', desc: 'Yon bougi vèt ki kouvri tout kò bougi wouj anvan l lan.' },
  bearEngulfing: { name: 'Bearish Engulfing', desc: 'Yon bougi wouj ki kouvri tout kò bougi vèt anvan l lan.' },
}

export function isValidOhlc(c: Ohlc) {
  return [c.open, c.high, c.low, c.close].every(Number.isFinite) && c.low > 0 && c.high >= Math.max(c.open, c.close) && c.low <= Math.min(c.open, c.close)
}

export function classify(c: Ohlc): SinglePattern {
  const range = c.high - c.low
  if (range <= 0) return 'doji'
  const body = Math.abs(c.close - c.open)
  const upper = c.high - Math.max(c.open, c.close)
  const lower = Math.min(c.open, c.close) - c.low
  if (body / range < 0.1) return 'doji'
  if (body / range > 0.9) return c.close > c.open ? 'marubozuBull' : 'marubozuBear'
  if (lower >= 2 * body && upper <= body * 0.5) return 'hammer'
  if (upper >= 2 * body && lower <= body * 0.5) return 'shootingStar'
  return c.close > c.open ? 'bullish' : 'bearish'
}

export function engulfing(prev: Ohlc, cur: Ohlc): 'bullEngulfing' | 'bearEngulfing' | null {
  if (prev.close < prev.open && cur.close > cur.open && cur.open <= prev.close && cur.close >= prev.open) return 'bullEngulfing'
  if (prev.close > prev.open && cur.close < cur.open && cur.open >= prev.close && cur.close <= prev.open) return 'bearEngulfing'
  return null
}

/** Canonical example candles for recognition drills. */
export const EXAMPLES: Record<Exclude<SinglePattern, 'bullish' | 'bearish'>, Ohlc> = {
  doji: { open: 100, high: 106, low: 94, close: 100.4 },
  hammer: { open: 100, high: 101.5, low: 90, close: 101 },
  shootingStar: { open: 101, high: 112, low: 100.5, close: 100 },
  marubozuBull: { open: 92, high: 108.3, low: 91.8, close: 108 },
  marubozuBear: { open: 108, high: 108.2, low: 91.7, close: 92 },
}
