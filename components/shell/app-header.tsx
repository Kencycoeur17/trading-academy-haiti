'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Logo } from '@/components/brand/logo'
import { NAV, isActive } from '@/lib/nav'
import { GlobalSearch } from './global-search'
import { NetworkStatus } from './network-status'
import { ThemeToggle } from './theme-toggle'
import { Notifications } from './notifications'
import { InstallButton } from './install-button'

export function AppHeader() {
  const pathname = usePathname()
  const current = [...NAV].reverse().find((n) => isActive(pathname, n.href))
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur md:px-6">
      <Link href="/" className="lg:hidden" aria-label="Paj akèy">
        <Logo compact />
      </Link>
      <p className="hidden truncate text-sm font-medium md:block">{current?.label ?? 'Trading Academy Haïti'}</p>
      <span className="rounded-full border border-gold/50 bg-gold/10 px-2 py-0.5 text-xs font-medium text-gold">Lajan fiktif</span>
      <div className="ml-auto flex items-center gap-1">
        <GlobalSearch />
        <NetworkStatus />
        <Notifications />
        <InstallButton />
        <ThemeToggle />
      </div>
    </header>
  )
}
