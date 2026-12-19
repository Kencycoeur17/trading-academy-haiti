'use client'
import {Label} from '@/components/studio/language'
import {useRouter} from 'next/navigation'
import {useTransition} from 'react'
import {ChevronDown} from 'lucide-react'
export function AdminMobileNav({tabs,current}:{tabs:{id:string;label:string}[];current:string}){
 const router=useRouter(),[pending,start]=useTransition()
 return <div className="px-4 pb-3 lg:hidden"><label htmlFor="admin-mobile-module" className="mb-1 block text-xs font-medium text-muted-foreground">Modil administrasyon</label><div className="relative"><select id="admin-mobile-module" value={current} disabled={pending} onChange={e=>{const tab=e.target.value;start(()=>router.push('/academy-portal?tab='+tab))}} className="h-11 w-full min-w-0 appearance-none rounded-xl border bg-card pl-3 pr-10 text-base font-medium">{tabs.map(t=><option key={t.id} value={t.id}><Label value={t.label}/></option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-3 size-5 text-muted-foreground"/></div>{pending&&<p role="status" className="mt-1 text-xs">N ap chaje modil la…</p>}</div>
}
