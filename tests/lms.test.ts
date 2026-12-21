import {describe,it,expect} from 'vitest'
import {grade,publicQuestions,validCourse,validDate} from '@/lib/cohort/lms-model'
import {makeExam} from '@/lib/cohort/lms-exam'
describe('LMS assessment',()=>{
 it('creates 32 questions and strips keys',()=>{for(let i=0;i<20;i++){const q=makeExam();expect(q).toHaveLength(32);expect(q.every(x=>new Set(x.options).size===x.options.length)).toBe(true);expect(grade(q,q.map(x=>x.answer))?.percent).toBe(100);expect(publicQuestions(q)[0]).not.toHaveProperty('answer')}})
 it('rejects malformed answers',()=>expect(grade([{prompt:'a',options:['a','b'],answer:0,explanation:'a'}],[2])).toBeNull())
 it('checks date and editor limits',()=>{expect(validDate('2026-02-30')).toBe(false);expect(validDate('2026-02-28')).toBe(true);expect(validCourse({title:'Test'})).toBe(false)})
})
