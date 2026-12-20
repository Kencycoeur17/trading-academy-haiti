import {sql} from '@/lib/cohort/server'
import {redirect} from 'next/navigation'
import {dailyPractice} from '@/lib/daily'
import {myInvitations} from '@/lib/cohort/invite-server'
import {Missions} from '@/components/cohort/missions'
import {VerifyPanel,Account} from '@/components/cohort/registration-form'
import {LearningPlan,Notebook} from '@/components/studio/learning-plan'
import {Text} from '@/components/studio/language'
import {guides} from '@/lib/content/french'
import {Label} from '@/components/studio/language'
import {StudyPath} from '@/components/studio/path'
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

export default async function StudentSpace({searchParams}:{searchParams:Promise<{mail?:string}>}) {
  const user=await currentSession()
  if(!user)redirect('/connexion')
  if(!user.student_id||user.role!=='student')redirect('/academy-portal')
  const [profile]=await sql()`SELECT first_name,last_name,email,whatsapp,verified_at,phone,short_pin FROM academy_private.academy_students WHERE id=${user.student_id}`
  const invites=await myInvitations().catch(()=>null)
  const [challenge]=await sql()`SELECT count(*)::int n FROM academy_private.challenge_days WHERE student_id=${user.student_id}`
  const days=await sql()<{day:string}[]>`SELECT day::text FROM academy_private.learning_days WHERE student_id=${user.student_id}`
  const mail=(await searchParams).mail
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
      <div><p className="text-sm text-primary"><Text ht="Espas elèv" fr="Espace élève"/></p><h1 className="break-all text-3xl font-semibold"><Text ht="Bonjou," fr="Bonjour,"/> {profile.first_name||user.alias}</h1></div>
      <div className="flex flex-wrap gap-2"><LiveBell role="student" initial={unread}/><form action={signOut}><Button variant="outline"><Text ht="Dekonekte" fr="Déconnexion"/></Button></form></div>
    </header>
    <Link href="/app/mentor" className="rounded-2xl border border-primary/40 bg-primary/10 p-4 font-semibold text-primary">Trading Mentor · <Text ht="Poze yon kesyon oswa revize" fr="Poser une question ou réviser"/> →</Link>
    <Link className="flex flex-wrap justify-between gap-2 rounded-xl border bg-card p-4 font-semibold" href="/app/envite"><Text ht="Envite zanmi w" fr="Inviter mes amis"/><span className="text-primary">{invites?invites.xp+' XP':''} →</span></Link>
    <Missions bonus={invites?.xp??0} completed={challenge.n} levels={levels} days={days.map(d=>d.day)} today={dailyPractice(new Date()).local} attempted={quiz.length} perfect={quiz.filter(q=>q.best_percent===100).length}/>
    {!profile.phone?<details><summary className="text-primary cursor-pointer">Konplete pwofil mwen · Nom et téléphone</summary><Account register upgrade/></details>:<>
    <VerifyPanel alias={user.alias??''} email={profile.email} verified={!!profile.verified_at} whatsapp={profile.whatsapp} fullname={profile.first_name+' '+profile.last_name} mail={mail}/>
    {!profile.short_pin&&<Account register upgrade/>}</>}
    <LearningPlan done={levels} account results={quiz.map(({level,last_percent,last_attempt_at,attempts})=>({level,last_percent,last_attempt_at,attempts}))}/>
    <Notebook/>

    <section className="grid grid-cols-1 gap-2 rounded-2xl border border-primary/30 bg-card p-3 min-[380px]:grid-cols-2 lg:flex lg:flex-wrap"><Button asChild><Link href="/app/mesaj"><Text ht="Poze yon kesyon" fr="Poser une question"/></Link></Button><Button asChild variant="outline"><Link href="/app/mesaj?status=done"><Text ht="Repons mwen" fr="Mes réponses"/></Link></Button><Button asChild><Link href="/app/lms"><Text ht="Sant aprantisaj" fr="Centre de formation"/></Link></Button><Button asChild variant="outline"><Link href="/app/lms?tab=notifications"><Text ht="Notifikasyon (" fr="Notifications ("/>{unread??'—'})</Link></Button><Button asChild variant="outline"><Link href="/app/lms?tab=exam"><Text ht="Egzamen & sètifika" fr="Examens et certificats"/></Link></Button><Button asChild variant="outline"><Link href="/app/lms?tab=calendar"><Text ht="Kalandriye kolektif" fr="Calendrier collectif"/></Link></Button></section>
    {notices.length>0&&<section className="space-y-3 rounded-2xl border border-primary/30 bg-card p-5"><h2 className="font-semibold text-primary"><Text ht="Anons akademi an" fr="Annonces"/></h2>{notices.map(n=><article key={n.id} className="border-t pt-3"><h3 className="font-medium break-words">{n.title}</h3><p className="text-sm whitespace-pre-wrap break-words">{n.body}</p></article>)}</section>}
    <section className="grid grid-cols-2 gap-2 md:grid-cols-4" aria-label="Rezime pwogrè">
      {[{label:'Nivo valide',value:levels.length+'/'+COURSES.length,icon:GraduationCap},{label:'Pwogrè',value:percent+'%',icon:BookOpen},{label:'Zetwal',value:levels.length+'/'+COURSES.length,icon:Star},{label:'Nivo kap vini',value:next ? String(next.level) : 'Fini',icon:CalendarDays}].map(({label,value,icon:Icon})=><div key={label} className="min-w-0 rounded-2xl border bg-card p-4"><Icon className="mb-2 size-5 text-primary" aria-hidden="true"/><p className="text-xs text-muted-foreground sm:text-sm"><Label value={label}/></p><p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p></div>)}
    </section>
    <section className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:p-6">
      <p className="text-sm font-medium text-primary"><Text ht={next?"Pwochen etap ou":"Tout nivo valide"} fr={next?"Prochaine étape":"Tous les niveaux validés"}/></p>
      <h2 className="text-xl font-semibold">{next ? <Text ht={next.title} fr={next.fr}/> : 'Felisitasyon pou travay ou!'}</h2>
      <p className="text-sm text-muted-foreground">{next ? <Text ht={next.goal} fr={guides[next.level][0]}/> : 'Kontinye revize ak pratike san risk reyèl.'}</p>
      <div className="flex flex-wrap gap-2">{next && <><Button asChild><Link href={`/app/academy/${next.level}`}><Text ht="Kontinye leson an" fr="Continuer la leçon"/></Link></Button><Button asChild variant="outline"><Link href={`/app/espace-eleve/${next.level}`}><Text ht="Pran quiz la" fr="Passer le quiz"/></Link></Button></>}<Button asChild variant="outline"><Link href="/app/calendar"><CalendarDays className="size-4"/> Kalandriye</Link></Button><Button asChild variant="outline"><Link href="/app/lab"><FlaskConical className="size-4"/> Trading Lab</Link></Button></div>
      <p className="text-xs text-muted-foreground"><Text ht="Kalandriye ak laboratwa rete sou aparèy sa a. Nivo valide ak rezilta quiz yo senkronize ak kont ou." fr="Le calendrier et le laboratoire restent sur cet appareil. Les niveaux et quiz vérifiés sont synchronisés avec le compte."/></p>
    </section>
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div><h2 className="text-xl font-semibold"><Text ht="Rezilta quiz mwen" fr="Mes résultats"/></h2><p className="text-sm text-muted-foreground"><Text ht="Rezilta prive, korije epi anrejistre sou sèvè a." fr="Résultats privés corrigés et enregistrés sur le serveur."/></p></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground"><Text ht="Kantite tantativ" fr="Tentatives"/></p><p className="mt-1 text-2xl font-semibold tabular-nums">{attempts}</p></div>
        <div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground"><Text ht="Mwayèn pi bon nòt pa nivo" fr="Moyenne des meilleures notes par niveau"/></p><p className="mt-1 text-2xl font-semibold tabular-nums">{bestAverage===null?'—':bestAverage+'%'}</p></div>
      </div>
      {quiz.length ? <ul className="divide-y">{quiz.map(q=><li key={q.level} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><Link href={`/app/espace-eleve/${q.level}`} className="font-medium underline">Nivo {q.level} · {COURSES.find(c=>c.level===q.level)?.title}</Link><p className="text-xs text-muted-foreground">{q.attempts} tantativ · {new Intl.DateTimeFormat('fr-HT',{dateStyle:'medium',timeZone:'America/Port-au-Prince'}).format(new Date(q.last_attempt_at))}</p></div><div className="text-right text-sm"><p>Pi bon: <strong>{q.best_percent}%</strong></p><p className="text-muted-foreground">Dènye: {q.last_percent}%</p></div></li>)}</ul> : <p className="rounded-xl bg-muted p-3 text-sm"><Text ht="Ou poko pran quiz sou kont ou. Kòmanse ak premye nivo a." fr="Aucun quiz réalisé sur ton compte. Commence au premier niveau."/></p>}
      <p className="text-xs text-muted-foreground"><Text ht="Mwayèn sa a konte sèlman nivo ou te eseye yo. Li pa yon sètifika." fr="Cette moyenne porte sur les niveaux tentés et ne vaut pas certificat."/></p>
    </section>
    <StudyPath level={next?.level??-1}/>
    <Recognition completedLevels={levels} featured={featured}/>
    {user.adult_confirmed && normalizePublicAlias(user.alias ?? '') && <form action={featureConsent} className="space-y-3 rounded-xl border p-4">
      <label className="flex gap-2 text-sm"><input type="checkbox" name="allow" defaultChecked={user.feature_opt_in ?? false}/> Mwen dakò lòt elèv ki konekte ka wè psedonim mwen ak zetwal mwen.</label>
      <Button variant="outline" size="sm">Sove chwa mwen</Button>
    </form>}
    <section className="space-y-3"><h2 className="text-xl font-semibold"><Text ht="Valide nivo ou yo" fr="Valider tes niveaux"/></h2>
      <p className="text-sm text-muted-foreground"><Text ht="Quiz sa yo bezwen entènèt. Pwogrè kòm envite pa antre otomatikman nan kont lan." fr="Ces quiz nécessitent Internet. Les progrès en mode invité restent locaux."/></p>
      <ul className="grid gap-3 sm:grid-cols-2">{COURSES.map(c=><li key={c.level} className="rounded-xl border p-4">
        <Link href={`/app/espace-eleve/${c.level}`} className="block rounded-sm focus-visible:outline-2">
          <span className="block text-sm text-primary">Nivo {c.level} · {levels.includes(c.level) ? 'Valide' : 'Pou valide'}</span>
          <span className="font-semibold"><Text ht={c.title} fr={c.fr}/></span>
        </Link>
      </li>)}</ul>
    </section>
  </div>
}
