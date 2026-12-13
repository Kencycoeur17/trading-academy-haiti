import { SCENARIOS } from '@/lib/engine/scenarios'
import { cn } from '@/lib/utils'

/** Hero visual: the real "mix" exercise series from the simulator, drawn with plain divs (no chart library on the landing page). */
export function CandleStrip() {
  const s = SCENARIOS.mix
  const cs = s.candles.slice(s.startTick, s.startTick + 24)
  const hi = Math.max(...cs.map((c) => c.high))
  const lo = Math.min(...cs.map((c) => c.low))
  const y = (v: number) => ((hi - v) / (hi - lo)) * 100
  const last = cs[cs.length - 1]

  return (
    <figure className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 md:p-6">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-muted-foreground">TAH/HTG · 1H · senaryo fiktif</span>
        <span className="rounded bg-gold/15 px-2 py-0.5 font-medium text-gold">Virtual Funds</span>
      </div>
      <div className="relative h-56 md:h-72" role="img" aria-label="Egzanp grafik chandèl japonè ak pri fiktif">
        <div className="absolute inset-0 flex items-stretch gap-1">
          {cs.map((c, i) => {
            const up = c.close >= c.open
            const top = y(Math.max(c.open, c.close))
            const bottom = y(Math.min(c.open, c.close))
            return (
              <div key={i} className="relative flex-1 motion-safe:animate-in motion-safe:fade-in" style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both' }}>
                <span className={cn('absolute left-1/2 w-px -translate-x-1/2', up ? 'bg-gain' : 'bg-loss')} style={{ top: `${y(c.high)}%`, bottom: `${100 - y(c.low)}%` }} />
                <span className={cn('absolute inset-x-0.5 rounded-sm', up ? 'bg-gain' : 'bg-loss')} style={{ top: `${top}%`, bottom: `${100 - Math.max(bottom, top + 1)}%` }} />
              </div>
            )
          })}
        </div>
      </div>
      <figcaption className="flex items-center justify-between font-mono text-xs text-muted-foreground">
        <span>O {last.open.toFixed(2)} · H {last.high.toFixed(2)} · L {last.low.toFixed(2)} · C {last.close.toFixed(2)}</span>
        <span>Pa yon pri reyèl</span>
      </figcaption>
    </figure>
  )
}
