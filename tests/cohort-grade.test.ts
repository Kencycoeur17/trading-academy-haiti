import { describe, expect, it } from 'vitest'
import { gradeLesson } from '@/lib/cohort/grade'

describe('server grading',()=>{
  it('accepts the authored first course answers',()=>expect(gradeLesson(0,[0,1,0])).toEqual({score:3,total:3,passed:true}))
  it('keeps partial success below the 80% threshold',()=>expect(gradeLesson(0,[0,1,1])?.passed).toBe(false))
  it('rejects unknown levels, incorrect shape and out-of-bounds choices',()=>{
    expect(gradeLesson(-1,[0,1,0])).toBeNull()
    expect(gradeLesson(0,[0,1])).toBeNull()
    expect(gradeLesson(0,[0,999,0])).toBeNull()
    expect(gradeLesson(0,['0',1,0])).toBeNull()
  })
})
