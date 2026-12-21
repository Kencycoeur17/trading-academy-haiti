'use client'
import {Label,Text} from '@/components/studio/language'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { LayoutGrid } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { GROUP_LABELS, MOBILE_PRIMARY, NAV, isActive, type NavItem } from '@/lib/nav'
import { cn } from '@/lib/utils'

export function MobileNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const primary = MOBILE_PRIMARY.map((h) => NAV.find((n) => n.href === h)!)
  const secondaryActive = !primary.some((p) => isActive(pathname, p.href))

  return (
    <>
      <nav aria-label="Navigasyon mobil" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="grid grid-cols-5">
          {primary.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  aria-current={active ? 'page' : undefined}
                  className={cn('flex h-16 flex-col items-center justify-center gap-1 text-xs', active ? 'font-medium text-primary' : 'text-muted-foreground')}
                >
                  <item.icon className="size-5" aria-hidden="true" />
                  <Label value={item.short}/>
                </Link>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              className={cn('flex h-16 w-full flex-col items-center justify-center gap-1 text-xs', secondaryActive ? 'font-medium text-primary' : 'text-muted-foreground')}
            >
              <LayoutGrid className="size-5" aria-hidden="true" />
              <Text ht="Plis" fr="Plus"/>
            </button>
          </li>
        </ul>
      </nav>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>Tout modil yo</SheetTitle>
            <SheetDescription>Chwazi kote ou vle ale.</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-6">
            {(Object.keys(GROUP_LABELS) as NavItem['group'][]).map((g) => (
              <div key={g} className="flex flex-col gap-2">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground"><Label value={GROUP_LABELS[g]}/></p>
                <div className="grid grid-cols-3 gap-2">
                  {NAV.filter((n) => n.group === g).map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                  prefetch={false}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border p-2 text-center text-xs',
                        isActive(pathname, item.href) ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card',
                      )}
                    >
                      <item.icon className="size-5" aria-hidden="true" />
                      <Label value={item.label}/>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
