import { createHmac, randomInt } from 'node:crypto'

export const PIN_LENGTH = 12
export const STUDENT_ATTEMPTS_PER_MINUTE = 60

/** Random, leading zeroes preserved. Never derive a PIN from a name or phone. */
export function generatePin() {
  return String(randomInt(0, 1_000_000_000_000)).padStart(PIN_LENGTH, '0')
}
export function normalizePin(value: string) {
  const compact = value.trim().replace(/[ -]/g, '')
  return /^\d{12}$/.test(compact) ? compact : null
}
export function formatPin(pin: string) {
  return pin.replace(/(\d{4})(?=\d)/g, '$1 ')
}
export function pinHash(pin: string, pepper: string) {
  return createHmac('sha256', pepper).update('academy-student-pin-v1:').update(pin).digest('hex')
}
