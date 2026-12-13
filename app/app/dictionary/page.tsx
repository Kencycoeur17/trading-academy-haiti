import type { Metadata } from 'next'
import { Dictionary } from '@/components/dictionary/dictionary'

export const metadata: Metadata = { title: 'Diksyonè' }

export default function DictionaryPage() {
  return <Dictionary />
}
