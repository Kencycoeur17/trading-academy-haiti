'use client'

import { CheckCircle2, X } from 'lucide-react'
import { dismissMigration, useStore } from '@/lib/store/store'

export function MigrationNotice() {
  const { migration } = useStore()
  if (!migration) return null
  return (
    <div role="status" className="flex items-start gap-3 rounded-xl border border-primary/40 bg-primary/10 p-4 text-sm">
      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
      <div className="flex-1 leading-relaxed">
        <p className="font-medium">Done vèsyon 1 ou yo transfere.</p>
        <p className="text-muted-foreground">
          {migration.details}
          {migration.cancelledOrders > 0 && ` ${migration.cancelledOrders} lòd limit an atant anile: kounye a lòd achte limit yo rezève lajan an davans.`}
        </p>
      </div>
      <button type="button" onClick={dismissMigration} aria-label="Fèmen" className="rounded p-1 hover:bg-accent">
        <X className="size-4" />
      </button>
    </div>
  )
}
