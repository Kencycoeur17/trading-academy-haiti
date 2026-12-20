'use client'
import {Coach} from './coach'

import { useMemo, useState } from 'react'
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Disclaimer, PageHeader, Stat } from '@/components/page-header'
import { LabChart, type ChartOptions, type Level } from './lab-chart'
import { SCENARIOS, SCENARIO_LIST, aggregate, type ScenarioId } from '@/lib/engine/scenarios'
import { advance, cancelOrder, candles, changeScenario, equity, lastTick, markPrice, marketBuy, marketSellAll, placeLimit, quote, rewind, setProtection, unrealized, type Result } from '@/lib/engine/lab'
import { logActivity, update, useAppState } from '@/lib/store/store'
import { money, number, pct, signed } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useInterval } from './use-interval'

const TIMEFRAMES = [
  { label: '1H', factor: 1 },
  { label: '4H', factor: 4 },
  { label: '1J', factor: 24 },
]
const EMA_PERIODS = [9, 20, 50, 200]
const VISIBLE = 160

export function TradingLab() {
  const s = useAppState()
  const lab = s.lab
  const costs = { feePct: s.settings.feePct, slippagePct: s.settings.slippagePct }
  const [tf, setTf] = useState(1)
  const [opts, setOpts] = useState<ChartOptions>({ type: 'candles', emas: [20, 50], showRsi: false, showMacd: false })
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market')
  const [amount, setAmount] = useState('1000')
  const [limit, setLimit] = useState('')
  const [stop, setStop] = useState('')
  const [target, setTarget] = useState('')
  const [note, setNote] = useState('')
  const [playing, setPlaying] = useState(false)

  const data = useMemo(() => {
    const agg = aggregate(candles(lab), lab.tick, tf)
    return agg.slice(-VISIBLE)
  }, [lab, tf])
  const price = markPrice(lab)
  const q = quote(lab, costs)
  const scenario = SCENARIOS[lab.scenario]
  const ended = lab.tick >= lastTick(lab)
  const eq = equity(lab)

  const apply = (r: Result, label?: string) => {
    if (!r.ok) {
      toast.error(r.error)
      return false
    }
    update((d) => {
      const exit=r.lab.ledger.at(-1)
      const entry=r.lab.ledger.at(-2)
      if(exit?.side==='sell'&&entry?.side==='buy'&&exit.id!==lab.ledger.at(-1)?.id){
        const plan=d.journal.find(j=>j.id===entry.id)
        if(plan){
          plan.exit=exit.price
          plan.result=exit.pnl
          plan.discipline=lab.stop>0&&lab.target>0?'Wi':'An pati'
          plan.lessons+=' · '+exit.reason
        }
      }
      d.lab = r.lab
      if (label) logActivity(d, { kind: 'trade', label })
    })
    if (r.message) toast(r.message)
    return true
  }

  const next = () => {
    const r = advance(lab, costs)
    if (!r.ok) {
      setPlaying(false)
      return toast(r.error)
    }
    const fills = r.lab.ledger.length - lab.ledger.length
    apply(r, fills > 0 ? `Lab: ${r.message}` : undefined)
  }
  useInterval(next, playing ? 900 : null)

  const levels: Level[] = useMemo(() => {
    const l: Level[] = []
    if (lab.stop > 0) l.push({ price: lab.stop, label: 'SL', color: 'loss' })
    if (lab.target > 0) l.push({ price: lab.target, label: 'TP', color: 'gain' })
    for (const o of lab.orders) if (o.status === 'pending') l.push({ price: o.limit, label: o.side === 'buy' ? 'Limit acha' : 'Limit vant', color: 'gold' })
    for (const a of lab.annotations) l.push({ price: a.price, label: a.label, color: 'primary' })
    return l
  }, [lab.stop, lab.target, lab.orders, lab.annotations])

  const submitOrder = (side: 'buy' | 'sell') => {
    const amt = Number(amount)
    if (orderType === 'market') {
      if (side === 'buy') apply(marketBuy(lab, amt, costs), `Lab: acha ${money(amt)}`)
      else apply(marketSellAll(lab, costs), 'Lab: vant tout pozisyon an')
    } else {
      apply(placeLimit(lab, side, amt, Number(limit), costs), `Lab: lòd limit ${side === 'buy' ? 'acha' : 'vant'} @ ${limit}`)
    }
  }

  const toggleEma = (p: number) => setOpts((o) => ({ ...o, emas: o.emas.includes(p) ? o.emas.filter((x) => x !== p) : [...o.emas, p].sort((a, b) => a - b) }))
  const pending = lab.orders.filter((o) => o.status === 'pending')
  const step = lab.tick - scenario.startTick
  const total = lastTick(lab) - scenario.startTick

  return (
    <div className="flex flex-col gap-5">
      <PageHeader eyebrow="Trading Lab Pro" title="Laboratwa trading" description="Tout lòd yo fiktif. Grafik la montre sèlman bougi ki deja pase — pa gen okenn bougi nan lavni." />
      <Disclaimer>Lajan fiktif · Virtual Funds. Pri yo jenere pa yon senaryo pedagojik; yo pa reprezante okenn mache reyèl.</Disclaimer>
      <Coach lab={lab} costs={costs} pause={()=>setPlaying(false)} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Valè pòtfèy" value={money(eq)} tone="gold" hint="Lajan fiktif" />
        <Stat label="Disponib" value={money(lab.cash)} hint={lab.reserved > 0 ? `${money(lab.reserved)} rezève` : undefined} />
        <Stat label="P&L pa reyalize" value={signed(unrealized(lab))} tone={unrealized(lab) >= 0 ? 'gain' : 'loss'} />
        <Stat label="P&L reyalize" value={signed(lab.realized)} tone={lab.realized >= 0 ? 'gain' : 'loss'} hint={`Frè: ${money(lab.fees)}`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 xl:col-span-2" aria-label="Grafik">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="scenario" className="sr-only">
              Senaryo
            </label>
            <select
              id="scenario"
              value={lab.scenario}
              onChange={(e) => apply(changeScenario(lab, e.target.value as ScenarioId), `Lab: senaryo ${SCENARIOS[e.target.value as ScenarioId].label}`)}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            >
              {SCENARIO_LIST.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.label}
                </option>
              ))}
            </select>
            <Segmented value={String(tf)} onChange={(v) => setTf(Number(v))} items={TIMEFRAMES.map((t) => ({ value: String(t.factor), label: t.label }))} label="Timeframe" />
            <Segmented value={opts.type} onChange={(v) => setOpts((o) => ({ ...o, type: v as ChartOptions['type'] }))} items={[{ value: 'candles', label: 'Chandèl' }, { value: 'line', label: 'Liy' }]} label="Tip grafik" />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Endikatè">
            {EMA_PERIODS.map((p) => (
              <Toggle key={p} on={opts.emas.includes(p)} onClick={() => toggleEma(p)}>
                EMA {p}
              </Toggle>
            ))}
            <Toggle on={opts.showRsi} onClick={() => setOpts((o) => ({ ...o, showRsi: !o.showRsi }))}>
              RSI
            </Toggle>
            <Toggle on={opts.showMacd} onClick={() => setOpts((o) => ({ ...o, showMacd: !o.showMacd }))}>
              MACD
            </Toggle>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{scenario.description}</p>
          <LabChart data={data} options={opts} levels={levels} />
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={next} disabled={ended || playing}>
              <SkipForward className="size-4" /> Pwochen bougi
            </Button>
            <Button variant="outline" onClick={() => setPlaying((p) => !p)} disabled={ended} aria-pressed={playing}>
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />} {playing ? 'Poz' : 'Market Replay'}
            </Button>
            <Button variant="ghost" onClick={() => apply(rewind(lab), 'Lab: rekòmanse senaryo')}>
              <RotateCcw className="size-4" /> Rekòmanse senaryo
            </Button>
            <span className="ml-auto font-mono text-xs text-muted-foreground">
              Etap {step}/{total}
            </span>
          </div>
          <form
            className="flex flex-wrap items-end gap-2 border-t border-border pt-3"
            onSubmit={(e) => {
              e.preventDefault()
              const label = note.trim().slice(0, 30) || 'Nòt'
              update((d) => {
                d.lab.annotations = [...d.lab.annotations.slice(-9), { id: `${Date.now()}`, price, label }]
              })
              setNote('')
            }}
          >
            <div className="flex flex-col gap-1">
              <Label htmlFor="ann" className="text-xs">
                Anotasyon (sipò/rezistans) nan pri aktyèl la
              </Label>
              <Input id="ann" value={note} onChange={(e) => setNote(e.target.value)} maxLength={30} placeholder="ex: Rezistans" className="h-9 w-48" />
            </div>
            <Button type="submit" size="sm" variant="outline">
              Make {number(price, 2)}
            </Button>
            {lab.annotations.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  update((d) => {
                    d.lab.annotations = []
                  })
                }
              >
                Efase anotasyon yo
              </Button>
            )}
          </form>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4" aria-label="Lòd">
          <div className="grid grid-cols-2 gap-2 text-center font-mono text-sm">
            <div className="rounded-lg bg-loss/10 p-2">
              <p className="text-xs text-muted-foreground">Bid</p>
              <p className="text-loss">{number(q.bid, 2)}</p>
            </div>
            <div className="rounded-lg bg-gain/10 p-2">
              <p className="text-xs text-muted-foreground">Ask</p>
              <p className="text-gain">{number(q.ask, 2)}</p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Spread {pct(scenario.spreadPct, 2)} · Slippage {pct(costs.slippagePct * scenario.slippageMult, 2)} · Frè {pct(costs.feePct, 2)}
          </p>
          <Segmented value={orderType} onChange={(v) => setOrderType(v as 'market' | 'limit')} items={[{ value: 'market', label: 'Market' }, { value: 'limit', label: 'Limit' }]} label="Tip lòd" />
          <div className="flex flex-col gap-1">
            <Label htmlFor="amt">Montan acha (HTG)</Label>
            <Input id="amt" type="number" inputMode="decimal" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
            <div className="flex gap-1">
              {[0.1, 0.25, 0.5].map((f) => (
                <button key={f} type="button" className="rounded border border-border px-2 py-1 text-xs hover:border-primary" onClick={() => setAmount(String(Math.floor((lab.cash / (1 + q.fee)) * f)))}>
                  {f * 100}%
                </button>
              ))}
            </div>
          </div>
          {orderType === 'limit' && (
            <div className="flex flex-col gap-1">
              <Label htmlFor="lim">Pri limit</Label>
              <Input id="lim" type="number" inputMode="decimal" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder={number(price, 2)} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => submitOrder('buy')} className="bg-gain text-background hover:bg-gain/90">
              Achte
            </Button>
            <Button onClick={() => submitOrder('sell')} variant="outline" className="border-loss text-loss hover:bg-loss/10" disabled={lab.units <= 0}>
              {orderType === 'market' ? 'Vann tout' : 'Vann limit'}
            </Button>
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <p className="text-sm font-medium">Pozisyon</p>
            {lab.units > 0 ? (
              <>
                <p className="text-sm leading-relaxed">
                  {number(lab.units, 4)} inite · pri mwayen {number(lab.cost / lab.units, 2)} · valè {money(lab.units * price)}
                </p>
                <form
                  className="grid grid-cols-2 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (apply(setProtection(lab, Number(stop) || 0, Number(target) || 0), 'Lab: SL/TP mete')) toast.success('Pwoteksyon anrejistre')
                  }}
                >
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="sl" className="text-xs">
                      Stop Loss
                    </Label>
                    <Input id="sl" type="number" inputMode="decimal" value={stop} onChange={(e) => setStop(e.target.value)} placeholder={lab.stop ? number(lab.stop, 2) : 'ex: ' + number(price * 0.97, 2)} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="tp" className="text-xs">
                      Take Profit
                    </Label>
                    <Input id="tp" type="number" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} placeholder={lab.target ? number(lab.target, 2) : 'ex: ' + number(price * 1.06, 2)} />
                  </div>
                  <Button type="submit" variant="outline" size="sm" className="col-span-2">
                    Mete SL / TP
                  </Button>
                </form>
                {lab.stop === 0 && <p className="text-xs text-loss">Pozisyon sa a pa gen Stop Loss.</p>}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Pa gen pozisyon louvri.</p>
            )}
          </div>

          {pending.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-border pt-3">
              <p className="text-sm font-medium">Lòd an atant</p>
              {pending.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-2 text-sm">
                  <span>
                    {o.side === 'buy' ? `Acha ${money(o.amount)}` : 'Vant tout'} @ {number(o.limit, 2)}
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => apply(cancelOrder(lab, o.id))}>
                    Anile
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="hist">
        <h2 id="hist" className="font-medium">
          Istorik tranzaksyon
        </h2>
        <TradeTable trades={[...lab.ledger].reverse().slice(0, 30)} />
      </section>
    </div>
  )
}

export function TradeTable({ trades }: { trades: ReturnType<typeof useAppState>['lab']['ledger'] }) {
  if (trades.length === 0) return <p className="text-sm text-muted-foreground">Pa gen tranzaksyon ankò.</p>
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-muted text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Sans</th>
            <th className="px-3 py-2 font-medium">Rezon</th>
            <th className="px-3 py-2 text-right font-medium">Pri egzekite</th>
            <th className="px-3 py-2 text-right font-medium">Montan</th>
            <th className="px-3 py-2 text-right font-medium">Frè</th>
            <th className="px-3 py-2 text-right font-medium">P&L</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t) => (
            <tr key={t.id} className="border-t border-border font-mono">
              <td className={cn('px-3 py-2 font-sans', t.side === 'buy' ? 'text-gain' : 'text-loss')}>{t.side === 'buy' ? 'Acha' : 'Vant'}</td>
              <td className="px-3 py-2 font-sans">{t.reason}</td>
              <td className="px-3 py-2 text-right">{number(t.price, 2)}</td>
              <td className="px-3 py-2 text-right">{money(t.amount)}</td>
              <td className="px-3 py-2 text-right">{money(t.fee)}</td>
              <td className={cn('px-3 py-2 text-right', t.pnl === null ? 'text-muted-foreground' : t.pnl >= 0 ? 'text-gain' : 'text-loss')}>{t.pnl === null ? '—' : signed(t.pnl)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Segmented({ value, onChange, items, label }: { value: string; onChange: (v: string) => void; items: { value: string; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-md border border-border p-0.5">
      {items.map((i) => (
        <button key={i.value} type="button" role="radio" aria-checked={value === i.value} onClick={() => onChange(i.value)} className={cn('min-h-8 rounded px-3 text-sm', value === i.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
          {i.label}
        </button>
      ))}
    </div>
  )
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn('min-h-8 rounded-full border px-3 text-xs', on ? 'border-primary bg-primary/15 text-foreground' : 'border-border text-muted-foreground')}>
      {children}
    </button>
  )
}
