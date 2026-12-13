'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import { toast } from 'sonner'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Disclaimer, PageHeader } from '@/components/page-header'
import { runBacktest, validateConfig, type BacktestConfig, type BacktestReport } from '@/lib/engine/backtest'
import { SCENARIO_LIST, SCENARIOS, isScenarioId } from '@/lib/engine/scenarios'
import { logActivity, update, useAppState } from '@/lib/store/store'
import { money, number, pct, signed } from '@/lib/format'

const select = 'h-10 rounded-md border border-input bg-background px-3 text-sm'
const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)']

export function BacktestLab() {
  const s = useAppState()
  const [scenario, setScenario] = useState<BacktestConfig['scenario']>('mix')
  const [capital, setCapital] = useState('10000')
  const [exposure, setExposure] = useState('50')
  const [fee, setFee] = useState(String(s.settings.feePct))
  const [slip, setSlip] = useState(String(s.settings.slippagePct))
  const [rule, setRule] = useState<'buyHold' | 'emaCross'>('emaCross')
  const [fast, setFast] = useState('9')
  const [slow, setSlow] = useState('20')
  const [runs, setRuns] = useState<BacktestReport[]>([])

  const run = () => {
    const cfg: BacktestConfig = {
      scenario,
      capital: Number(capital),
      exposurePct: Number(exposure),
      feePct: Number(fee),
      slippagePct: Number(slip),
      rule: rule === 'buyHold' ? { kind: 'buyHold' } : { kind: 'emaCross', fast: Number(fast), slow: Number(slow) },
    }
    const err = validateConfig(cfg)
    if (err) return toast.error(err)
    const r = runBacktest(cfg)
    setRuns((prev) => [r, ...prev].slice(0, 4))
    update((d) => logActivity(d, { kind: 'backtest', label: `Backtest ${SCENARIOS[scenario].label}: ${signed(r.pnl)}` }))
  }

  const merged = runs.length ? runs[0].curve.map((p, i) => Object.fromEntries([['i', p.i], ...runs.map((r, k) => [`r${k}`, r.curve[i]?.equity])])) : []

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Backtesting" title="Laboratwa tès" description="Teste yon règ sou senaryo fiktif yo pou konprann frè, slippage ak drawdown." />
      <Disclaimer>Rezilta pase pa garanti anyen pou lavni. Sa a se yon zouti pou aprann, li pa jenere estrateji ki genyen. Chak desizyon egzekite sou bougi apre a (pa gen look-ahead bias).</Disclaimer>

      <section className="grid gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Konfigirasyon">
        <div className="flex flex-col gap-1">
          <Label htmlFor="sc">Senaryo</Label>
          <select id="sc" className={select} value={scenario} onChange={(e) => isScenarioId(e.target.value) && setScenario(e.target.value)}>
            {SCENARIO_LIST.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="rule">Règ</Label>
          <select id="rule" className={select} value={rule} onChange={(e) => setRule(e.target.value as typeof rule)}>
            <option value="emaCross">Kwazman EMA</option>
            <option value="buyHold">Achte epi kenbe</option>
          </select>
        </div>
        {rule === 'emaCross' && (
          <>
            <div className="flex flex-col gap-1">
              <Label htmlFor="fast">EMA rapid</Label>
              <Input id="fast" type="number" value={fast} onChange={(e) => setFast(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="slow">EMA lan</Label>
              <Input id="slow" type="number" value={slow} onChange={(e) => setSlow(e.target.value)} />
            </div>
          </>
        )}
        {(
          [
            ['cap', 'Kapital (G)', capital, setCapital],
            ['exp', 'Ekspozisyon (%)', exposure, setExposure],
            ['fee', 'Frè (%)', fee, setFee],
            ['slip', 'Slippage (%)', slip, setSlip],
          ] as const
        ).map(([id, label, v, set]) => (
          <div key={id} className="flex flex-col gap-1">
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} type="number" inputMode="decimal" value={v} onChange={(e) => set(e.target.value)} />
          </div>
        ))}
        <Button onClick={run} className="self-end">
          <Play className="size-4" /> Lanse tès la
        </Button>
      </section>

      {runs.length > 0 && (
        <>
          <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5" aria-labelledby="curve">
            <h2 id="curve" className="font-medium">
              Koub kapital (konparezon {runs.length} dènye tès)
            </h2>
            <ChartContainer config={Object.fromEntries(runs.map((r, k) => [`r${k}`, { label: `#${runs.length - k} ${SCENARIOS[r.scenario].label}`, color: COLORS[k] }]))} className="h-64 w-full">
              <LineChart data={merged}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="i" hide />
                <YAxis width={60} domain={['auto', 'auto']} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                {runs.map((_, k) => (
                  <Line key={k} dataKey={`r${k}`} stroke={`var(--color-r${k})`} dot={false} strokeWidth={k === 0 ? 2 : 1} />
                ))}
              </LineChart>
            </ChartContainer>
          </section>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] text-sm">
              <caption className="sr-only">Rapò tès yo</caption>
              <thead className="bg-muted text-left text-xs text-muted-foreground">
                <tr>
                  {['#', 'Senaryo', 'Rezilta', 'Rannman', 'Drawdown max', 'Tranzaksyon', 'To reyisit', 'Profit Factor', 'Frè'].map((h) => (
                    <th key={h} className="p-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {runs.map((r, k) => (
                  <tr key={k} className="border-t border-border font-mono">
                    <td className="p-3">{runs.length - k}</td>
                    <td className="p-3 font-sans">{SCENARIOS[r.scenario].label}</td>
                    <td className={`p-3 ${r.pnl >= 0 ? 'text-gain' : 'text-loss'}`}>{signed(r.pnl)}</td>
                    <td className="p-3">{pct(r.returnPct)}</td>
                    <td className="p-3 text-loss">{pct(r.maxDrawdown)}</td>
                    <td className="p-3">{r.trades}</td>
                    <td className="p-3">{r.trades ? pct(r.winRate, 0) : '—'}</td>
                    <td className="p-3">{Number.isFinite(r.profitFactor) ? number(r.profitFactor, 2) : '∞'}</td>
                    <td className="p-3">{money(r.feesPaid)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">Kesyon pou reflechi: èske règ la te mache paske li bon, oswa paske senaryo a te favorab? Eseye menm règ la sou senaryo «Fo breakout» ak «Gwo slippage».</p>
        </>
      )}
    </div>
  )
}
