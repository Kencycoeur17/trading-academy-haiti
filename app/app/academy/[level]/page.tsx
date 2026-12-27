import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { COURSES } from '@/lib/content'
import {PublicLesson} from '@/components/academy/public-catalog'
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
  return <PublicLesson level={n} />
}
