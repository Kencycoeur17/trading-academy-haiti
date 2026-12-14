export type LmsQuestion={prompt:string;options:string[];answer:number;explanation:string}
export type LmsCourse={title:string;goal:string;fr?:string;en?:string;demo?:string;theory:string;exercise:string;correction:string;questions:LmsQuestion[]}
export const EXAM_THRESHOLD=80
export const EXAM_TOTAL=32
export function validCourse(v:unknown):v is LmsCourse{
 if(!v||typeof v!=='object')return false
 const c=v as LmsCourse
 const valid=(s:unknown,min:number,max:number)=>typeof s==='string'&&s.trim().length>=min&&s.length<=max
 return valid(c.title,3,100)&&valid(c.goal,3,300)&&valid(c.theory,10,8000)&&valid(c.exercise,3,1000)&&valid(c.correction,3,1000)&&[c.fr,c.en].every(v=>v===undefined||valid(v,0,150))&&(c.demo===undefined||valid(c.demo,0,2000))&&Array.isArray(c.questions)&&c.questions.length>=2&&c.questions.length<=40&&c.questions.every(q=>q&&valid(q.prompt,3,400)&&Array.isArray(q.options)&&[3,4].includes(q.options.length)&&q.options.every(o=>valid(o,1,200))&&new Set(q.options.map(o=>o.trim().toLowerCase())).size===q.options.length&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length&&valid(q.explanation,3,500))
}
export function grade(questions:LmsQuestion[],answers:unknown){
 if(!Array.isArray(answers)||answers.length!==questions.length||!questions.length||answers.some((a,i)=>!Number.isInteger(a)||a<0||a>=questions[i].options.length))return null
 const score=questions.filter((q,i)=>q.answer===answers[i]).length,total=questions.length
 return {score,total,percent:Math.floor(score*100/total),passed:score*100>=EXAM_THRESHOLD*total}
}
export function validUuid(v:string){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)}
export function validDate(v:string){return /^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v}
export function publicQuestions(q:LmsQuestion[]){return q.map(({prompt,options})=>({prompt,options}))}
