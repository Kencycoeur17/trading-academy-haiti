import {supplementaryCourses} from '@/lib/cohort/legacy-courses'
import {Supplementary} from '@/components/academy/supplementary'
export const metadata={title:'Kou konplemantè'}
export const dynamic='force-dynamic'
export default async function Page(){const courses=await supplementaryCourses().catch(()=>undefined);return <Supplementary courses={courses}/>}
