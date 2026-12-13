import Link from 'next/link'
import { Button } from '@/components/ui/button'

const steps = [
  { title: 'Louvri akademi an', text: 'Pa gen enskripsyon. Mòd envite a sove pwogrè w sou telefòn ou.' },
  { title: 'Fè tès nivo a', text: '5 kesyon pou rekòmande nivo kote pou w kòmanse.' },
  { title: 'Aprann, pratike, revize', text: 'Leson → quiz → simulateur → jounal. Repete.' },
]

export function GetStarted() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:px-6">
        <h2 className="text-balance text-3xl font-semibold tracking-tight">Kòman pou kòmanse gratis</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
              <span className="font-mono text-sm text-primary">Etap {i + 1}</span>
              <span className="font-medium">{s.title}</span>
              <span className="text-sm leading-relaxed text-muted-foreground">{s.text}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/app/onboarding">Kòmanse aprann</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/app/academy">Eksplore akademi an</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
