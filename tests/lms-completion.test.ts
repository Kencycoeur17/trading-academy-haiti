import {describe,it,expect} from 'vitest'
import {COURSES,SUPPLEMENTARY} from '@/lib/content'
import {validCourse,grade} from '@/lib/cohort/lms-model'
import {makeExam} from '@/lib/cohort/lms-exam'
const legacy=[...COURSES,...SUPPLEMENTARY]
describe('LMS completion',()=>{
 it('accepts all fourteen imported courses without altering questions',()=>{expect(legacy).toHaveLength(14);for(const c of legacy)expect(validCourse({title:c.title,goal:c.goal,fr:c.fr,en:c.en,theory:c.theory.join('\n\n'),exercise:c.exercise,correction:c.correction,questions:c.questions})).toBe(true)})
 it('enforces exactly 80% in server grading',()=>{const q=makeExam();const answers=q.map(x=>x.answer);expect(grade(q,answers.map((v,i)=>i<6?(v+1)%q[i].options.length:v))?.passed).toBe(true);expect(grade(q,answers.map((v,i)=>i<7?(v+1)%q[i].options.length:v))?.passed).toBe(false)})
 it('uses the edited curriculum for newly generated exams',()=>{const courses=COURSES.map(c=>({...c,questions:c.questions.map(q=>({...q,prompt:'Nouvo '+q.prompt}))}));expect(makeExam(courses).filter(q=>q.prompt.startsWith('Nouvo '))).toHaveLength(16)})
 it('rejects duplicate answer choices',()=>{const c=COURSES[0];const course={...c,theory:c.theory.join('\n\n'),questions:c.questions.map((q,i)=>i===0?{...q,options:['a','a','b']}:q)};expect(validCourse(course)).toBe(false)})
})
