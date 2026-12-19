import Link from 'next/link'
import {LiveBell} from '@/components/cohort/live-bell'
import {currentSession} from '@/lib/cohort/server'
import {myLms,inbox,myAttendance} from '@/lib/cohort/lms-server'
import {Panel,Inbox,EventList} from '@/components/cohort/lms-panels'
import {Assessment,StartExam,PrintCertificate} from '@/components/cohort/lms-forms'
import {Button} from '@/components/ui/button'
export const metadata={title:'Sant aprantisaj',robots:{index:false,follow:false,nocache:true}}
export const dynamic='force-dynamic'
const labels:Record<string,string>={started:'Kòmanse',failed:'Pa reyisi',pending:'An atant validasyon admin',approved:'Valide',rejected:'Refize',revoked:'Sètifika retire'}
export default async function Page({searchParams}:{searchParams:Promise<{tab?:string}>}){
 const user=await currentSession().catch(()=>null)
 if(user?.role!=='student')return <Panel title="Espas aprantisaj prive"><Button asChild><Link href="/app/espace-eleve">Konekte ak PIN</Link></Button><Link className="block text-sm underline" href="/app/kou-plus">Kou gratis pou tout moun</Link></Panel>
 const data=await myLms().catch(()=>null),notices=await inbox().catch(()=>[])
 if(!data)return <p role="alert">Sant aprantisaj pa disponib.</p>
 const tab=(await searchParams).tab??'overview'
 const attendance=tab==='calendar'?await myAttendance().catch(()=>[]):[]
 return <div className="academy-student mx-auto w-full min-w-0 max-w-5xl space-y-5"><header className="no-print"><div className="flex justify-end"><LiveBell role="student" initial={notices.filter(n=>n.unread).length}/></div><h1 className="text-3xl font-semibold">Sant aprantisaj</h1><p className="text-muted-foreground">Pwomosyon, egzamen, sètifika ak notifikasyon.</p></header><nav className="no-print grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">{[['overview','Akèy'],['calendar','Kalandriye'],['exam','Egzamen & sètifika'],['notifications','Notifikasyon ('+notices.filter(n=>n.unread).length+')']].map(([id,label])=><Button key={id} variant={tab===id?'default':'outline'} asChild size="sm"><Link href={'/app/lms?tab='+id}>{label}</Link></Button>)}</nav>
 {tab==='overview'&&<><Panel title="Pwomosyon mwen">{data.group?<><p className="font-semibold">{data.group.name}</p><p>{data.group.starts_on} → {data.group.ends_on}</p></>:<p>Administratè a poko afekte w nan yon pwomosyon.</p>}</Panel><Panel title="Rezilta kou konplemantè" description="Nòt sou sèvè pa vèsyon kou. Yo pa ranplase 8 nivo obligatwa yo.">{data.practices.length?data.practices.map((p,i)=><article key={i} className="rounded-lg border p-3"><p className="font-medium">{p.title} · v{p.version}</p><p className="text-sm">{p.attempts} tantativ · Pi bon {p.best_percent}% · Dènye {p.last_percent}%</p></article>):<p className="text-sm text-muted-foreground">Poko gen quiz konplemantè anrejistre.</p>}</Panel><Panel title="Kontinye aprann"><Button asChild><Link href="/app/kou-plus">Nouvo kou ak quiz</Link></Button><Button variant="outline" asChild><Link href="/app/espace-eleve">Pwogrè mwen</Link></Button></Panel></>}
 {tab==='calendar'&&<Panel title="Kalandriye kolektif"><EventList events={data.events}/><h3 className="font-semibold">Prezans mwen</h3>{attendance.map((r,i)=><p key={i} className="rounded-lg border p-3 text-sm">{r.title} · {r.status==='present'?'Prezan':r.status==='absent'?'Absan':'Eskize'}</p>)}</Panel>}
 {tab==='notifications'&&<Inbox notices={notices}/>}
 {tab==='exam'&&<><Panel title="Gwo evalyasyon final" description="32 kesyon, 90 minit, 80% minimòm, 8 nivo valide. Nòt pratik 80% tou. Yon tantativ chak 24 èdtan. Se administratè ki valide pratik ak idantite anvan li bay sètifika. Egzamen sou entènèt pa sipèvize otomatikman.">{data.attempt?<Assessment key={data.attempt.id} id={data.attempt.id} questions={data.attempt.questions} expiresAt={data.attempt.expiresAt}/>:data.pendingMail?<Link className="underline" href="/app/espace-eleve">Verifye imel ou anvan egzamen an · Vérifie ton e-mail pour accéder à l’examen</Link>:data.eligible&&!data.exams.some(e=>['pending','approved'].includes(e.status))?<StartExam/>:<p>{data.eligible?'Gen yon evalyasyon an atant oswa deja valide.':'Valide 8 nivo prensipal yo anvan egzamen an.'}</p>}</Panel><Panel title="Istwa egzamen">{data.exams.map(e=><article key={e.id} className="rounded-xl border p-4 space-y-2"><p className="font-semibold">{labels[e.status]??e.status}</p><p className="text-sm">{e.score===null?'Poko soumèt':e.score+'/'+e.total+' · '+Math.floor(e.score*100/e.total)+'%'}</p>{e.review_note&&<p className="text-sm">{e.review_note}</p>}{e.status==='approved'&&e.certificate_id&&<Button asChild><Link href={'/app/lms/certificate/'+e.certificate_id}>Wè sètifika mwen</Link></Button>}</article>)}</Panel></>}
 </div>
}
