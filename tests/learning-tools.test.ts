import {describe,it,expect} from 'vitest'
import {netResult,exchangeRoundTrip,expectedOutcome} from '@/lib/engine/learning-tools'
import {SUPPLEMENTARY,QUESTION_BANK} from '@/lib/content'
describe('fictional calculators',()=>{
  it('charges both sides',()=>expect(netResult(10,100,110,1)).toEqual({cost:1000,proceeds:1100,fees:21,net:79}))
  it('accounts for both FX spreads and fees',()=>expect(exchangeRoundTrip(20,146,143,5)?.net).toBe(-70))
  it('computes expected outcome net of fees',()=>expect(expectedOutcome(40,200,100,10)?.net).toBeCloseTo(10))
  it('rejects invalid entries',()=>{expect(netResult(0,100,110,1)).toBeNull();expect(expectedOutcome(101,100,100,0)).toBeNull();expect(exchangeRoundTrip(2,100,100,300)).toBeNull()})
  it('includes six supplementary modules in unique question bank',()=>{expect(SUPPLEMENTARY).toHaveLength(6);expect(SUPPLEMENTARY.flatMap(c=>c.questions)).toHaveLength(12);expect(new Set(QUESTION_BANK.map(q=>q.id)).size).toBe(QUESTION_BANK.length)})
})
