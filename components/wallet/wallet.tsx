'use client'

import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { Area, AreaChart, CartesianGrid, Pie, PieChart, Cell, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Disclaimer, PageHeader, Stat } from '@/components/page-header'
import { TradeTable } from '@/components/lab/trading-lab'
import { MAX_CAPITAL, MIN_CAPITAL, createLab, equity, markPrice, performance, unrealized, validateCapital } from '@/lib/engine/lab'
import { logActivity, update, useAppState } from '@/lib/store/store'
import { money, pct, signed } from '@/lib/format'
import { download, toCsv } from '@/lib/export'

export function Wallet() {
  const s = useAppState()
  const lab = s.lab
  const [capital, setCapital] = useState(String(lab.initial))
  const eq = equity(lab)
  const posValue = lab.units * markPrice(lab)
  const perf = performance(lab)
  const curve = lab.equityCurve.map((p, i) => ({ i, equity: Math.round(p.equity) }))
  const allocation = [
    { name: 'Disponib', value: lab.cash, fill: 'var(--chart-1)' },
    { name: 'Rezève', value: lab.reserved, fill: 'var(--chart-3)' },
    { name: 'Pozisyon', value: posValue, fill: 'var(--chart-2)' },
  ].filter((a) => a.value > 0)

  const reset = () => {
    const v = Number(capital)
    if (!validateCapital(v)) return toast.error(`Kapital dwe ant ${money(MIN_CAPITAL)} ak ${money(MAX_CAPITAL)}.`)
    update((d) => {
      d.lab = createLab(v, d.lab.scenario)
      d.settings.capital = v
      logActivity(d, { kind: 'trade', label: `Pòtfèy reyinisyalize ak ${money(v)}` })
    })
    toast.success('Pòtfèy fiktif la reyinisyalize.')
  }

  const exportRows = lab.ledger.map((t) => ({ id: t.id, side: t.side, reason: t.reason, scenario: t.scenario, tick: t.tick, refPrice: t.refPrice, price: t.price, amount: t.amount, units: t.units, fee: t.fee, pnl: t.pnl ?? '' }))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Virtual Wallet" title="Pòtfèy fiktif" description="Pòtfèy sa a pa ka resevwa ni voye lajan reyèl. Li pa konekte ak okenn wallet kripto." />
      <Disclaimer>
        <strong>Lajan fiktif · Virtual Funds.</strong> Pa gen depo, retrè, transfè ni koneksyon wallet.
      </Disclaimer>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Kapital inisyal" value={money(lab.initial)} />
        <Stat label="Valè total" value={money(eq)} tone="gold" />
        <Stat label="Disponib" value={money(lab.cash)} />
        <Stat label="Rezève (lòd limit)" value={money(lab.reserved)} />
        <Stat label="Valè pozisyon" value={money(posValue)} hint={`P&L pa reyalize ${signed(unrealized(lab))}`} />
        <Stat label="P&L reyalize" value={signed(lab.realized)} tone={lab.realized >= 0 ? 'gain' : 'loss'} />
        <Stat label="Frè total" value={money(lab.fees)} tone="loss" />
        <Stat label="Drawdown max" value={pct(lab.dd)} hint={`${perf.closedTrades} tranzaksyon fèmen`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 lg:col-span-2" aria-labelledby="curve">
          <h2 id="curve" className="font-medium">
            Evolisyon valè pòtfèy la
          </h2>
          {curve.length < 2 ? (
            <p className="text-sm text-muted-foreground">Avanse kèk bougi nan Lab la pou wè koub la.</p>
          ) : (
            <ChartContainer config={{ equity: { label: 'Valè', color: 'var(--chart-1)' } }} className="h-56 w-full">
              <AreaChart data={curve} margin={{ left: 4, right: 4 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="i" hide />
                <YAxis domain={['auto', 'auto']} width={60} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area dataKey="equity" type="monotone" stroke="var(--color-equity)" fill="var(--color-equity)" fillOpacity={0.15} />
              </AreaChart>
            </ChartContainer>
          )}
        </section>
        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5" aria-labelledby="alloc">
          <h2 id="alloc" className="font-medium">
            Alokasyon fiktif
          </h2>
          <ChartContainer config={{}} className="mx-auto h-44 w-full">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Pie data={allocation} dataKey="value" nameKey="name" innerRadius={45} strokeWidth={2}>
                {allocation.map((a) => (
                  <Cell key={a.name} fill={a.fill} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <ul className="flex flex-col gap-1 text-sm">
            {allocation.map((a) => (
              <li key={a.name} className="flex justify-between">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: a.fill }} aria-hidden="true" />
                  {a.name}
                </span>
                <span className="font-mono">{pct((a.value / eq) * 100, 1)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5" aria-labelledby="reset">
        <h2 id="reset" className="font-medium">
          Reyinisyalize oswa ekspòte
        </h2>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <Label htmlFor="cap">Nouvo kapital fiktif (HTG)</Label>
            <Input id="cap" type="number" inputMode="numeric" min={MIN_CAPITAL} max={MAX_CAPITAL} value={capital} onChange={(e) => setCapital(e.target.value)} className="w-44" />
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <RotateCcw className="size-4" /> Reyinisyalize
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reyinisyalize pòtfèy fiktif la?</AlertDialogTitle>
                <AlertDialogDescription>Tout pozisyon, lòd ak istorik Lab la ap efase. Pwogrè akademi ak jounal ou pa chanje. Ekspòte istorik la anvan si ou bezwen li.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Anile</AlertDialogCancel>
                <AlertDialogAction onClick={reset}>Wi, reyinisyalize</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button variant="ghost" disabled={exportRows.length === 0} onClick={() => download('istorik-lab.csv', toCsv(exportRows), 'text/csv')}>
            <Download className="size-4" /> CSV
          </Button>
          <Button variant="ghost" disabled={exportRows.length === 0} onClick={() => download('istorik-lab.json', JSON.stringify(lab.ledger, null, 2), 'application/json')}>
            <Download className="size-4" /> JSON
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="hist">
        <h2 id="hist" className="font-medium">
          Istorik
        </h2>
        <TradeTable trades={[...lab.ledger].reverse()} />
      </section>
    </div>
  )
}
