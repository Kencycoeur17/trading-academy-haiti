'use client'

import {useState} from 'react'
import Link from 'next/link'
import {LayoutGrid,Search,X} from 'lucide-react'
import {Dialog,DialogContent,DialogTitle,DialogTrigger} from '@/components/ui/dialog'
import {labels,useLanguage} from '@/components/studio/language'
import {tabs} from './admin-tabs'

type Id = typeof tabs[number]['id']
type Props = {current:Id;pending?:number|null;unread?:number|null;waiting?:number|null}
const groups: {ht:string;fr:string;ids:Id[]}[] = [
 {ht:'Apèsi',fr:'Pilotage',ids:['overview','reports']},
 {ht:'Elèv ak sipò',fr:'Élèves et soutien',ids:['students','groups','help','recovery']},
 {ht:'Fòmasyon',fr:'Formation',ids:['learning','editor','calendar','exams']},
 {ht:'Kominikasyon',fr:'Communication',ids:['notifications','announcements']},
 {ht:'Sistèm',fr:'Système',ids:['settings','audit']},
]
const shortcuts = [
 ['overview','Akèy','Accueil'],['students','Elèv','Élèves'],['learning','Kou','Cours'],['reports','Rapò','Rapports']
] as const
const normalize=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
const href=(id:Id)=>'/academy-portal?tab='+id

function Directory({current,pending,unread,waiting,close}:Props & {close?:()=>void}){
 const {t,fr}=useLanguage()
 const [query,setQuery]=useState('')
 const badges:Partial<Record<Id,number|null>>={help:waiting,recovery:pending,notifications:unread}
 const items=groups.map(group=>({...group,entries:group.ids.map(id=>tabs.find(tab=>tab.id===id)!)
   .filter(({label})=>normalize([label,labels[label],group.ht,group.fr].join(' ')).includes(normalize(query)))}))
 const search=t('Chèche yon modil','Rechercher un module')
 return <>
   <div className="relative">
    <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground"/>
    <input aria-label={search} placeholder={search} value={query} onChange={e=>setQuery(e.target.value)}
     className="h-11 w-full rounded-xl border bg-background px-9 text-base outline-none focus:ring-2 focus:ring-primary lg:text-sm"/>
    {query&&<button aria-label={t('Efase rechèch la','Effacer la recherche')} onClick={()=>setQuery('')} className="absolute right-0 top-0 grid size-11 place-items-center"><X className="size-4"/></button>}
   </div>
   <nav aria-label={t('Modil administrasyon','Modules d’administration')} className="min-h-0 space-y-4 overflow-y-auto overscroll-contain pb-3">
    {items.map(({ht,fr:heading,entries})=>entries.length>0&&<section key={ht}>
      <h2 className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{t(ht,heading)}</h2>
      {entries.map(({id,label,icon:Icon})=><Link key={id} href={href(id)} prefetch={false} onNavigate={close}
       aria-current={id===current?'page':undefined}
       className={'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium '+(current===id?'bg-primary/10 text-primary ring-1 ring-inset ring-primary/25':'hover:bg-muted')}>
       <Icon className="size-4 shrink-0"/>{fr?labels[label]??label:label}
       {!!badges[id]&&<span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{badges[id]}</span>}
      </Link>)}
    </section>)}
    {!items.some(g=>g.entries.length>0)&&<p role="status" className="p-3 text-sm">{t('Nou pa jwenn modil sa a.','Aucun module trouvé.')}</p>}
   </nav>
 </>
}

export function AdminNavigation(props:Props){
 const {t}=useLanguage()
 const [open,setOpen]=useState(false)
 return <>
  <div className="hidden min-h-48 flex-1 flex-col gap-4 px-3 lg:flex"><Directory {...props}/></div>
  <div className="grid grid-cols-5 gap-1 px-2 pb-2 lg:hidden">
   {shortcuts.map(([id,ht,fr])=>{
    const Icon=tabs.find(tab=>tab.id===id)!.icon
    return <Link key={id} aria-current={props.current===id?'page':undefined} href={href(id)} prefetch={false}
     className={'flex flex-col items-center gap-1 rounded-xl py-2 text-xs '+(props.current===id?'bg-primary/10 font-semibold text-primary':'hover:bg-muted')}>
     <Icon className="size-5"/>{t(ht,fr)}
    </Link>
   })}
   <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger data-testid="admin-menu" className="flex flex-col items-center gap-1 rounded-xl bg-primary py-2 text-xs font-semibold text-primary-foreground">
     <LayoutGrid className="size-5"/>{t('Modil','Modules')}
    </DialogTrigger>
    <DialogContent aria-describedby={undefined} onOpenAutoFocus={e=>{e.preventDefault();e.currentTarget instanceof HTMLElement&&e.currentTarget.focus()}}
     className="grid-rows-[auto_auto_minmax(0,1fr)] gap-4 overflow-hidden rounded-3xl p-4">
     <DialogTitle className="pr-7">{t('Modil administrasyon','Modules d’administration')}</DialogTitle>
     <Directory {...props} close={()=>setOpen(false)}/>
    </DialogContent>
   </Dialog>
  </div>
 </>
}
