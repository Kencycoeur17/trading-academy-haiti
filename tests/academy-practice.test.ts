import {expect,it} from 'vitest'
import {lesson,challengeXp} from '../lib/cohort/challenge'
import {createLab,quote,markPrice,marketBuy,marketSellAll} from '../lib/engine/lab'
import {plan} from '../lib/engine/plan'
it('has 30 bilingual stages with aligned answers and final review',()=>{
 for(let i=1;i<=30;i++){
 const a=lesson(i,true),b=lesson(i,false)
 expect(a.questions.map(q=>q.answer)).toEqual(b.questions.map(q=>q.answer))
 for(const q of a.questions)expect(q.options[q.answer]).toBeTruthy()
 }
 expect(lesson(30,true).questions).toHaveLength(8)
 expect(()=>lesson(31,false)).toThrow()
 expect(challengeXp(30)).toBe(700)
})
it('includes round-trip costs and blocks an over-budget plan',()=>{
 const state=createLab(),p=markPrice(state),costs={feePct:0.2,slippagePct:0.1}
 const test=plan(state,costs,1000,p*.97,p*1.06,10)!
 expect(test.risk).toBeGreaterThan(30)
 const {ask,fee}=quote(state,costs)
 expect(test.reward).toBeCloseTo(1000/ask*p*1.06*(1-fee)-1000*(1+fee))
 expect(test.within).toBe(false)
 expect(plan(state,costs,1000,p,p*1.06,10)).toBeNull()
 const close=marketSellAll(marketBuy(state,1000,costs).lab,costs)
 expect(test.risk).toBeGreaterThan(-close.lab.realized)
})
