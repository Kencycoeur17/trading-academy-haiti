import {sql,type studentQuizSummary,type featuredStudents,type announcements} from './server'
import {readOnceMore} from './read'
type Overview={
 first_name:string|null;last_name:string|null;email:string|null;whatsapp:boolean;verified:boolean;phone:string|null;short_pin:boolean
 challenge:number;days:string[];levels:number[];qualified:number;welcome:boolean
 quiz:Awaited<ReturnType<typeof studentQuizSummary>>
 candidates:Awaited<ReturnType<typeof featuredStudents>>
 notices:Awaited<ReturnType<typeof announcements>>
}
export async function dashboard(id:string){
 const [row]=await readOnceMore(()=>sql()<Overview[]>`
 SELECT s.first_name,s.last_name,s.email,s.whatsapp,s.verified_at IS NOT NULL AS verified,s.phone,s.short_pin,
 (SELECT count(*)::int FROM academy_private.challenge_days WHERE student_id=s.id) AS challenge,
 ARRAY(SELECT day::text FROM academy_private.learning_days WHERE student_id=s.id ORDER BY day) AS days,
 ARRAY(SELECT level::int FROM academy_private.academy_progress WHERE student_id=s.id ORDER BY level) AS levels,
 s.invited_by IS NOT NULL AND s.verified_at IS NOT NULL AND EXISTS(SELECT FROM academy_private.academy_progress WHERE student_id=s.id) AS welcome,
 (SELECT count(*)::int FROM academy_private.academy_students c WHERE c.invited_by=s.id AND c.active AND c.verified_at IS NOT NULL AND EXISTS(SELECT FROM academy_private.academy_progress WHERE student_id=c.id)) AS qualified,
 COALESCE((SELECT jsonb_agg(q) FROM (SELECT level,attempts,best_percent,last_percent,last_attempt_at::text FROM academy_private.academy_quiz_summary WHERE student_id=s.id ORDER BY last_attempt_at DESC) q),'[]') AS quiz,
 COALESCE((SELECT jsonb_agg(f) FROM (SELECT a.alias,array_agg(p.level ORDER BY p.level) AS levels FROM academy_private.academy_students a JOIN academy_private.academy_progress p ON p.student_id=a.id WHERE a.active AND a.adult_confirmed AND a.feature_opt_in GROUP BY a.id HAVING count(*)>=2 ORDER BY count(*) DESC,lower(a.alias),a.id LIMIT 12) f),'[]') AS candidates,
 COALESCE((SELECT jsonb_agg(n) FROM (SELECT id,title,body,created_at::text FROM academy_private.academy_announcements WHERE archived_at IS NULL ORDER BY created_at DESC LIMIT 5) n),'[]') AS notices
 FROM academy_private.academy_students s WHERE s.id=${id} AND s.active`)
 return row
}
