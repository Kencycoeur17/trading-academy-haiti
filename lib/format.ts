const htg = new Intl.NumberFormat('fr-HT', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
const num = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 })
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })

export const money = (n: number) => `${htg.format(Number.isFinite(n) ? n : 0)} G`
export const number = (n: number, digits?: number) =>
  digits === undefined ? num.format(Number.isFinite(n) ? n : 0) : (Number.isFinite(n) ? n : 0).toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
export const pct = (n: number, digits = 2) => `${(Number.isFinite(n) ? n : 0).toFixed(digits)}%`
export const signed = (n: number) => `${n > 0 ? '+' : ''}${money(n)}`
export const compactNum = (n: number) => compact.format(n)
export const dollars = (n: number) => (n < 1 ? `$${n.toFixed(4)}` : usd.format(n))

export function dateTime(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
}

export function dateOnly(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { dateStyle: 'medium' })
}
