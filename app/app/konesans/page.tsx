import {withDeadline} from '@/lib/cohort/deadline'
import {currentSession} from '@/lib/cohort/server'
import {supplementaryCourses} from '@/lib/cohort/legacy-courses'
import {Supplementary} from '@/components/academy/supplementary'
export const metadata={title:'Kou konplemantè'}
export const dynamic='force-dynamic'
export default async function Page(){const [courses,user]=await Promise.all([withDeadline(supplementaryCourses(),2500).catch(()=>undefined),withDeadline(currentSession(),2500).catch(()=>null)]);return <Supplementary courses={courses} student={user?.role==='student'}/>}
