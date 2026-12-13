import { cn } from '@/lib/utils'

/** Vector mark: three candles rising inside a shield — learning with protection. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8', className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <g className="fill-primary-foreground">
        <rect x="7.5" y="15" width="4" height="8" rx="1" />
        <rect x="9" y="12" width="1" height="13" rx="0.5" />
        <rect x="14" y="11" width="4" height="10" rx="1" />
        <rect x="15.5" y="8" width="1" height="15" rx="0.5" />
        <rect x="20.5" y="7" width="4" height="11" rx="1" />
        <rect x="22" y="5" width="1" height="15" rx="0.5" />
      </g>
    </svg>
  )
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">Trading Academy Haïti</span>
          <span className="text-[11px] text-muted-foreground">Powered by Braintechken</span>
        </span>
      )}
    </span>
  )
}
