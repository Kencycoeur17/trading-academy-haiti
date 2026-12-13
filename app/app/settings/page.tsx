import type { Metadata } from 'next'
import { Settings } from '@/components/settings/settings'

export const metadata: Metadata = { title: 'Paramèt' }

export default function SettingsPage() {
  return <Settings />
}
