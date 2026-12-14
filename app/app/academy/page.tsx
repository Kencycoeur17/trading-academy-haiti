import type { Metadata } from 'next'
import {coreCourse} from '@/lib/cohort/legacy-courses'
import { AcademyList } from '@/components/academy/academy-list'

export const metadata: Metadata = { title: 'Akademi' }

export const dynamic='force-dynamic'
export default async function AcademyPage() {
  const courses=await Promise.all(Array.from({length:8},(_,i)=>coreCourse(i).then(r=>r.course))).catch(()=>undefined)
  return <AcademyList courses={courses} />
}
