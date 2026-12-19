import {COURSES,SUPPLEMENTARY,type Course,type Question} from '@/lib/content'
import {sql,configured} from './server'
import {validCourse,type LmsCourse} from './lms-model'
type Published={id:string;source_key:string;version:number;content:LmsCourse}
async function load(key:string){if(!configured())return null;const [r]=await sql()<Published[]>`SELECT id,source_key,version,published content FROM academy_private.lms_courses WHERE source_key=${key} AND published IS NOT NULL AND archived_at IS NULL`;return r&&validCourse(r.content)?r:null}
function questions(r:Published){return r.content.questions.map((q,i)=>({...q,id:r.source_key+'-v'+r.version+'-'+i}))}
export async function coreCourse(level:number):Promise<{course:Course;version:number}>{
 const base=COURSES[level];if(!base)throw Error('level')
 const r=await load('level-'+level);if(!r)return {course:base,version:0}
 const c=r.content;return {version:r.version,course:{...base,title:c.title,goal:c.goal,fr:c.fr??base.fr,en:c.en??base.en,demo:c.demo??base.demo,theory:c.theory.split(/\n\s*\n/).filter(Boolean),exercise:c.exercise,correction:c.correction,questions:questions(r)}}
}
export type SupplementaryCourse=(typeof SUPPLEMENTARY)[number]&{lmsId?:string;version?:number}
export async function supplementaryCourses():Promise<SupplementaryCourse[]>{return Promise.all(SUPPLEMENTARY.map(async base=>{const r=await load('supp-'+base.id);if(!r)return base;const c=r.content;return {...base,lmsId:r.id,version:r.version,title:c.title,goal:c.goal,fr:c.fr??base.fr,en:c.en??base.en,theory:c.theory.split(/\n\s*\n/).filter(Boolean),exercise:c.exercise,correction:c.correction,questions:questions(r)}}))}

export async function liveBank():Promise<Question[]>{const {EXTRA_QUESTIONS}=await import('@/lib/content/questions');if(!configured())return [...COURSES.flatMap(c=>c.questions),...SUPPLEMENTARY.flatMap(c=>c.questions),...EXTRA_QUESTIONS];const rows=await sql()<{id:string;source_key:string|null;version:number;content:LmsCourse}[]>`SELECT id,source_key,version,published content FROM academy_private.lms_courses WHERE published IS NOT NULL AND archived_at IS NULL ORDER BY source_key NULLS LAST,id`;return [...rows.filter(r=>validCourse(r.content)).flatMap(r=>r.content.questions.map((q,i)=>({...q,id:(r.source_key??r.id)+'-v'+r.version+'-'+i,topic:r.source_key?.startsWith('level-')?r.source_key:'general'}))),...EXTRA_QUESTIONS]}
