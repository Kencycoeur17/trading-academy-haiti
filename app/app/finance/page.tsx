import type { Metadata } from 'next'
import { FinancialSchool } from '@/components/finance/financial-school'

export const metadata: Metadata = { title: 'Lekòl finans' }

export default function FinancePage() {
  return <FinancialSchool />
}
