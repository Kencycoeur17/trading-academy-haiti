import type { Metadata } from 'next'
import { BacktestLab } from '@/components/backtest/backtest-lab'

export const metadata: Metadata = { title: 'Backtesting' }

export default function BacktestPage() {
  return <BacktestLab />
}
