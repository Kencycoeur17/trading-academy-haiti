import type { Metadata } from 'next'
import { LearningCalendar } from '@/components/calendar/learning-calendar'

export const metadata: Metadata = { title: 'Kalandriye aprantisaj' }

export default function LearningCalendarPage() {
  return <LearningCalendar />
}
