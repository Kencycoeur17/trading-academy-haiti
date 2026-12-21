import { describe, expect, it } from 'vitest'
import { gradeLesson } from '@/lib/cohort/grade'
import { COURSES } from '@/lib/content'
const correct=COURSES[0].questions.map(q=>q.answer)
describe('server grading',()=>{
  it('accepts all authored first course answers',()=>expect(gradeLesson(0,correct)).toEqual({score:8,total:8,passed:true}))
  it('keeps six correct below the 80% threshold',()=>expect(gradeLesson(0,correct.map((v,i)=>i<2?(v+1)%3:v))?.passed).toBe(false))
  it('rejects unknown levels, incorrect shape and out-of-bounds choices',()=>{
    expect(gradeLesson(-1,correct)).toBeNull()
    expect(gradeLesson(0,correct.slice(1))).toBeNull()
    expect(gradeLesson(0,correct.map((v,i)=>i===0?999:v))).toBeNull()
    expect(gradeLesson(0,correct.map((v,i)=>i===0?String(v):v))).toBeNull()
  })
})
