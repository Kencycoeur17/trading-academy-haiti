import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, CalendarDays, FlaskConical, GraduationCap, LockKeyhole, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Recognition } from '@/components/cohort/recognition'
import { SignInForm } from '@/components/cohort/forms'
import { featureConsent, signOut } from '@/lib/cohort/actions'
import { configured, currentSession, featuredStudents, studentLevels, studentQuizSummary, announcements } from '@/lib/cohort/server'
import { normalizePublicAlias, selectFeatured } from '@/lib/cohort/recognition'
import {LiveBell} from '@/components/cohort/live-bell'
import { inbox } from '@/lib/cohort/lms-server'
import { COURSES } from '@/lib/content'

export const metadata:Metadata = { title:'Espas elèv', robots:{index:false,follow:false,nocache:true} }
export const dynamic = 'force-dynamic'

export default async function StudentSpace() {
  const ready = configured()
  const user = await currentSession().catch(()=>null)
  if (user?.role !== 'student' || !user.student_id) return <div className="mx-auto max-w-lg space-y-5 py-6 sm:py-12">
    <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-8">
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><LockKeyhole aria-hidden="true" /></div>
      <div><p className="text-sm font-medium text-primary">Trading Academy Haïti</p><h1 className="mt-1 text-3xl font-semibold">Espas elèv</h1><p className="mt-2 text-muted-foreground">Konekte ak PIN prive w pou jwenn nivo, zetwal ak pwogrè ou.</p></div>
      {ready ? <SignInForm/> : <p className="rounded-xl border p-4">Espas la poko aktive. Ou ka toujou aprann kòm envite.</p>}
      <p className="text-sm text-muted-foreground">Ou pa bezwen imel ni nimewo telefòn. Si w bliye PIN ou, pale ak animatè a.</p>
      <div className="space-y-2 border-t pt-4">
        <p className="text-sm">Ou poko gen kont?</p>
        <Button asChild className="w-full"><Link href="/app/enskripsyon">Kreye kont gratis</Link></Button>
        <Button asChild variant="outline" className="w-full"><Link href="/app/academy/0">Kontinye kòm envite</Link></Button>
      </div>
    </section>
  </div>

  const result = await Promise.all([studentLevels(user.student_id),featuredStudents(),studentQuizSummary(user.student_id)]).catch(()=>null)
  if (!result) return <p role="alert">Nou pa ka chaje pwogrè w la. Eseye pita.</p>
  const [levels,candidates,quiz] = result
  const notices=await announcements(true).catch(()=>[])
  const unread=await inbox().then(n=>n.filter(x=>x.unread).length).catch(()=>null)
  const attempts = quiz.reduce((n,q)=>n+q.attempts,0)
  const bestAverage = quiz.length ? Math.round(quiz.reduce((n,q)=>n+q.best_percent,0)/quiz.length) : null
  const featured = selectFeatured(candidates.map(x=>({publicAlias:x.alias,completedLevels:x.levels,featureOptIn:true,isMinor:false})))
  const next = COURSES.find(c=>!levels.includes(c.level))
  const percent = Math.round(levels.length / COURSES.length * 100)
  return <div className="academy-student mx-auto w-full min-w-0 max-w-6xl space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm text-primary">Espas elèv</p><h1 className="break-all text-3xl font-semibold">Bonjou, {user.alias}</h1></div>
      <div className="flex flex-wrap gap-2"><LiveBell role="student" initial={unread}/><form action={signOut}><Button variant="outline">Dekonekte</Button></form></div>
    </header>
    <section className="grid grid-cols-1 gap-2 rounded-2xl border border-primary/30 bg-card p-3 min-[380px]:grid-cols-2 lg:flex lg:flex-wrap"><Button asChild><Link href="/app/lms">Sant aprantisaj</Link></Button><Button asChild variant="outline"><Link href="/app/lms?tab=notifications">Notifikasyon ({unread??'—'})</Link></Button><Button asChild variant="outline"><Link href="/app/lms?tab=exam">Egzamen & sètifika</Link></Button><Button asChild variant="outline"><Link href="/app/lms?tab=calendar">Kalandriye kolektif</Link></Button></section>
    {notices.length>0&&<section className="space-y-3 rounded-2xl border border-primary/30 bg-card p-5"><h2 className="font-semibold text-primary">Anons akademi an</h2>{notices.map(n=><article key={n.id} className="border-t pt-3"><h3 className="font-medium break-words">{n.title}</h3><p className="text-sm whitespace-pre-wrap break-words">{n.body}</p></article>)}</section>}
    <section className="grid grid-cols-2 gap-2 md:grid-cols-4" aria-label="Rezime pwogrè">
      {[{label:'Nivo valide',value:levels.length+'/'+COURSES.length,icon:GraduationCap},{label:'Pwogrè',value:percent+'%',icon:BookOpen},{label:'Zetwal',value:levels.length+'/'+COURSES.length,icon:Star},{label:'Nivo kap vini',value:next ? String(next.level) : 'Fini',icon:CalendarDays}].map(({label,value,icon:Icon})=><div key={label} className="min-w-0 rounded-2xl border bg-card p-4"><Icon className="mb-2 size-5 text-primary" aria-hidden="true"/><p className="text-xs text-muted-foreground sm:text-sm">{label}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p></div>)}
    </section>
    <section className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:p-6">
      <p className="text-sm font-medium text-primary">{next ? 'Pwochen etap ou' : 'Tout nivo valide'}</p>
      <h2 className="text-xl font-semibold">{next ? next.title : 'Felisitasyon pou travay ou!'}</h2>
      <p className="text-sm text-muted-foreground">{next ? next.goal : 'Kontinye revize ak pratike san risk reyèl.'}</p>
      <div className="flex flex-wrap gap-2">{next && <><Button asChild><Link href={`/app/academy/${next.level}`}>Kontinye leson an</Link></Button><Button asChild variant="outline"><Link href={`/app/espace-eleve/${next.level}`}>Pran quiz la</Link></Button></>}<Button asChild variant="outline"><Link href="/app/calendar"><CalendarDays className="size-4"/> Kalandriye</Link></Button><Button asChild variant="outline"><Link href="/app/lab"><FlaskConical className="size-4"/> Trading Lab</Link></Button></div>
      <p className="text-xs text-muted-foreground">Kalandriye ak laboratwa rete sou aparèy sa a. Nivo valide ak rezilta quiz yo senkronize ak kont ou.</p>
    </section>
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div><h2 className="text-xl font-semibold">Rezilta quiz mwen</h2><p className="text-sm text-muted-foreground">Rezilta prive, korije epi anrejistre sou sèvè a.</p></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground">Kantite tantativ</p><p className="mt-1 text-2xl font-semibold tabular-nums">{attempts}</p></div>
        <div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground">Mwayèn pi bon nòt pa nivo</p><p className="mt-1 text-2xl font-semibold tabular-nums">{bestAverage===null?'—':bestAverage+'%'}</p></div>
      </div>
      {quiz.length ? <ul className="divide-y">{quiz.map(q=><li key={q.level} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><Link href={`/app/espace-eleve/${q.level}`} className="font-medium underline">Nivo {q.level} · {COURSES.find(c=>c.level===q.level)?.title}</Link><p className="text-xs text-muted-foreground">{q.attempts} tantativ · {new Intl.DateTimeFormat('fr-HT',{dateStyle:'medium',timeZone:'America/Port-au-Prince'}).format(new Date(q.last_attempt_at))}</p></div><div className="text-right text-sm"><p>Pi bon: <strong>{q.best_percent}%</strong></p><p className="text-muted-foreground">Dènye: {q.last_percent}%</p></div></li>)}</ul> : <p className="rounded-xl bg-muted p-3 text-sm">Ou poko pran quiz sou kont ou. Kòmanse ak premye nivo a.</p>}
      <p className="text-xs text-muted-foreground">Mwayèn sa a konte sèlman nivo ou te eseye yo. Li pa yon sètifika.</p>
    </section>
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
