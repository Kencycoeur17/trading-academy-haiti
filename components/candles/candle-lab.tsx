'use client'

import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Disclaimer, PageHeader } from '@/components/page-header'
import { shuffle } from '@/components/quiz/quiz-runner'
import { EXAMPLES, PATTERN_INFO, classify, engulfing, isValidOhlc, type Ohlc } from '@/lib/engine/patterns'
import { logActivity, update } from '@/lib/store/store'
import { cn } from '@/lib/utils'

/** Renders one or more candles on a shared price scale. */
function CandleSvg({ candles, height = 220, labels = false }: { candles: Ohlc[]; height?: number; labels?: boolean }) {
  const hi = Math.max(...candles.map((c) => c.high))
  const lo = Math.min(...candles.map((c) => c.low))
  const pad = (hi - lo) * 0.08 || 1
  const y = (p: number) => ((hi + pad - p) / (hi - lo + pad * 2)) * height
  const w = 44
  const gap = 36
  const width = candles.length * (w + gap) + (labels ? 120 : 0)
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full max-w-xs" role="img" aria-label={candles.map((c) => `O ${c.open} H ${c.high} L ${c.low} C ${c.close}`).join('; ')}>
      {candles.map((c, i) => {
        const x = gap / 2 + i * (w + gap)
        const up = c.close >= c.open
        const color = up ? 'var(--gain)' : 'var(--loss)'
        const top = y(Math.max(c.open, c.close))
        const bodyH = Math.max(2, Math.abs(y(c.open) - y(c.close)))
        return (
          <g key={i}>
            <line x1={x + w / 2} x2={x + w / 2} y1={y(c.high)} y2={y(c.low)} stroke={color} strokeWidth={3} />
            <rect x={x} y={top} width={w} height={bodyH} fill={color} rx={3} />
            {labels && (
              <g fontSize={12} fill="var(--muted-foreground)" fontFamily="var(--font-mono)">
                <text x={x + w + 10} y={y(c.high) + 4}>{`H ${c.high}`}</text>
                <text x={x + w + 10} y={y(c.low) + 4}>{`L ${c.low}`}</text>
                <text x={x + w + 10} y={y(c.open) + 4}>{`O ${c.open}`}</text>
                <text x={x + w + 64} y={y(c.close) + 4}>{`C ${c.close}`}</text>
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function Builder() {
  const [c, setC] = useState<Ohlc>({ open: 100, high: 110, low: 92, close: 106 })
  const valid = isValidOhlc(c)
  const set = (k: keyof Ohlc, v: number) => setC((prev) => ({ ...prev, [k]: v }))
  const pattern = valid ? classify(c) : null
  return (
    <section className="grid gap-4 rounded-2xl border border-border bg-card p-5 md:grid-cols-2" aria-labelledby="builder">
      <div className="flex flex-col gap-4">
        <h2 id="builder" className="font-medium">
          Konstwi yon bougi
        </h2>
        {(['open', 'high', 'low', 'close'] as const).map((k) => (
          <div key={k} className="flex flex-col gap-1">
            <Label htmlFor={`b-${k}`}>
              {{ open: 'Open (ouvèti)', high: 'High (pi wo)', low: 'Low (pi ba)', close: 'Close (fèmen)' }[k]}: <span className="font-mono">{c[k]}</span>
            </Label>
            <input id={`b-${k}`} type="range" min={80} max={120} step={0.5} value={c[k]} onChange={(e) => set(k, Number(e.target.value))} className="accent-primary" />
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center justify-center gap-3" aria-live="polite">
        {valid ? (
          <>
            <CandleSvg candles={[c]} labels />
            <p className="font-medium">{PATTERN_INFO[pattern!].name}</p>
            <p className="text-center text-sm leading-relaxed text-muted-foreground">{PATTERN_INFO[pattern!].desc}</p>
          </>
        ) : (
          <p className="text-center text-sm text-loss">Bougi sa a pa posib: High dwe pi wo pase Open ak Close, e Low dwe pi ba.</p>
        )}
      </div>
    </section>
  )
}

type Drill = { candles: Ohlc[]; answer: string; options: string[] }

function makeDrill(): Drill {
  const keys = Object.keys(EXAMPLES) as (keyof typeof EXAMPLES)[]
  if (Math.random() < 0.25) {
    const bull = Math.random() < 0.5
    const candles: Ohlc[] = bull
      ? [
          { open: 104, high: 105, low: 99, close: 100 },
          { open: 99.5, high: 107, low: 99, close: 106 },
        ]
      : [
          { open: 100, high: 105, low: 99.5, close: 104 },
          { open: 104.5, high: 105, low: 97, close: 98 },
        ]
    const answer = engulfing(candles[0], candles[1])!
    return { candles, answer, options: shuffle([answer, bull ? 'bearEngulfing' : 'bullEngulfing', 'doji', 'hammer']) }
  }
  const answer = keys[Math.floor(Math.random() * keys.length)]
  return { candles: [EXAMPLES[answer]], answer, options: shuffle([answer, ...shuffle(keys.filter((k) => k !== answer)).slice(0, 3)]) }
}

function Recognition() {
  const [drill, setDrill] = useState<Drill | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ ok: 0, total: 0 })

  const pick = (o: string) => {
    if (!drill || picked) return
    setPicked(o)
    const ok = o === drill.answer
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }))
    if (score.total + 1 === 10) update((d) => logActivity(d, { kind: 'tool', label: `Rekonesans chandèl: ${score.ok + (ok ? 1 : 0)}/10` }))
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5" aria-labelledby="drill">
      <div className="flex items-center justify-between">
        <h2 id="drill" className="font-medium">
          Egzèsis rekonesans
        </h2>
        <span className="font-mono text-sm text-muted-foreground">
          {score.ok}/{score.total}
        </span>
      </div>
      {!drill ? (
        <Button className="w-fit" onClick={() => setDrill(makeDrill())}>
          Kòmanse
        </Button>
      ) : (
        <>
          <div className="flex justify-center">
            <CandleSvg candles={drill.candles} height={180} />
          </div>
          <p className="text-sm">Ki fòm sa a?</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {drill.options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => pick(o)}
                disabled={!!picked}
                className={cn('flex min-h-11 items-center justify-between rounded-lg border px-3 text-left text-sm', picked && o === drill.answer && 'border-gain bg-gain/10', picked === o && o !== drill.answer && 'border-loss bg-loss/10', !picked && 'border-border hover:bg-muted')}
              >
                {PATTERN_INFO[o as keyof typeof PATTERN_INFO].name}
                {picked && o === drill.answer && <Check className="size-4 text-gain" />}
                {picked === o && o !== drill.answer && <X className="size-4 text-loss" />}
              </button>
            ))}
          </div>
          {picked && (
            <>
              <p className="rounded-lg bg-muted p-3 text-sm leading-relaxed">{PATTERN_INFO[drill.answer as keyof typeof PATTERN_INFO].desc}</p>
              <Button
                className="w-fit"
                onClick={() => {
                  setDrill(makeDrill())
                  setPicked(null)
                }}
              >
                Pwochen
              </Button>
            </>
          )}
        </>
      )}
    </section>
  )
}

export function CandleLab() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Candlestick Lab" title="Laboratwa chandèl japonè" description="Konprann OHLC, konstwi pwòp bougi ou, epi antrene w rekonèt fòm yo." />
      <Disclaimer>Yon fòm chandèl pa janm garanti direksyon pri a. Li se yon endis ki dwe konfime pa kontèks la (tandans, sipò, volim).</Disclaimer>
      <section className="grid gap-4 rounded-2xl border border-border bg-card p-5 md:grid-cols-2" aria-labelledby="anatomy">
        <div className="flex flex-col gap-2">
          <h2 id="anatomy" className="font-medium">
            Anatomi yon bougi
          </h2>
          <ul className="flex flex-col gap-2 text-sm leading-relaxed">
            <li>
              <strong>Kò a</strong> (body): distans ant Open ak Close.
            </li>
            <li>
              <strong>Mèch</strong> (wick / shadow): pi wo ak pi ba pri yo te touche.
            </li>
            <li>
              <span className="text-gain">Vèt</span>: Close &gt; Open, pri a monte. <span className="text-loss">Wouj</span>: Close &lt; Open, pri a desann.
            </li>
          </ul>
        </div>
        <div className="flex justify-center gap-8">
          <CandleSvg candles={[{ open: 100, high: 110, low: 95, close: 107 }]} labels height={200} />
        </div>
      </section>
      <Builder />
      <Recognition />
    </div>
  )
}
