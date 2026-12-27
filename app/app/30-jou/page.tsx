import {currentSession,sql} from '@/lib/cohort/server'
import {Challenge} from '@/components/cohort/challenge'
import {redirect} from 'next/navigation'
export default async function Page(){
 const user=await currentSession()
 if(!user?.student_id)redirect('/connexion')
 const [row]=await sql()`SELECT count(*)::int n, max(completed)=(now() AT TIME ZONE 'America/Port-au-Prince')::date today FROM academy_private.challenge_days WHERE student_id=${user.student_id}`
 return <Challenge completed={row.n} today={!!row.today}/>
}
