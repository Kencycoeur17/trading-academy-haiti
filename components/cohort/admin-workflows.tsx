'use client'
import {useActionState,useState} from 'react'
import {manageStudent,manageAnnouncement} from '@/lib/cohort/actions'
import {Code} from './forms'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Textarea} from '@/components/ui/textarea'
import {studentReport,type AdminStudent} from '@/lib/cohort/admin-reports'
import {Download,CheckCircle2} from 'lucide-react'
export function ExportStudents({students}:{students:AdminStudent[]}){
  function download(){
    const url=URL.createObjectURL(new Blob(['\ufeff'+studentReport(students)],{type:'text/csv;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download='academy-progress.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  return <Button variant="outline" onClick={download} disabled={!students.length}><Download className="size-4"/> Ekspòte CSV ({students.length})</Button>
}
export function RecoveryReset({request,students,pinReady}:{request:string;students:AdminStudent[];pinReady:boolean}){
  const [state,form,pending]=useActionState(manageStudent,{})
  const [selected,select]=useState('')
  if(state.code)return <div className="space-y-3"><Code code={state.code}/><p className="text-sm text-primary">Demann lan fèmen, ansyen PIN ak sesyon yo anile.</p><Button variant="outline" type="button" onClick={()=>window.location.reload()}>Mwen kopye PIN lan — rafrechi</Button></div>
  return <form action={form} className="space-y-3">
    <input type="hidden" name="request" value={request}/><input type="hidden" name="action" value="rotate"/>
    <label className="block text-sm">Kont pou verifye<select name="id" required value={selected} onChange={e=>select(e.target.value)} className="mt-1 w-full rounded-md border bg-background p-2"><option value="">Chwazi yon kont aktif</option>{students.map(s=><option key={s.id} value={s.id}>{s.alias} · {s.created_at.slice(0,10)} · {s.id.slice(-8)}</option>)}</select></label>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required/> Mwen verifye idantite elèv sa a an prive, pa sèlman psedonim oswa referans lan.</label>
    <Button size="sm" disabled={pending||!selected||!pinReady}>Jenere PIN epi fèmen demann</Button>
    {state.error&&<p role="alert" className="text-sm">{state.error}</p>}{state.code&&<Code code={state.code}/>}
  </form>
}
export function NoticeForm({id}:{id?:string}){
  const [state,form,pending]=useActionState(manageAnnouncement,{})
  return <form action={form} className="space-y-3">
    <input type="hidden" name="action" value={id?'archive':'publish'}/>{id?<input type="hidden" name="id" value={id}/>:<><label className="block text-sm">Tit<Input name="title" required minLength={3} maxLength={100} placeholder="Egzanp: Atelye samdi" className="mt-1"/></label><label className="block text-sm">Mesaj<Textarea name="body" required minLength={3} maxLength={600} rows={4} className="mt-1" placeholder="Enfòmasyon pedagojik pou tout elèv..."/></label></>}
    <label className="flex items-start gap-2 text-sm"><input required type="checkbox" name="confirm"/>{id?'Konfime achiv':'Mwen verifye mesaj la: pa gen done prive, PIN, siyal ni pwomès pwofi.'}</label>
    <Button size={id?'sm':'default'} variant={id?'outline':'default'} disabled={pending}>{pending?'N ap sove…':id?'Achive':'Pibliye anons'}</Button>
    {state.error&&<p role="alert" className="text-sm">{state.error}</p>}{state.success&&<p role="status" className="flex items-center gap-2 text-sm text-primary"><CheckCircle2 className="size-4"/>{state.success}</p>}
  </form>
}
