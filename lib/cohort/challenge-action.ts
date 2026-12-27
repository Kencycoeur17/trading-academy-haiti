'use server'
import {currentSession,sql} from './server'
import {lesson} from './challenge'
import {revalidatePath} from 'next/cache'
export async function finishDay(_:string,data:FormData){
 const user=await currentSession()
 if(!user?.student_id)return 'session'
 const day=Number(data.get('day'))
 if(!Number.isInteger(day)||day<1||day>30)return 'refresh'
 if(!lesson(day,false).questions.every((q,i)=>data.get('q'+i)===String(q.answer)))return 'retry'
 try{
 const result=await sql()`INSERT INTO academy_private.challenge_days(student_id,step)
 SELECT ${user.student_id}::uuid,${day}::int WHERE (SELECT count(*) FROM academy_private.challenge_days WHERE student_id=${user.student_id})=${day-1}
 ON CONFLICT DO NOTHING RETURNING step`
 revalidatePath('/app/espace-eleve')
 return result.length?'done':'refresh'
 }catch{return 'error'}
}
