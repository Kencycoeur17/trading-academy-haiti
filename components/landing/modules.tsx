import Link from 'next/link'
import { NAV } from '@/lib/nav'

export function Modules() {
  const items = NAV.filter((n) => n.href !== '/app' && n.group !== 'account')
  return (
    <section className="border-b border-border bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:px-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-sm font-medium text-primary">Modil yo</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight">Tout zouti yo nan yon sèl kote.</h2>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((m) => (
            <li key={m.href}>
              <Link href={m.href} className="flex h-full flex-col gap-3 rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary">
                <m.icon className="size-5 text-primary" aria-hidden="true" />
                <span className="text-sm font-medium">{m.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
