import type { Metadata } from 'next'
import { RiskCalculator } from '@/components/risk/risk-calculator'

export const metadata: Metadata = { title: 'Kalkilatris risk' }

export default function RiskPage() {
  return <RiskCalculator />
}
