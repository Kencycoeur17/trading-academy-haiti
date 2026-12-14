import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { COURSES } from '@/lib/content'
import {coreCourse} from '@/lib/cohort/legacy-courses'
import { Lesson } from '@/components/academy/lesson'

export const dynamic='force-dynamic'
export function generateStaticParams() {
  return COURSES.map((c) => ({ level: String(c.level) }))
}

export async function generateMetadata({ params }: { params: Promise<{ level: string }> }): Promise<Metadata> {
  const { level } = await params
  const c = COURSES[Number(level)]
  return { title: c ? `Nivo ${c.level}: ${c.title}` : 'Leson' }
}

export default async function LessonPage({ params }: { params: Promise<{ level: string }> }) {
  const { level } = await params
  const n = Number(level)
  if (!Number.isInteger(n) || !COURSES[n]) notFound()
  const published=await coreCourse(n).catch(()=>null)
  return <Lesson level={n} course={published?.course} />
}
