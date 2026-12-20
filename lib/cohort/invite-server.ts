import {sql,currentSession} from './server'
import {inviteXp} from './invite'
export async function myInvitations(){
 const s=await currentSession()
 if(!s?.student_id||s.role!=='student')return null
 const [r]=await sql()`SELECT me.invite_code,me.verified_at IS NOT NULL AS verified,me.invited_by IS NOT NULL AS invited,
 (me.invited_by IS NOT NULL AND me.verified_at IS NOT NULL AND EXISTS(SELECT 1 FROM academy_private.academy_progress WHERE student_id=me.id)) AS welcome,
 count(child.id)::int AS total,
 (count(child.id) FILTER(WHERE child.verified_at IS NOT NULL AND EXISTS(SELECT 1 FROM academy_private.academy_progress WHERE student_id=child.id)))::int AS qualified
 FROM academy_private.academy_students me LEFT JOIN academy_private.academy_students child ON child.invited_by=me.id AND child.active
 WHERE me.id=${s.student_id} AND me.active GROUP BY me.id`
 if(!r)return null
 return {code:r.verified?r.invite_code:null,total:Number(r.total),qualified:Number(r.qualified),invited:!!r.invited,welcome:!!r.welcome,xp:inviteXp(r.qualified,r.welcome)}
}
