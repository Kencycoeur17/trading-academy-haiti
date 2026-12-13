/** All indicators are causal: value[i] depends only on values[0..i]. `null` until enough data exists. */

export function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = []
  const k = 2 / (period + 1)
  let prev: number | null = null
  let sum = 0
  values.forEach((v, i) => {
    if (i < period - 1) {
      sum += v
      out.push(null)
      return
    }
    if (prev === null) {
      sum += v
      prev = sum / period
    } else {
      prev = v * k + prev * (1 - k)
    }
    out.push(prev)
  })
  return out
}

export function rsi(values: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = [null]
  let gain = 0
  let loss = 0
  for (let i = 1; i < values.length; i++) {
    const d = values[i] - values[i - 1]
    const g = Math.max(d, 0)
    const l = Math.max(-d, 0)
    if (i <= period) {
      gain += g
      loss += l
      if (i < period) {
        out.push(null)
        continue
      }
      gain /= period
      loss /= period
    } else {
      gain = (gain * (period - 1) + g) / period
      loss = (loss * (period - 1) + l) / period
    }
    out.push(loss === 0 ? 100 : 100 - 100 / (1 + gain / loss))
  }
  return out
}

export function macd(values: number[], fast = 12, slow = 26, signal = 9) {
  const f = ema(values, fast)
  const s = ema(values, slow)
  const line = values.map((_, i) => (f[i] !== null && s[i] !== null ? (f[i] as number) - (s[i] as number) : null))
  const firstValid = line.findIndex((v) => v !== null)
  const sig: (number | null)[] = line.map(() => null)
  if (firstValid >= 0) {
    const tail = ema(line.slice(firstValid) as number[], signal)
    tail.forEach((v, j) => (sig[firstValid + j] = v))
  }
  const hist = line.map((v, i) => (v !== null && sig[i] !== null ? v - (sig[i] as number) : null))
  return { line, signal: sig, hist }
}
