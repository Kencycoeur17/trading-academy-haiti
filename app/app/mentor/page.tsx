import {redirect} from 'next/navigation'
import {currentSession,studentLevels,studentQuizSummary} from '@/lib/cohort/server'
import {publishedCourses} from '@/lib/cohort/lms-server'
import {Mentor} from './mentor'
export default async function Page(){
 const user=await currentSession()
 if(!user?.student_id)redirect('/connexion')
 const id=user.student_id
 const [done,rows,courses]=await Promise.all([studentLevels(id),studentQuizSummary(id),publishedCourses().catch(()=>null)])
 return <Mentor done={done} rows={rows.map(({level,last_percent,attempts})=>({level,last_percent,attempts}))} extra={courses?.map(({content:c})=>({title:c.title,body:[c.goal,c.theory,c.demo].join(' '),href:'/app/kou-plus'}))??null}/>
}
