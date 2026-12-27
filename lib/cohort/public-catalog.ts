import {COURSES,SUPPLEMENTARY,QUESTION_BANK,type Course,type Question} from '@/lib/content'
import seed from '@/docs/cohort/lms-seed.json'
import {validCourse,type LmsCourse} from './lms-model'
export type PublicCourseRow={id:string;source_key:string|null;version:number;content:LmsCourse}
export type Catalog={courses:Course[];bank:Question[]}
function mapQuestions(r:PublicCourseRow):Question[]{return r.content.questions.map((q,i)=>({...q,id:(r.source_key??r.id)+'-v'+r.version+'-'+i,topic:r.source_key?.startsWith('level-')?r.source_key:'general'}))}
export const FALLBACK_CATALOG:Catalog={courses:COURSES,bank:[...QUESTION_BANK,...seed.flatMap((c,i)=>c.questions.map((q,j)=>({...q,id:'seed-'+i+'-'+j,topic:'general'})))]}
export function makeCatalog(rows:PublicCourseRow[]):Catalog{
 const valid=rows.filter(r=>validCourse(r.content))
 const courses=COURSES.map(base=>{const r=valid.find(r=>r.source_key==='level-'+base.level);if(!r)return base;const c=r.content;return {...base,title:c.title,goal:c.goal,fr:c.fr??base.fr,en:c.en??base.en,demo:c.demo??base.demo,theory:c.theory.split(/\n\s*\n/).filter(Boolean),exercise:c.exercise,correction:c.correction,questions:mapQuestions(r)}})
 const originalIds=new Set([...COURSES,...SUPPLEMENTARY].flatMap(c=>c.questions.map(q=>q.id)))
 const bank=[...courses.flatMap(c=>c.questions),...SUPPLEMENTARY.flatMap(c=>{const r=valid.find(r=>r.source_key==='supp-'+c.id);return r?mapQuestions(r):c.questions}),...valid.filter(r=>r.source_key===null).flatMap(mapQuestions),...QUESTION_BANK.filter(q=>!originalIds.has(q.id))]
 return {courses,bank}
}
