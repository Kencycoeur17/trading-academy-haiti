import Link from 'next/link'
import {currentSession,sql} from '@/lib/cohort/server'
import {Text} from '@/components/studio/language'

async function load(){
 const active=await sql()`WITH dates AS (
 SELECT student_id,day FROM academy_private.learning_days
 UNION ALL SELECT student_id,completed FROM academy_private.challenge_days
 UNION ALL SELECT student_id,(last_attempt_at AT TIME ZONE 'America/Port-au-Prince')::date FROM academy_private.academy_quiz_summary
 ), latest AS (SELECT student_id,max(day) AS last_day FROM dates GROUP BY student_id)
 SELECT s.invited_by IS NOT NULL AS invited,s.verified_at IS NOT NULL AND EXISTS(SELECT 1 FROM academy_private.academy_progress WHERE student_id=s.id) AS qualified,s.id,s.alias,s.first_name,s.email IS NOT NULL AND s.verified_at IS NULL AS pending,
 s.whatsapp, (now() AT TIME ZONE 'America/Port-au-Prince')::date-coalesce(last_day,(s.created_at AT TIME ZONE 'America/Port-au-Prince')::date) AS age,
 last_day IS NOT NULL AS started,
 (SELECT count(*)::int FROM academy_private.challenge_days c WHERE c.student_id=s.id) AS steps
 FROM academy_private.academy_students s LEFT JOIN latest l ON l.student_id=s.id WHERE s.active ORDER BY age DESC,s.id`
 const courses=await sql()`SELECT q.level,count(*)::int AS n,count(*) FILTER(WHERE p.student_id IS NULL)::int AS unfinished
 FROM academy_private.academy_quiz_summary q JOIN academy_private.academy_students s ON s.id=q.student_id AND s.active
 LEFT JOIN academy_private.academy_progress p ON p.student_id=q.student_id AND p.level=q.level
 GROUP BY q.level ORDER BY unfinished DESC,q.level`
 return {active,courses}
}
export async function Insights(){
 if((await currentSession())?.role!=='admin')return null
 const data=await load().catch(()=>null)
 if(!data)return <p role="alert">Swivi pa disponib · Suivi indisponible</p>
 const {active,courses}=data
 const waiting=active.filter(s=>s.pending)
 const inactive=active.filter(s=>s.age>=7)
 const invited=active.filter(s=>s.invited)
 const stats=[
 ['Sou envitasyon','Parrainages',invited.length],
 ['Envitasyon valide','Parrainages validés',invited.filter(s=>s.qualified).length],
 ['Aktif jodi a','Actifs aujourd’hui',active.filter(s=>s.started&&s.age===0).length],
 ['Imel pou verifye','E-mails à vérifier',waiting.length],
 ['San aktivite ≥ 7 jou','Inactifs ≥ 7 jours',inactive.length],
 ['San aktivite ≥ 30 jou','Inactifs ≥ 30 jours',inactive.filter(s=>s.age>=30).length],
 ['Defi kòmanse','Défis commencés',active.filter(s=>s.steps>0).length],
 ['Defi fini','Défis terminés',active.filter(s=>s.steps===30).length],
 ] as const
 return <section className="min-w-0 space-y-4 rounded-2xl border bg-card p-4">
 <h2 className="text-xl font-semibold"><Text ht="Swivi aprantisaj" fr="Suivi pédagogique"/></h2>
 <p className="text-sm text-muted-foreground"><Text ht="Kont aktif sèlman. Nou konte quiz verifye ak defi, dapre lè Ayiti. Si elèv la poko kòmanse, nou konte depi enskripsyon an." fr="Comptes actifs uniquement. Activité mesurée par les quiz vérifiés et le défi, en heure d’Haïti. Sans activité, le délai part de l’inscription."/></p>
 <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">{stats.map(([ht,fr,n])=><div key={ht} className="rounded-xl bg-muted/50 p-3 text-sm"><strong className="block text-2xl text-primary">{n}</strong><Text ht={ht} fr={fr}/></div>)}</div>
 <div className="grid gap-4 md:grid-cols-2"><div>
 <h3 className="font-semibold"><Text ht="Nivo eseye men ki poko valide" fr="Niveaux tentés sans validation"/></h3>
 {!courses.length&&<p className="mt-3 text-sm"><Text ht="Pa gen rezilta ankò." fr="Aucun résultat pour le moment."/></p>}
 {courses.map(c=><div key={c.level} className="mt-3 text-sm"><div className="flex justify-between"><Link className="underline" href={'/app/academy/'+c.level}><Text ht="Nivo" fr="Niveau"/> {c.level}</Link><span>{c.unfinished}/{c.n}</span></div><div className="mt-1 h-2 rounded bg-muted"><div className="h-full rounded bg-amber-400" style={{width:c.unfinished*100/c.n+'%'}}/></div></div>)}</div>
 <div className="min-w-0 space-y-3">{[inactive,waiting].map((items,i)=><details key={i} className="rounded-xl border p-3"><summary className="cursor-pointer text-sm font-semibold">{i?<Text ht="Imel pou verifye" fr="E-mails à vérifier"/>:<Text ht="Elèv pou akonpaye" fr="Élèves à accompagner"/>} · {items.length}</summary>
 <div className="max-h-64 overflow-auto">{items.map(s=><Link className="mt-2 block break-words border-t py-2 text-sm" key={s.id} href={'/academy-portal?tab=students&student='+s.id}>{s.first_name} {s.alias} · {s.age} <Text ht="jou" fr="jours"/> {s.whatsapp?'· WhatsApp':''} →</Link>)}</div></details>)}</div></div></section>
}
