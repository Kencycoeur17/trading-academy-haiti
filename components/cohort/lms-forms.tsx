'use client'
import {useActionState,useState,type ReactNode} from 'react'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Textarea} from '@/components/ui/textarea'
import {lmsAdmin,lmsStart,lmsSubmit,lmsPractice,lmsRead} from '@/lib/cohort/lms-actions'
import type {LmsCourse,LmsQuestion} from '@/lib/cohort/lms-model'
const emptyQ=():LmsQuestion=>({prompt:'',options:['','','',''],answer:0,explanation:''})
const empty=():LmsCourse=>({title:'',goal:'',theory:'',exercise:'',correction:'',questions:[emptyQ(),emptyQ(),emptyQ()]})
const selectClass='mt-1 h-10 w-full rounded-lg border bg-background px-3 text-sm'
export function Select({name,children,required,defaultValue}:{name:string;children:ReactNode;required?:boolean;defaultValue?:string}){return <select name={name} required={required} defaultValue={defaultValue} className={selectClass}>{children}</select>}
export function Field({label,name,type='text',max,required=true,defaultValue}:{label:string;name:string;type?:string;max?:number;required?:boolean;defaultValue?:string}){return <label className="block space-y-1 text-sm font-medium">{label}<Input name={name} type={type} maxLength={max} required={required} defaultValue={defaultValue}/></label>}
export function AdminForm({action,id,children,label,confirm='Mwen konfime aksyon an.'}:{action:string;id?:string;children?:ReactNode;label:string;confirm?:string}){
 const [state,form,pending]=useActionState(lmsAdmin,{})
 return <form action={form} className="space-y-3"><input type="hidden" name="action" value={action}/>{id&&<input type="hidden" name="id" value={id}/>}
 {children}<label className="flex items-start gap-2 text-sm"><input name="confirm" type="checkbox" required/>{confirm}</label><Button size="sm" disabled={pending}>{pending?'N ap sove…':label}</Button>
 {state.error&&<p role="alert" className="text-sm text-destructive">{state.error}</p>}{state.success&&<p role="status" className="text-sm text-primary">{state.success}</p>}</form>
}
export function CourseEditor({id,initial}:{id?:string;initial?:LmsCourse}){
 const [course,set]=useState(initial??empty()),[state,form,pending]=useActionState(lmsAdmin,{})
 const field=(key:'title'|'goal'|'theory'|'exercise'|'correction',v:string)=>set(c=>({...c,[key]:v}))
 const edit=(index:number,fn:(q:LmsQuestion)=>LmsQuestion)=>set(c=>({...c,questions:c.questions.map((q,i)=>i===index?fn(q):q)}))
 return <form action={form} className="space-y-4"><input type="hidden" name="action" value="course-save"/>{id&&<input type="hidden" name="id" value={id}/>}<input type="hidden" name="content" value={JSON.stringify(course)}/>
 <label className="block text-sm font-medium">Tit<Input value={course.title} onChange={e=>field('title',e.target.value)} required maxLength={100}/></label><label className="block text-sm font-medium">Objektif<Input value={course.goal} onChange={e=>field('goal',e.target.value)} required maxLength={300}/></label>
 {([['theory','Leson / teyori',8000],['exercise','Egzèsis',1000],['correction','Koreksyon',1000]] as const).map(([k,label,max])=><label key={k} className="block text-sm font-medium">{label}<Textarea rows={k==='theory'?8:3} value={course[k]} onChange={e=>field(k,e.target.value)} required maxLength={max}/></label>)}
 <div className="flex items-center justify-between"><h3 className="font-semibold">Editè quiz · {course.questions.length} kesyon</h3><Button size="sm" type="button" variant="outline" disabled={course.questions.length>=40} onClick={()=>set(c=>({...c,questions:[...c.questions,emptyQ()]}))}>+ Kesyon</Button></div>
 {course.questions.map((q,i)=><fieldset key={i} className="space-y-3 rounded-xl border p-4"><legend className="px-2 text-sm font-semibold">Kesyon {i+1}</legend><label className="block text-sm">Kesyon<Input required maxLength={400} value={q.prompt} onChange={e=>edit(i,x=>({...x,prompt:e.target.value}))}/></label>
 {q.options.map((o,j)=><label key={j} className="flex items-center gap-2 text-sm"><input type="radio" name={'correct-'+i} checked={q.answer===j} onChange={()=>edit(i,x=>({...x,answer:j}))} aria-label={'Bon repons '+(j+1)}/><Input required maxLength={200} value={o} placeholder={'Repons '+(j+1)} onChange={e=>edit(i,x=>({...x,options:x.options.map((v,k)=>k===j?e.target.value:v)}))}/></label>)}
 <p className="text-xs text-muted-foreground">Chwazi bouton wonn ki koresponn ak bon repons lan.</p><label className="block text-sm">Eksplikasyon<Textarea required maxLength={500} value={q.explanation} onChange={e=>edit(i,x=>({...x,explanation:e.target.value}))}/></label><Button type="button" variant="outline" size="sm" disabled={course.questions.length<=3} onClick={()=>set(c=>({...c,questions:c.questions.filter((_,j)=>j!==i)}))}>Retire kesyon</Button></fieldset>)}
 <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required/> Mwen verifye kontni edikatif la: pa gen siyal, depo oswa pwomès pwofi.</label><Button disabled={pending}>{pending?'N ap sove…':'Sove bouyon'}</Button>{state.error&&<p role="alert" className="text-sm text-destructive">{state.error} Verifye 3–40 kesyon ak 4 repons diferan.</p>}{state.success&&<p role="status" className="text-sm text-primary">{state.success} Pibliye apa pou elèv yo.</p>}</form>
}
export function Assessment({id,questions,version}:{id:string;questions:{prompt:string;options:string[]}[];version?:number}){
 const [answers,set]=useState<number[]>(questions.map(()=>-1)),[state,form,pending]=useActionState(version===undefined?lmsSubmit:lmsPractice,{})
 if(state.score!==undefined)return <div role="status" className="space-y-2 rounded-xl border p-4"><p className="text-2xl font-semibold">{state.score}/{state.total} · {state.percent}%</p><p>{state.success}</p><Button type="button" variant="outline" onClick={()=>location.reload()}>Rafrechi</Button></div>
 return <form action={form} className="space-y-4"><input type="hidden" name="id" value={id}/>{version!==undefined&&<input type="hidden" name="version" value={version}/>}<input type="hidden" name="answers" value={JSON.stringify(answers)}/><p className="sticky top-0 z-10 rounded-xl border bg-card p-3 text-sm font-medium">{answers.filter(a=>a>=0).length}/{questions.length} repons</p>
 {questions.map((q,i)=><fieldset key={i} className="space-y-2 rounded-xl border bg-card p-4"><legend className="px-2 text-sm font-semibold">{i+1}. {q.prompt}</legend>{q.options.map((o,j)=><label key={j} className={'flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm '+(answers[i]===j?'border-primary bg-primary/10':'')}><input type="radio" name={'q'+i} checked={answers[i]===j} onChange={()=>set(a=>a.map((v,k)=>k===i?j:v))}/>{o}</label>)}</fieldset>)}
 <Button disabled={pending||answers.some(a=>a<0)}>{pending?'N ap korije…':'Soumèt repons yo'}</Button>{state.error&&<p role="alert" className="text-destructive text-sm">{state.error}</p>}</form>
}
export function StartExam(){const [state,form,pending]=useActionState(lmsStart,{});return <form action={form} className="space-y-2"><Button disabled={pending}>Kòmanse gwo egzamen</Button>{state.error&&<p role="alert" className="text-sm">{state.error}</p>}</form>}
export function ReadInbox(){const [state,form,pending]=useActionState(lmsRead,{});return <form action={form}><Button size="sm" variant="outline" disabled={pending}>Make tout kòm li</Button>{state.error&&<p role="alert" className="text-sm">{state.error}</p>}</form>}
export function PrintCertificate(){return <Button type="button" onClick={()=>window.print()} className="no-print">Enprime / Sove PDF</Button>}
