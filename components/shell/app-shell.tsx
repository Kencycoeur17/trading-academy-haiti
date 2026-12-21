'use client'
import {usePathname} from 'next/navigation'

import { createContext, useEffect, useState } from 'react'
import { initStore, useStore } from '@/lib/store/store'
import { Sidebar } from './sidebar'
import { MobileNav } from './mobile-nav'
import { AppHeader } from './app-header'
import { MigrationNotice } from './migration-notice'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export const ProfileContext=createContext('')
const COLLAPSE_KEY = 'ta-sidebar-collapsed'

export function AppShell({ children,profile }: {profile:string; children: React.ReactNode }) {
  const { status, persistent } = useStore()
  const serverDashboard = usePathname() === '/app/espace-eleve'
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    initStore(profile)
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === '1')
    } catch {}
  }, [profile])

  const toggle = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
      } catch {}
      return !c
    })
  }

  return (
    <div className="academy-shell flex min-w-0 min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Ale nan kontni an
      </a>
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className={cn('flex min-w-0 flex-1 flex-col transition-[padding] duration-200', collapsed ? 'lg:pl-16' : 'lg:pl-64')}>
        <AppHeader />
        <main id="main" className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col gap-6 px-3 sm:px-4 pb-28 pt-4 md:px-6 lg:pb-10">
          {!persistent && (
            <p role="status" className="rounded-lg border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-foreground">
              Navigatè a pa pèmèt sove done yo (mòd prive?). Pwogrè w ap pèdi lè ou fèmen paj la.
            </p>
          )}
          <MigrationNotice />
          {status === 'loading' && !serverDashboard ? <ShellSkeleton /> : <ProfileContext.Provider key={profile} value={profile}>{children}</ProfileContext.Provider>}
        </main>
      </div>
      <MobileNav />
    </div>
  )
}

function ShellSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Chajman">
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  )
}
