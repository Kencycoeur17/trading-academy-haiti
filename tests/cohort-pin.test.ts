import { describe, expect, it } from 'vitest'
import { formatPin, generatePin, normalizePin, pinHash } from '../lib/cohort/pin'

describe('student PIN', () => {
  it('preserves leading zeroes and accepts display grouping', () => {
    expect(normalizePin('0001 2345 6789')).toBe('000123456789')
    expect(normalizePin(formatPin('000123456789'))).toBe('000123456789')
  })
  it('rejects short, long and non-numeric input', () => {
    for (const value of ['1234','1234567890123','12345678901a','１２３４５６７８９０１２']) expect(normalizePin(value)).toBeNull()
  })
  it('generates twelve digits', () => {
    for (let i=0;i<30;i++) expect(generatePin()).toMatch(/^\d{12}$/)
  })
  it('uses a deterministic keyed hash with independent secrets', () => {
    const a=pinHash('000123456789','test-pepper-a')
    expect(a).toMatch(/^[a-f0-9]{64}$/)
    expect(a).toBe(pinHash('000123456789','test-pepper-a'))
    expect(a).not.toBe(pinHash('000123456789','test-pepper-b'))
  })
})
