import type { Metadata } from 'next'
import { TradingLab } from '@/components/lab/trading-lab'

export const metadata: Metadata = { title: 'Trading Lab' }

export default function LabPage() {
  return <TradingLab />
}
