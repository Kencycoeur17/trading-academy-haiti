import type { Metadata } from 'next'
import Link from 'next/link'
import { GraduationCap, ShieldCheck, Star, Users, UserRoundPlus } from 'lucide-react'
import { InviteForm, SignInForm } from '@/components/cohort/forms'
import { StudentDirectory } from '@/components/cohort/student-directory'
import { signOut } from '@/lib/cohort/actions'
import { configured, pinConfigured, currentSession, listStudents } from '@/lib/cohort/server'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title:'Pòtal akademi an', robots:{index:false,follow:false,nocache:true} }
export const dynamic = 'force-dynamic'

export default async function Portal() {
  const ready = configured()
  const pinReady = pinConfigured()
  const session = await currentSession().catch(()=>null)
  if (!ready || session?.role !== 'admin') return <main className="mx-auto max-w-lg space-y-5 px-4 py-12 sm:py-20">
    <section className="space-y-5 rounded-2xl border bg-card p-6 sm:p-8">
      <ShieldCheck className="size-10 text-primary" aria-hidden="true"/>
      <header><p className="text-sm text-primary">Trading Academy Haïti · Administrasyon</p><h1 className="mt-2 text-3xl font-semibold">Pòtal akademi an</h1><p className="mt-2 text-sm text-muted-foreground">Aksè rezève pou administratè otorize.</p></header>
      {ready ? <SignInForm admin/> : <p className="rounded-xl border p-4">Pòtal la poko aktive.</p>}
      <Link href="/" className="text-sm underline">Retounen sou akèy</Link>
    </section>
  </main>
  const students = await listStudents().catch(()=>null)
  const active = students?.filter(s=>s.active)
  const metrics = [
    {label:'Tout elèv',value:students?.length,icon:Users},
    {label:'Elèv aktif',value:active?.length,icon:UserRoundPlus},
    {label:'Nivo valide (aktif)',value:active?.reduce((n,s)=>n+s.levels.length,0),icon:Star},
    {label:'Tout nivo fini (aktif)',value:active?.filter(s=>s.levels.length===8).length,icon:GraduationCap}
  ]
  return <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="flex items-center gap-2 text-sm text-primary"><ShieldCheck className="size-4"/> Trading Academy Haïti · Pòtal prive</p><h1 className="mt-1 text-3xl font-semibold">Tablo bò administrasyon</h1><p className="mt-2 text-sm text-muted-foreground">Jere elèv, envitasyon ak pwogrè aprantisaj.</p></div>
      <form action={signOut}><Button variant="outline">Dekonekte</Button></form>
    </header>
    <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Rezime">
      {metrics.map(({label,value,icon:Icon})=><div key={label} className="min-w-0 rounded-2xl border bg-card p-4"><Icon className="mb-2 size-5 text-primary" aria-hidden="true"/><p className="text-xs text-muted-foreground sm:text-sm">{label}</p><p className="mt-1 text-3xl font-semibold tabular-nums">{value ?? '—'}</p></div>)}
    </section>
    <section className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
      <div className="space-y-3 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Ajoute yon elèv</h2><p className="text-sm text-muted-foreground">Itilize yon psedonim. Pa mande non konplè, telefòn, imel oswa dat nesans.</p>{pinReady ? <InviteForm/> : <p role="status" className="rounded-lg border p-3 text-sm">Kreyasyon PIN poko aktive nan konfigirasyon sèvè a.</p>}</div>
      <div className="space-y-3 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Règ akademi an</h2><p className="text-sm text-muted-foreground">Yon zetwal pou chak nivo valide. Pa gen rekonpans pou pwofi fiktif. Elèv minè pa parèt an vedèt.</p><p className="text-sm text-muted-foreground">Bay PIN yo an prive. Si yon elèv pèdi PIN li, ranplase l. Sa fè ansyen sesyon li yo fèmen.</p><p className="text-sm text-muted-foreground">Kalandriye endividyèl rete sou aparèy la; li pa senkronize ak pòtal la.</p></div>
    </section>
    {students ? <StudentDirectory students={students.map(({id,alias,active,levels,last_completed})=>({id,alias,active,levels,last_completed}))} pinReady={pinReady}/> : <p role="alert" className="rounded-xl border p-4">Nou pa ka chaje lis la. Eseye pita.</p>}
  </main>
}
