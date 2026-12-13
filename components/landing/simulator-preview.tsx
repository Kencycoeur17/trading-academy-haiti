import Link from 'next/link'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SCENARIO_LIST } from '@/lib/engine/scenarios'

const features = [
  'Grafik chandèl ak liy, zoom ak deplasman',
  'EMA 9/20/50/200, RSI ak MACD',
  'Lòd Market ak Limit, Stop Loss, Take Profit',
  'Frè, spread ak slippage simile',
  'Lòd limit rezève lajan an — pa gen balans negatif',
  'Market Replay: chak bougi parèt youn apre lòt, san gade lavni',
]

export function SimulatorPreview() {
  return (
    <section id="simulateur" className="border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:px-6">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-medium text-primary">Trading Lab</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight">Pratike ak 10 000 HTG fiktif.</h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Yon tèminal edikatif ki respekte règ egzekisyon yo. Ou ka fè erè, revize jounal ou, epi rekòmanse — san pèdi anyen.
          </p>
          <ul className="flex flex-col gap-2">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm leading-relaxed">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> {f}
              </li>
            ))}
          </ul>
          <Button asChild className="w-fit">
            <Link href="/app/lab">Eseye simulateur a</Link>
          </Button>
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">8 senaryo pedagojik</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {SCENARIO_LIST.map((s) => (
              <li key={s.id} className="flex flex-col gap-1 rounded-lg border border-border bg-card p-3">
                <span className="text-sm font-medium">{s.label}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">{s.description}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
