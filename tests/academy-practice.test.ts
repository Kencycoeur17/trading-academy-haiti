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

import {longestRun,ranked,weeklyPoints} from '../lib/cohort/member-score'
it('keeps badges across pauses and ignores duplicate dates',()=>{
 expect(longestRun(['2026-12-31','2027-01-01','2027-01-01','2027-01-02','2027-01-06'])).toBe(3)
 expect(longestRun([])).toBe(0)
})
it('excludes zero scores and shares rank on ties',()=>{
 expect(weeklyPoints(1,1,8)).toBe(830)
 expect(ranked([0,10,30,30].map((points,i)=>({name:String(i),points}))).map(v=>v.rank)).toEqual([1,1,3])
})
