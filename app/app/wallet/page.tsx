import type { Metadata } from 'next'
import { Wallet } from '@/components/wallet/wallet'

export const metadata: Metadata = { title: 'Pòtfèy fiktif' }

export default function WalletPage() {
  return <Wallet />
}
