import { describe, expect, it } from 'vitest'
import { normalizeStudentAlias, registrationEnabled } from '../lib/cohort/registration'
describe('public registration',()=>{
  it('normalizes and accepts a short Haitian nickname',()=>{
    expect(normalizeStudentAlias('  ElèvKlere  ')).toBe('ElèvKlere')
  })
  it('rejects malformed and too-long aliases',()=>{
    for(const raw of ['', 'x','user@example.org','<script>', 'a'.repeat(33)]) expect(normalizeStudentAlias(raw)).toBeNull()
  })
  it('supports the server-side enrollment kill switch',()=>{
    expect(registrationEnabled('false')).toBe(false)
    expect(registrationEnabled(undefined)).toBe(true)
  })
})
