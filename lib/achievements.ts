import type { AppState } from '@/lib/store/state'
import { COURSES } from '@/lib/content'

export type Badge = { id: string; title: string; description: string; criteria: string; xp: number; check: (s: AppState) => boolean }

const passedKind = (s: AppState, kind: string, threshold: number) => s.progress.attempts.some((a) => a.kind === kind && (a.score / a.total) * 100 >= threshold)

/** Badges reward knowledge and discipline only — never virtual profit. */
export const BADGES: Badge[] = [
  { id: 'first-level', title: 'Premye pa', description: 'Ou valide premye nivo ou.', criteria: 'Valide 1 nivo ak quiz.', xp: 50, check: (s) => s.progress.done.length >= 1 },
  { id: 'finance', title: 'Bon jesyonè', description: 'Ou valide edikasyon finansye.', criteria: 'Valide nivo 0.', xp: 50, check: (s) => s.progress.done.includes(0) },
  { id: 'risk', title: 'Gadyen kapital', description: 'Ou valide jesyon risk.', criteria: 'Valide nivo 5.', xp: 80, check: (s) => s.progress.done.includes(5) },
  { id: 'security', title: 'Detektè arnaksyon', description: 'Ou reyisi quiz anti-arnaksyon an.', criteria: 'Reyisi quiz Sant sekirite a.', xp: 80, check: (s) => passedKind(s, 'security', s.settings.passThresholdPct) },
  { id: 'protected', title: 'Disiplin SL', description: 'Ou fèmen 3 pozisyon ak Stop Loss oswa Take Profit.', criteria: '3 sòti pwoteje nan Lab la.', xp: 60, check: (s) => s.lab.ledger.filter((t) => t.reason === 'Stop Loss' || t.reason === 'Take Profit').length >= 3 },
  { id: 'journal', title: 'Refleksyon', description: 'Ou ekri 5 nòt nan jounal ou.', criteria: '5 antre jounal.', xp: 60, check: (s) => s.journal.length >= 5 },
  { id: 'mistakes', title: 'Aprann nan erè', description: 'Ou fè yon sesyon revizyon erè.', criteria: 'Fini mòd erè yo.', xp: 40, check: (s) => s.progress.attempts.some((a) => a.kind === 'mistakes') },
  { id: 'all-levels', title: 'Pakou konplè', description: 'Ou valide tout 8 nivo yo.', criteria: 'Valide nivo 0 a 7.', xp: 200, check: (s) => s.progress.done.length === COURSES.length },
  { id: 'final', title: 'Egzamen final', description: 'Ou reyisi egzamen final la.', criteria: 'Reyisi egzamen final la.', xp: 200, check: (s) => passedKind(s, 'final', s.settings.passThresholdPct) },
]

export function xp(s: AppState) {
  const fromBadges = BADGES.filter((b) => b.check(s)).reduce((n, b) => n + b.xp, 0)
  return fromBadges + s.progress.done.length * 25
}

export function certificateEligible(s: AppState) {
  return s.progress.done.length === COURSES.length && passedKind(s, 'final', s.settings.passThresholdPct)
}
