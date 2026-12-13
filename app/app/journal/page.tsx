import type { Metadata } from 'next'
import { Journal } from '@/components/journal/journal'

export const metadata: Metadata = { title: 'Jounal' }

export default function JournalPage() {
  return <Journal />
}
