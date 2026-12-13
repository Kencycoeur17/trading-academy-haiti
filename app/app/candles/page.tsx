import type { Metadata } from 'next'
import { CandleLab } from '@/components/candles/candle-lab'

export const metadata: Metadata = { title: 'Laboratwa chandèl' }

export default function CandlesPage() {
  return <CandleLab />
}
