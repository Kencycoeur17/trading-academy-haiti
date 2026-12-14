import type { Metadata } from 'next'
import Link from 'next/link'
import { InviteForm, SignInForm, StudentActions } from '@/components/cohort/forms'
import { signOut } from '@/lib/cohort/actions'
import { configured, currentSession, listStudents } from '@/lib/cohort/server'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = { title:'Pòtal akademi an', robots:{index:false,follow:false,nocache:true} }
export const dynamic = 'force-dynamic'

export default async function Portal() {
  const ready = configured()
  const session = await currentSession().catch(()=>null)
  const students = session?.role === 'admin' ? await listStudents().catch(()=>null) : null
  return <main className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-sm text-primary">Trading Academy Haïti</p><h1 className="text-3xl font-semibold">Pòtal akademi an</h1><p className="mt-2 text-muted-foreground">Swiv nivo elèv yo san ekspoze enfòmasyon prive yo.</p></div>
      {session?.role === 'admin' ? <form action={signOut}><Button variant="outline">Dekonekte</Button></form> : <Link href="/" className="underline">Retounen sou akèy</Link>}
    </header>
    {!ready ? <p className="rounded-xl border p-4">Pòtal la poko aktive. Okenn done elèv pa afiche.</p> :
      session?.role !== 'admin' ? <section className="rounded-xl border p-5"><SignInForm admin/></section> :
      <>
      <section className="grid gap-4 sm:grid-cols-2" aria-label="Rezime">
        <div className="rounded-xl border p-4"><p>Elèv aktif</p><p className="text-3xl font-semibold">{students?.filter(s=>s.active).length ?? '—'}</p></div>
        <div className="rounded-xl border p-4"><p>Nivo valide an total</p><p className="text-3xl font-semibold">{students?.reduce((n,s)=>n+s.levels.length,0) ?? '—'}</p></div>
      </section>
      <section className="max-w-xl space-y-3 rounded-xl border p-5"><h2 className="text-xl font-semibold">Ajoute yon elèv</h2><p className="text-sm text-muted-foreground">Itilize yon psedonim olye de yon non konplè. Pa mande nimewo telefòn, imel oswa dat nesans.</p><InviteForm/></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">Pwogrè elèv yo</h2>
        {!students ? <p role="alert">Nou pa ka chaje lis la.</p> : !students.length ? <p>Pa gen elèv pou kounye a.</p> :
        <ul className="grid gap-3 sm:grid-cols-2">{students.map(s=><li key={s.id} className="space-y-3 rounded-xl border p-4">
          <div className="flex flex-wrap justify-between gap-2"><h3 className="break-all font-semibold">{s.alias}</h3><span className="text-sm text-muted-foreground">{s.active ? 'Aktif' : 'Fèmen'}</span></div>
          <p className="text-sm">{s.levels.length}/8 nivo valide · {s.levels.length ? s.levels.map(n=>'Nivo '+n).join(', ') : 'Poko gen nivo valide'}</p>
          {s.last_completed && <p className="text-sm text-muted-foreground">Dènye nivo valide: {new Intl.DateTimeFormat('fr-HT',{dateStyle:'medium',timeZone:'America/Port-au-Prince'}).format(new Date(s.last_completed))}</p>}
          {s.active && <StudentActions id={s.id}/>}
        </li>)}</ul>}
      </section></>}
  </main>
}
