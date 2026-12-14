import {describe,it,expect} from 'vitest'
import {validAdminPassword,matchesAdminPassword,adminSessionHash} from '@/lib/cohort/admin-password'
describe('admin password',()=>{
  it('accepts a generated token and conventional strong password',()=>{expect(validAdminPassword('aBcDeF0123456789!@#$')).toBe(true);expect(validAdminPassword('abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG')).toBe(true)})
  it('rejects short, numeric and malformed passwords',()=>{for(const x of [undefined,'1234','12345678901234567890','aaaaaaaaaaaaaaaa',' abcdefghijklmnop','abcdefghi\njklmnop'])expect(validAdminPassword(x)).toBe(false)})
  it('matches exact value with punctuation',()=>{expect(matchesAdminPassword('test!Only-Password#42','test!Only-Password#42')).toBe(true);expect(matchesAdminPassword('test!Only-Password#43','test!Only-Password#42')).toBe(false)})
  it('binds new admin sessions to the current key',()=>expect(adminSessionHash('token','example-secret-one')).not.toBe(adminSessionHash('token','example-secret-two')))
})
