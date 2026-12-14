import type { Metadata } from 'next'
import Link from 'next/link'
import { GraduationCap, ShieldCheck, Star, Users, UserRoundPlus } from 'lucide-react'
import { InviteForm, SignInForm } from '@/components/cohort/forms'
import { AdminControl } from '@/components/cohort/admin-control'
import { COURSES, QUESTION_BANK, SUPPLEMENTARY } from '@/lib/content'
import { StudentDirectory } from '@/components/cohort/student-directory'
import { signOut } from '@/lib/cohort/actions'
import { adminConfigured, pinConfigured, currentSession, listStudents, adminOverview, registrationConfigured } from '@/lib/cohort/server'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title:'Pòtal akademi an', robots:{index:false,follow:false,nocache:true} }
export const dynamic = 'force-dynamic'

export default async function Portal() {
  const ready = adminConfigured()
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
  const [students,overview]=await Promise.all([listStudents().catch(()=>null),adminOverview().catch(()=>null)])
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
    <nav className="flex flex-wrap gap-2" aria-label="Modil administrasyon">{[['#elèv','Elèv'],['#recovery','PIN bliye'],['#catalog','Kou ak quiz'],['#audit','Jounal admin']].map(([href,label])=><Button asChild key={href} variant="outline" size="sm"><a href={href}>{label}</a></Button>)}</nav>
    <section className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Demann PIN an atant</p><p className="text-2xl font-semibold">{overview?.summary?.pending??'—'}</p></div>
      <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Tentativ quiz</p><p className="text-2xl font-semibold">{overview?.summary?.attempts??'—'}</p></div>
      <div className="rounded-xl border bg-card p-4"><p className="text-sm text-muted-foreground">Sesyon elèv aktif (pa kantite moun sou entènèt)</p><p className="text-2xl font-semibold">{overview?.summary?.student_sessions??'—'}</p></div>
    </section>
    <section className="rounded-2xl border bg-card p-5 space-y-3"><h2 className="font-semibold text-xl">Kontwòl enskripsyon</h2>{overview?<><p>Enskripsyon piblik: {registrationConfigured()&&overview.summary?.registration_open?'Ouvè':'Fèmen'}</p><p className="text-sm text-muted-foreground">Paramèt sekirite sèvè a ka toujou fèmen enskripsyon. Elèv ki deja gen kont ka konekte.</p><AdminControl action={overview.summary?.registration_open?'close':'open'} label={overview.summary?.registration_open?'Fèmen enskripsyon':'Louvri enskripsyon'}/></>:<p role="alert">Paramèt yo pa disponib.</p>}</section>
    <section id="elèv" className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
      <div className="space-y-3 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Ajoute yon elèv</h2><p className="text-sm text-muted-foreground">Itilize yon psedonim. Pa mande non konplè, telefòn, imel oswa dat nesans.</p>{pinReady ? <InviteForm/> : <p role="status" className="rounded-lg border p-3 text-sm">Kreyasyon PIN poko aktive nan konfigirasyon sèvè a.</p>}</div>
      <div className="space-y-3 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Règ akademi an</h2><p className="text-sm text-muted-foreground">Yon zetwal pou chak nivo valide. Pa gen rekonpans pou pwofi fiktif. Elèv minè pa parèt an vedèt.</p><p className="text-sm text-muted-foreground">Bay PIN yo an prive. Si yon elèv pèdi PIN li, ranplase l. Sa fè ansyen sesyon li yo fèmen.</p><p className="text-sm text-muted-foreground">Kalandriye endividyèl rete sou aparèy la; li pa senkronize ak pòtal la.</p></div>
    </section>
    {students ? <StudentDirectory students={students.map(({id,alias,active,levels,last_completed,created_at,attempts,best_average})=>({id,alias,active,levels,last_completed,created_at,attempts,best_average}))} pinReady={pinReady}/> : <p role="alert" className="rounded-xl border p-4">Nou pa ka chaje lis la. Eseye pita.</p>}
    <section id="recovery" className="space-y-3 rounded-xl border bg-card p-5"><h2 className="text-xl font-semibold">Demann PIN bliye</h2><p className="text-sm">Verifye moun nan an prive. Yon psedonim oswa referans pa ase. Apre verifikasyon, itilize rejis elèv pou jenere nouvo PIN, remèt li an prive epi fèmen demann lan.</p>{overview?overview.requests.length?<ul className="divide-y">{overview.requests.map(r=><li key={r.id} className="py-3 space-y-2"><p className="font-semibold break-all">{r.alias}</p><p className="text-xs break-all">{r.id} · {new Date(r.created_at).toLocaleString('fr-HT',{timeZone:'America/Port-au-Prince'})}</p><AdminControl action="recovery-close" id={r.id} label="Fèmen demann lan"/></li>)}</ul>:<p>Pa gen demann an atant.</p>:<p role="alert">Demann yo pa disponib.</p>}</section>
    <section id="catalog" className="space-y-3 rounded-xl border bg-card p-5"><h2 className="text-xl font-semibold">Katalòg kou ak quiz</h2><p className="text-sm">{COURSES.length} nivo · {SUPPLEMENTARY.length} kou konplemantè · {QUESTION_BANK.length} kesyon nan bank la. Kontni jere nan kòd la; pa gen editè piblik.</p><ul className="grid gap-2 sm:grid-cols-2">{COURSES.map(c=><li key={c.level} className="rounded-lg border p-3"><Link className="font-medium underline" href={`/app/academy/${c.level}`}>Nivo {c.level} · {c.title}</Link><p className="text-xs">{c.questions.length} kesyon</p></li>)}</ul><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link href="/app/quiz">Wè bank kesyon</Link></Button><Button asChild variant="outline"><Link href="/app/konesans">Kou konplemantè</Link></Button><Button asChild variant="outline"><Link href="/app/kalkilatris">Kalkilatris</Link></Button></div></section>
    <section id="audit" className="space-y-3 rounded-xl border bg-card p-5"><h2 className="text-xl font-semibold">Jounal aksyon admin</h2><p className="text-sm">50 dènye aksyon; pa gen PIN ni modpas nan jounal la.</p>{overview?overview.events.length?<ul className="divide-y">{overview.events.map(e=><li key={e.id} className="py-2 text-sm break-words">{({pin_reset:'PIN ranplase',student_closed:'Kont fèmen',student_reopened:'Kont reaktive',registration_open:'Enskripsyon ouvè',registration_closed:'Enskripsyon fèmen',recovery_closed:'Demann PIN fèmen'} as Record<string,string>)[e.event]??e.event}{e.alias?' · '+e.alias:''}<span className="block text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString('fr-HT',{timeZone:'America/Port-au-Prince'})}</span></li>)}</ul>:<p>Pa gen aksyon anrejistre.</p>:<p role="alert">Jounal la pa disponib.</p>}</section>
  </main>
}
