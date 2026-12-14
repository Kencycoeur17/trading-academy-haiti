'use client'

import { useMemo, useState } from 'react'
import { Input } from '@/components/ui/input'
import { StudentActions } from './forms'

type Student = {id:string;alias:string;active:boolean;levels:number[];last_completed:string|null;created_at:string;attempts:number;best_average:number|null}
type Filter = 'all'|'active'|'closed'|'complete'
const formatDate = new Intl.DateTimeFormat('fr-HT',{dateStyle:'medium',timeZone:'America/Port-au-Prince'})

export function StudentDirectory({students,pinReady}:{students:Student[];pinReady:boolean}) {
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState<Filter>('all')
  const visible = useMemo(()=>students.filter(s=>s.alias.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()) && (filter==='all' || (filter==='active' && s.active) || (filter==='closed' && !s.active) || (filter==='complete' && s.levels.length===8))),[students,query,filter])
  return <section className="space-y-4">
    <div><h2 className="text-xl font-semibold">Rejis elèv yo</h2><p className="text-sm text-muted-foreground">Chèche ak psedonim. Jere aksè ak pwogrè valide.</p></div>
    <div className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2">
      <label className="space-y-1 text-sm"><span>Chèche elèv</span><Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Psedonim…" /></label>
      <label className="space-y-1 text-sm"><span>Filtre</span><select className="h-9 w-full rounded-md border bg-background px-3" value={filter} onChange={e=>setFilter(e.target.value as Filter)}><option value="all">Tout elèv</option><option value="active">Aktif</option><option value="closed">Aksè fèmen</option><option value="complete">Tout nivo valide</option></select></label>
    </div>
    <p className="text-sm text-muted-foreground" role="status">{visible.length} sou {students.length} elèv</p>
    {!visible.length ? <p className="rounded-xl border p-5">Pa gen elèv pou filtè sa a.</p> : <ul className="grid gap-3 md:grid-cols-2">{visible.map(s=><li key={s.id} className="min-w-0 space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="break-all font-semibold">{s.alias}</h3><span className="rounded-full border px-2 py-1 text-xs">{s.active?'Aktif':'Fèmen'}</span></div>
      <div className="flex justify-between text-sm"><span>Nivo valide</span><span className="font-semibold">{s.levels.length}/8 · {Math.round(s.levels.length/8*100)}%</span></div>
      <div className="grid grid-cols-8 gap-1" aria-label={s.levels.length+' nivo valide sou 8'}>{Array.from({length:8},(_,n)=><span key={n} title={'Nivo '+n+(s.levels.includes(n)?' valide':' poko valide')} className={'rounded-md py-2 text-center text-xs '+(s.levels.includes(n)?'bg-primary text-primary-foreground':'bg-muted text-muted-foreground')}>{n}</span>)}</div>
      <p className="text-xs text-muted-foreground">{s.last_completed?'Dènye nivo valide: '+formatDate.format(new Date(s.last_completed)):'Poko gen nivo valide'}</p>
      <p className="text-xs text-muted-foreground">Enskripsyon: {formatDate.format(new Date(s.created_at))} · {s.attempts} tantativ · Pi bon nòt mwayèn: {s.best_average===null?'—':s.best_average+'%'}</p>
      <StudentActions id={s.id} active={s.active} pinReady={pinReady}/>
    </li>)}</ul>}
  </section>
}
