import Link from 'next/link'
import { Button } from '@/components/ui/button'

const steps = [
  { title: 'Kòmanse ak Nivo 0', text: 'Aprann jere bidjè w. Ou pa bezwen kreye kont.' },
  { title: 'Fè egzèsis la ak quiz la', text: 'Pratike sou papye, epi verifye sa w konprann.' },
  { title: 'Kontinye ak Nivo 1', text: 'Dekouvri baz mache yo anvan ou pratike ak lajan fiktif nan lab la.' },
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
            <Link href="/app/academy/0">Kòmanse aprann</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/app/onboarding">Fè tès nivo a (opsyonèl)</Link>
          </Button>
          <Button asChild size="lg" variant="outline"><Link href="/app/enskripsyon">Kreye kont gratis</Link></Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/app/espace-eleve">Konekte ak PIN mwen</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
