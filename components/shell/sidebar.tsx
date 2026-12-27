'use client'
import {Label,Text} from '@/components/studio/language'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { GROUP_LABELS, NAV, isActive, type NavItem } from '@/lib/nav'
import { cn } from '@/lib/utils'

const groups = Object.keys(GROUP_LABELS) as NavItem['group'][]

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname()
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 lg:flex',
        collapsed ? 'w-16' : 'w-64',
      )}
      aria-label="Navigasyon prensipal"
    >
      <div className={cn('flex h-16 items-center border-b border-sidebar-border', collapsed ? 'justify-center' : 'px-4')}>
        <Link href="/" aria-label="Paj akèy Trading Academy Haïti">
          <Logo compact={collapsed} />
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-4 overflow-y-auto py-4">
        {groups.map((g) => (
          <div key={g} className="flex flex-col gap-1 px-2">
            {!collapsed && <p className="px-3 pb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground"><Label value={GROUP_LABELS[g]}/></p>}
            {NAV.filter((n) => n.group === g).map((item) => {
              const active = isActive(pathname, item.href)
              const link = (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex h-10 items-center gap-3 rounded-lg text-sm transition-colors',
                    collapsed ? 'justify-center' : 'px-3',
                    active ? 'bg-sidebar-accent font-medium text-sidebar-primary' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground',
                  )}
                >
                  <item.icon className="size-5 shrink-0" aria-hidden="true" />
                  {collapsed ? <span className="sr-only"><Label value={item.label}/></span> : <span className="truncate"><Label value={item.label}/></span>}
                </Link>
              )
              return collapsed ? (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right"><Label value={item.label}/></TooltipContent>
                </Tooltip>
              ) : (
                link
              )
            })}
          </div>
        ))}
      </nav>
      <button
        type="button"
        onClick={onToggle}
        className={cn('flex h-12 items-center gap-3 border-t border-sidebar-border text-sm text-muted-foreground hover:text-foreground', collapsed ? 'justify-center' : 'px-5')}
        aria-label={collapsed ? 'Louvri ba lateral la' : 'Ratresi ba lateral la'}
      >
        {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
        {!collapsed && <span>Ratresi</span>}
      </button>
    </aside>
  )
}
