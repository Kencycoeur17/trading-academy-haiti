import {it,expect,vi} from 'vitest'
import {normalizePhone,credential} from '../lib/cohort/member'
import {streak} from '../lib/cohort/member-score'
it('accepts local numbers and normalizes Haitian and international formats',()=>{
 for(const n of ['34000000','+509 34 00 00 00','50934000000'])expect(normalizePhone(n)).toBe('+50934000000')
 expect(normalizePhone('+1 (305) 555-0100')).toBe('+13055550100')
 for(const n of ['123','+5095555555','abcd34000000'])expect(normalizePhone(n)).toBeNull()
})
it('counts distinct consecutive days with today still open',()=>{
 const d=['2026-12-31','2026-12-31','2027-01-01']
 expect(streak(d,'2027-01-02')).toBe(2)
 expect(streak(d,'2027-01-03')).toBe(0)
})
it('binds PIN to phone, preserving leading zeros',async()=>{
 vi.stubEnv('ACADEMY_PIN_PEPPER','x'.repeat(48))
 try{
 for(const pin of ['123','1234567','abcd'])await expect(credential('a',pin)).rejects.toThrow()
 expect(await credential('a','0000')).not.toEqual(await credential('b','0000'))
 expect(await credential('a','000000')).toHaveLength(64)
 }finally{vi.unstubAllEnvs()}
})
import {signupIssues} from '../lib/cohort/signup'
it('identifies each invalid field and accepts corrected values',()=>{
 const f=new FormData()
 for(const [key,value] of Object.entries({first:'Marie-Claire',last:'D’Alès',phone:'00 509 34.00.00.01',email:'test@example.test',pin:'0041',repeat:'0041',accept:'on'}))f.set(key,value)
 expect(signupIssues(f)).toEqual([])
 for(const [key,value] of Object.entries({first:'Marie5',last:' ',phone:'50934',email:'test@',pin:'1234567',repeat:'1234'}))f.set(key,value)
 f.delete('accept')
 expect(signupIssues(f)).toEqual(['first','last','email','phone','pin','repeat','accept'])
})
