import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Recognition } from '@/components/cohort/recognition'
import { SignInForm } from '@/components/cohort/forms'
import { featureConsent, signOut } from '@/lib/cohort/actions'
import { configured, currentSession, featuredStudents, studentLevels } from '@/lib/cohort/server'
import { normalizePublicAlias, selectFeatured } from '@/lib/cohort/recognition'
import { COURSES } from '@/lib/content'

export const metadata:Metadata = { title:'Espas elèv', robots:{index:false,follow:false,nocache:true} }
export const dynamic = 'force-dynamic'

export default async function StudentSpace() {
  const ready = configured()
  const user = await currentSession().catch(()=>null)
  if (user?.role !== 'student' || !user.student_id) return <div className="max-w-xl space-y-4">
    <h1 className="text-3xl font-semibold">Espas elèv</h1>
    <p>Sèvi ak kòd akademi an ba ou a pou sove nivo ou valide yo sou kont ou.</p>
    {ready ? <SignInForm/> : <p className="rounded-xl border p-4">Espas la poko aktive. Ou ka toujou aprann kòm envite.</p>}
    <Button asChild variant="outline"><Link href="/app/academy/0">Kontinye kòm envite</Link></Button>
  </div>

  const result = await Promise.all([studentLevels(user.student_id),featuredStudents()]).catch(()=>null)
  if (!result) return <p role="alert">Nou pa ka chaje pwogrè w la. Eseye pita.</p>
  const [levels,candidates] = result
  const featured = selectFeatured(candidates.map(x=>({publicAlias:x.alias,completedLevels:x.levels,featureOptIn:true,isMinor:false})))
  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm text-primary">Espas elèv</p><h1 className="break-all text-3xl font-semibold">Bonjou, {user.alias}</h1></div>
      <form action={signOut}><Button variant="outline">Dekonekte</Button></form>
    </header>
    <Recognition completedLevels={levels} featured={featured}/>
    {user.adult_confirmed && normalizePublicAlias(user.alias ?? '') && <form action={featureConsent} className="space-y-3 rounded-xl border p-4">
      <label className="flex gap-2 text-sm"><input type="checkbox" name="allow" defaultChecked={user.feature_opt_in ?? false}/> Mwen dakò lòt elèv ki konekte ka wè psedonim mwen ak zetwal mwen.</label>
      <Button variant="outline" size="sm">Sove chwa mwen</Button>
    </form>}
    <section className="space-y-3"><h2 className="text-xl font-semibold">Valide nivo ou yo</h2>
      <p className="text-sm text-muted-foreground">Quiz sa yo bezwen entènèt. Pwogrè kòm envite pa antre otomatikman nan kont lan.</p>
      <ul className="grid gap-3 sm:grid-cols-2">{COURSES.map(c=><li key={c.level} className="rounded-xl border p-4">
        <Link href={`/app/espace-eleve/${c.level}`} className="block rounded-sm focus-visible:outline-2">
          <span className="block text-sm text-primary">Nivo {c.level} · {levels.includes(c.level) ? 'Valide' : 'Pou valide'}</span>
          <span className="font-semibold">{c.title}</span>
        </Link>
      </li>)}</ul>
    </section>
  </div>
}
