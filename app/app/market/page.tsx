import type { Metadata } from 'next'
import { MarketWatch } from '@/components/market/market-watch'

export const metadata: Metadata = { title: 'Market Watch' }

export default function MarketPage() {
  return <MarketWatch />
}
