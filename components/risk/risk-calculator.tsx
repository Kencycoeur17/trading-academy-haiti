'use client'

import { useState } from 'react'
import { Line, LineChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Disclaimer, PageHeader } from '@/components/page-header'
import { breakEvenWinRate, drawdown, feeCost, lossStreak, positionSize, recoveryNeeded, slippageCost, spreadCost, validatePosition } from '@/lib/engine/risk'
import { dollars, money, number, pct } from '@/lib/format'
import { update, useAppState } from '@/lib/store/store'

function Field({ id, label, value, onChange, suffix }: { id: string; label: string; value: string; onChange: (v: string) => void; suffix?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>
        {label}
        {suffix && <span className="text-muted-foreground"> ({suffix})</span>}
      </Label>
      <Input id={id} type="number" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function Result({ rows, formula, note }: { rows: [string, string, ('gain' | 'loss')?][]; formula: string; note: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-muted p-4" aria-live="polite">
      <dl className="grid gap-2 sm:grid-cols-2">
        {rows.map(([k, v, tone]) => (
          <div key={k}>
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className={`font-mono text-lg font-semibold ${tone === 'gain' ? 'text-gain' : tone === 'loss' ? 'text-loss' : ''}`}>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="font-mono text-xs text-muted-foreground">Fòmil: {formula}</p>
      <p className="text-sm leading-relaxed">{note}</p>
    </div>
  )
}

const n = (v: string) => Number(v)

export function RiskCalculator() {
  const s = useAppState()
  const [capital, setCapital] = useState('10000')
  const [riskPct, setRiskPct] = useState('1')
  const [stopPct, setStopPct] = useState('3')
  const [targetPct, setTargetPct] = useState('6')
  const [fee, setFee] = useState(String(s.settings.feePct))
  const [slip, setSlip] = useState(String(s.settings.slippagePct))
  const [entry, setEntry] = useState('100')
  const [notional, setNotional] = useState('5000')
  const [spread, setSpread] = useState('0.2')
  const [peak, setPeak] = useState('12000')
  const [current, setCurrent] = useState('9000')
  const [rr, setRr] = useState('2')
  const [streak, setStreak] = useState('10')
  const [rate, setRate] = useState(s.settings.usdRate ? String(s.settings.usdRate) : '')
  const [htg, setHtg] = useState('1000')

  const input = { capital: n(capital), riskPct: n(riskPct), stopPct: n(stopPct), targetPct: n(targetPct), feePct: n(fee), slippagePct: n(slip) }
  const valid = validatePosition(input)
  const p = valid ? positionSize(input) : null
  const dd = drawdown(n(peak), n(current))
  const rec = dd === null ? null : recoveryNeeded(dd)
  const be = breakEvenWinRate(n(rr))
  const losses = Number.isFinite(n(streak)) && n(streak) > 0 && n(streak) <= 50 && n(riskPct) > 0 && n(riskPct) <= 100 ? lossStreak(n(capital), n(riskPct), Math.floor(n(streak))) : []

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Risk Calculator Pro" title="Kalkilatris risk" description="Chak rezilta montre fòmil la ak sipozisyon yo. Kalkil yo se pou spot san levye." />
      <Disclaimer>Pèt reyèl ka depase estimasyon sa yo akoz gap, likidite fèb oswa frè ki chanje.</Disclaimer>

      <Tabs defaultValue="position" className="flex flex-col gap-4">
        <TabsList className="flex h-auto flex-wrap justify-start">
          <TabsTrigger value="position">Gwosè pozisyon</TabsTrigger>
          <TabsTrigger value="levels">SL / TP</TabsTrigger>
          <TabsTrigger value="costs">Frè, spread, slippage</TabsTrigger>
          <TabsTrigger value="dd">Drawdown</TabsTrigger>
          <TabsTrigger value="be">To reyisit minimòm</TabsTrigger>
          <TabsTrigger value="streak">Seri pèt</TabsTrigger>
          <TabsTrigger value="fx">HTG / USD</TabsTrigger>
        </TabsList>

        <TabsContent value="position" className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field id="cap" label="Kapital" suffix="G" value={capital} onChange={setCapital} />
            <Field id="risk" label="Risk pa trade" suffix="%" value={riskPct} onChange={setRiskPct} />
            <Field id="stop" label="Distans Stop Loss" suffix="%" value={stopPct} onChange={setStopPct} />
            <Field id="tgt" label="Distans Take Profit" suffix="%" value={targetPct} onChange={setTargetPct} />
            <Field id="fee" label="Frè pa kote" suffix="%" value={fee} onChange={setFee} />
            <Field id="slip" label="Slippage" suffix="%" value={slip} onChange={setSlip} />
          </div>
          {p ? (
            <Result
              rows={[
                ['Pèt maksimòm planifye', money(p.budget), 'loss'],
                ['Gwosè pozisyon', money(p.position)],
                ['Pèt estime si SL touche', money(p.expectedLoss), 'loss'],
                ['Gen estime si TP touche', money(p.expectedGain), 'gain'],
                ['Risk/Rannman nèt', p.rr === null ? 'Negatif' : `1 : ${number(p.rr, 2)}`],
                ['To reyisit pou ekilib', p.rr === null ? '—' : pct(breakEvenWinRate(p.rr) ?? 0, 1)],
              ]}
              formula="pozisyon = min(kapital/(1+frè), (kapital × risk%) / pèt pa goud)"
              note={`Si ou mete ${money(p.position)} epi Stop Loss la touche, ou ta pèdi apeprè ${money(p.expectedLoss)} (${pct((p.expectedLoss / input.capital) * 100)} kapital la), frè ak slippage enkli.`}
            />
          ) : (
            <p className="text-sm text-loss">Antre valè valab: risk ant 0 ak 100%, stop ant 0 ak 100%.</p>
          )}
        </TabsContent>

        <TabsContent value="levels" className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field id="entry" label="Pri antre" value={entry} onChange={setEntry} />
            <Field id="stop2" label="Distans Stop Loss" suffix="%" value={stopPct} onChange={setStopPct} />
            <Field id="tgt2" label="Distans Take Profit" suffix="%" value={targetPct} onChange={setTargetPct} />
          </div>
          {n(entry) > 0 && n(stopPct) > 0 && n(stopPct) < 100 && n(targetPct) >= 0 ? (
            <Result
              rows={[
                ['Pri Stop Loss', number(n(entry) * (1 - n(stopPct) / 100), 2), 'loss'],
                ['Pri Take Profit', number(n(entry) * (1 + n(targetPct) / 100), 2), 'gain'],
                ['Risk/Rannman brit', `1 : ${number(n(targetPct) / n(stopPct), 2)}`],
              ]}
              formula="SL = antre × (1 − stop%) ; TP = antre × (1 + objektif%)"
              note="Mete Stop Loss la kote analiz ou montre ou te gen tò, pa kote pèt la fè w mwens mal."
            />
          ) : (
            <p className="text-sm text-loss">Antre yon pri ak distans valab.</p>
          )}
        </TabsContent>

        <TabsContent value="costs" className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <Field id="not" label="Montan tranzaksyon" suffix="G" value={notional} onChange={setNotional} />
            <Field id="fee3" label="Frè pa kote" suffix="%" value={fee} onChange={setFee} />
            <Field id="spr" label="Spread" suffix="%" value={spread} onChange={setSpread} />
            <Field id="slip3" label="Slippage" suffix="%" value={slip} onChange={setSlip} />
          </div>
          {n(notional) > 0 ? (
            (() => {
              const f = feeCost(n(notional), n(fee))
              const sp = spreadCost(n(notional), n(spread)) * 2
              const sl = slippageCost(n(notional), n(slip)) * 2
              return (
                <Result
                  rows={[
                    ['Frè (antre + sòti)', money(f), 'loss'],
                    ['Spread (antre + sòti)', money(sp), 'loss'],
                    ['Slippage (antre + sòti)', money(sl), 'loss'],
                    ['Total kou yon aleretou', money(f + sp + sl), 'loss'],
                  ]}
                  formula="frè = montan × frè% × 2 ; spread = montan × spread% ; slippage = montan × slip% × 2"
                  note={`Pri a dwe monte omwen ${pct(((f + sp + sl) / n(notional)) * 100)} sèlman pou ou pa pèdi.`}
                />
              )
            })()
          ) : (
            <p className="text-sm text-loss">Antre yon montan valab.</p>
          )}
        </TabsContent>

        <TabsContent value="dd" className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="peak" label="Pi wo valè" suffix="G" value={peak} onChange={setPeak} />
            <Field id="cur" label="Valè aktyèl" suffix="G" value={current} onChange={setCurrent} />
          </div>
          {dd !== null ? (
            <Result
              rows={[
                ['Drawdown', pct(dd), 'loss'],
                ['Gen nesesè pou retounen', rec === null ? 'Enposib (100%)' : pct(rec), 'gain'],
              ]}
              formula="DD = (pi wo − aktyèl) / pi wo ; rekiperasyon = DD / (100 − DD)"
              note="Pèt 50% mande yon gen 100% pou retounen. Se pou sa pwoteksyon kapital pi enpòtan pase chèche gwo gen."
            />
          ) : (
            <p className="text-sm text-loss">Antre valè pozitif.</p>
          )}
        </TabsContent>

        <TabsContent value="be" className="flex flex-col gap-4">
          <Field id="rr" label="Ratio rannman/risk (R)" value={rr} onChange={setRr} />
          {be !== null ? (
            <Result rows={[['To reyisit minimòm', pct(be, 1)]]} formula="to = 1 / (1 + R)" note={`Ak R = ${rr}, ou bezwen genyen plis pase ${pct(be, 1)} tranzaksyon yo pou pa pèdi, avan frè.`} />
          ) : (
            <p className="text-sm text-loss">R dwe pi gran pase 0.</p>
          )}
        </TabsContent>

        <TabsContent value="streak" className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field id="cap4" label="Kapital" suffix="G" value={capital} onChange={setCapital} />
            <Field id="risk4" label="Risk pa trade" suffix="%" value={riskPct} onChange={setRiskPct} />
            <Field id="n" label="Kantite pèt youn dèyè lòt (maks 50)" value={streak} onChange={setStreak} />
          </div>
          {losses.length > 1 ? (
            <>
              <ChartContainer config={{ capital: { label: 'Kapital', color: 'var(--chart-4)' } }} className="h-52 w-full">
                <LineChart data={losses}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="trade" />
                  <YAxis width={60} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line dataKey="capital" stroke="var(--color-capital)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
              <Result
                rows={[
                  ['Kapital apre seri a', money(losses[losses.length - 1].capital), 'loss'],
                  ['Pèt total', pct((1 - losses[losses.length - 1].capital / n(capital)) * 100), 'loss'],
                ]}
                formula="kapital_n = kapital × (1 − risk%)^n"
                note="Menm bon trader fè seri pèt. Yon ti risk pa trade pèmèt ou rete nan jwèt la."
              />
            </>
          ) : (
            <p className="text-sm text-loss">Antre valè valab.</p>
          )}
        </TabsContent>

        <TabsContent value="fx" className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted-foreground">Antre to a ou menm (ex: to BRH ou to kay ajan ou). Aplikasyon an pa envante okenn to.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              id="rate"
              label="To manyèl: 1 USD ="
              suffix="HTG"
              value={rate}
              onChange={(v) => {
                setRate(v)
                const x = Number(v)
                update((d) => {
                  d.settings.usdRate = Number.isFinite(x) && x > 0 ? x : null
                })
              }}
            />
            <Field id="htg" label="Montan" suffix="HTG" value={htg} onChange={setHtg} />
          </div>
          {n(rate) > 0 && n(htg) >= 0 ? (
            <Result rows={[['Ekivalan', dollars(n(htg) / n(rate))]]} formula="USD = HTG / to" note="To a chanje chak jou. Verifye l avan chak kalkil." />
          ) : (
            <p className="text-sm text-muted-foreground">Antre yon to pou kalkile.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
