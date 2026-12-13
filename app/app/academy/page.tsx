import type { Metadata } from 'next'
import { AcademyList } from '@/components/academy/academy-list'

export const metadata: Metadata = { title: 'Akademi' }

export default function AcademyPage() {
  return <AcademyList />
}
