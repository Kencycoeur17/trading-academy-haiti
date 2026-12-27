import {revalidatePath} from 'next/cache'
import {redirect} from 'next/navigation'
import {sql,currentSession} from '@/lib/cohort/server'
import {digest} from '@/lib/cohort/member'
import {weeklyPoints,ranked} from '@/lib/cohort/member-score'
import {Board} from './board'

async function consent(data:FormData){
 'use server'
 const u=await currentSession()
 if(!u?.student_id||u.role!=='student')redirect('/connexion')
 const enable=data.get('mode')==='join'
 if(enable&&data.get('adult')!=='on')return
 await sql()`UPDATE academy_private.academy_students SET ranking_opt_in=${enable} WHERE id=${u.student_id} AND active AND (NOT ${enable}::boolean OR verified_at IS NOT NULL)`
 revalidatePath('/app/klasman')
}
export default async function Page(){
 const u=await currentSession()
 if(!u?.student_id)redirect('/connexion')
 const rows=await sql()`WITH period AS (SELECT date_trunc('week',now() AT TIME ZONE 'America/Port-au-Prince')::date AS monday)
 SELECT s.id, s.ranking_opt_in, s.verified_at IS NOT NULL AS verified, monday::text AS start,(monday+6)::text AS finish,
 (SELECT count(*)::int FROM academy_private.learning_days WHERE student_id=s.id AND day BETWEEN monday AND monday+6) AS quiz,
 (SELECT count(*)::int FROM academy_private.challenge_days WHERE student_id=s.id AND completed BETWEEN monday AND monday+6) AS challenge,
 (SELECT count(*)::int FROM academy_private.academy_progress WHERE student_id=s.id AND (completed_at AT TIME ZONE 'America/Port-au-Prince')::date BETWEEN monday AND monday+6) AS levels
 FROM academy_private.academy_students s CROSS JOIN period WHERE s.active AND (s.id=${u.student_id} OR (s.ranking_opt_in AND s.verified_at IS NOT NULL))`
 const scores=rows.map(r=>({mine:r.id===u.student_id,name:'TA · '+digest('board:'+r.start+':'+r.id).slice(0,10).toUpperCase(),points:weeklyPoints(r.quiz,r.challenge,r.levels),joined:!!(r.ranking_opt_in&&r.verified),verified:!!r.verified}))
 const me=scores.find(s=>s.mine)
 if(!me)redirect('/connexion')
 const list=ranked(scores.filter(s=>s.joined))
 return <Board me={me} start={rows[0].start} finish={rows[0].finish} entries={list.filter((s,i)=>i<10||s.mine)} consent={consent}/>
}
