import Link from 'next/link'
import { COURSES } from '@/lib/content'

export function Path() {
  return (
    <section id="pakou" className="border-b border-border bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:px-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-sm font-medium text-primary">Pakou aprantisaj</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight">8 nivo, soti nan lajan rive nan simulation.</h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">Chak nivo valide sèlman lè ou reyisi quiz la (80% pa defo). Pa gen validasyon otomatik.</p>
        </div>
        <ol className="grid gap-3 md:grid-cols-2">
          {COURSES.map((c) => (
            <li key={c.level}>
              <Link href={`/app/academy/${c.level}`} className="flex items-start gap-4 rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 font-mono font-semibold text-primary">{c.level}</span>
                <span className="flex flex-col gap-1">
                  <span className="font-medium">{c.title}</span>
                  <span className="text-sm text-muted-foreground">
                    {c.fr} · {c.en}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
