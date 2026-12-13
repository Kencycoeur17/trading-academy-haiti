'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { PageHeader, Stat } from '@/components/page-header'
import { newId } from '@/components/quiz/quiz-runner'
import { update, useAppState } from '@/lib/store/store'
import type { BudgetLine } from '@/lib/store/state'
import { money, pct } from '@/lib/format'

const KIND_LABEL: Record<BudgetLine['kind'], string> = { income: 'Revni', need: 'Bezwen', want: 'Anvi', saving: 'Epay', debt: 'Dèt' }
const select = 'h-10 rounded-md border border-input bg-background px-3 text-sm'

function Num({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function Budget() {
  const s = useAppState()
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [kind, setKind] = useState<BudgetLine['kind']>('need')
  const sum = (k: BudgetLine['kind']) => s.budget.filter((b) => b.kind === k).reduce((n, b) => n + b.amount, 0)
  const income = sum('income')
  const out = sum('need') + sum('want') + sum('saving') + sum('debt')
  const balance = income - out

  const add = (e: React.FormEvent) => {
    e.preventDefault()
    const a = Number(amount)
    if (!label.trim() || !Number.isFinite(a) || a <= 0 || a > 100_000_000) return
    update((d) => {
      d.budget.push({ id: newId(), label: label.trim().slice(0, 40), amount: a, kind })
    })
    setLabel('')
    setAmount('')
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-muted-foreground">Done bidjè ou yo rete sou aparèy sa a sèlman. Egzanp: yon etidyan ki touche 15 000 G pa mwa nan yon ti djòb.</p>
      <form onSubmit={add} className="grid gap-3 sm:grid-cols-4">
        <div className="flex flex-col gap-1">
          <Label htmlFor="bl">Liy</Label>
          <Input id="bl" value={label} maxLength={40} onChange={(e) => setLabel(e.target.value)} placeholder="Ex: Transpò" />
        </div>
        <Num id="ba" label="Montan (G / mwa)" value={amount} onChange={setAmount} />
        <div className="flex flex-col gap-1">
          <Label htmlFor="bk">Kategori</Label>
          <select id="bk" className={select} value={kind} onChange={(e) => setKind(e.target.value as BudgetLine['kind'])}>
            {Object.entries(KIND_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" className="self-end">
          <Plus className="size-4" /> Ajoute
        </Button>
      </form>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Revni" value={money(income)} tone="gain" />
        <Stat label="Depans total" value={money(out)} tone="loss" />
        <Stat label="Balans" value={money(balance)} tone={balance >= 0 ? 'gain' : 'loss'} />
        <Stat label="To epay" value={income ? pct((sum('saving') / income) * 100, 0) : '—'} hint="Objektif: omwen 10%" />
      </div>
      {income > 0 && (
        <p className="rounded-xl bg-muted p-3 text-sm leading-relaxed">
          Règ 50/30/20 kòm referans: bezwen {money(income * 0.5)}, anvi {money(income * 0.3)}, epay ak dèt {money(income * 0.2)}. Ou menm: bezwen {pct((sum('need') / income) * 100, 0)}, anvi {pct((sum('want') / income) * 100, 0)}, epay+dèt {pct(((sum('saving') + sum('debt')) / income) * 100, 0)}.
          {balance < 0 && ' Atansyon: ou depanse plis pase sa ou touche.'}
        </p>
      )}
      <ul className="flex flex-col divide-y divide-border rounded-xl border border-border">
        {s.budget.length === 0 && <li className="p-4 text-sm text-muted-foreground">Ajoute revni ou ak depans ou pou kòmanse.</li>}
        {s.budget.map((b) => (
          <li key={b.id} className="flex items-center justify-between gap-2 p-3 text-sm">
            <span>
              {b.label} <span className="text-xs text-muted-foreground">· {KIND_LABEL[b.kind]}</span>
            </span>
            <span className="flex items-center gap-3 font-mono">
              {money(b.amount)}
              <button
                type="button"
                aria-label={`Efase ${b.label}`}
                className="text-muted-foreground hover:text-loss"
                onClick={() =>
                  update((d) => {
                    d.budget = d.budget.filter((x) => x.id !== b.id)
                  })
                }
              >
                <Trash2 className="size-4" />
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Emergency() {
  const [monthly, setMonthly] = useState('12000')
  const [months, setMonths] = useState('3')
  const [save, setSave] = useState('1500')
  const target = Number(monthly) * Number(months)
  const time = Number(save) > 0 ? Math.ceil(target / Number(save)) : null
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Num id="em" label="Depans esansyèl pa mwa (G)" value={monthly} onChange={setMonthly} />
        <Num id="en" label="Kantite mwa pou kouvri" value={months} onChange={setMonths} />
        <Num id="es" label="Epay pa mwa (G)" value={save} onChange={setSave} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Objektif fon ijans" value={money(target)} tone="gold" />
        <Stat label="Tan pou rive" value={time ? `${time} mwa` : '—'} />
      </div>
      <p className="text-sm leading-relaxed">Yon fon ijans se lajan ou pa janm mete nan trading. Li la pou maladi, pèt travay oswa reparasyon. Kenbe l kote ou ka jwenn li rapid, tankou yon kont epay oswa MonCash separe.</p>
    </div>
  )
}

function Interest() {
  const [p, setP] = useState('5000')
  const [r, setR] = useState('6')
  const [y, setY] = useState('10')
  const P = Number(p)
  const R = Number(r) / 100
  const Y = Math.min(50, Math.max(0, Math.floor(Number(y))))
  const ok = P > 0 && R >= 0 && R <= 1 && Y > 0
  const data = ok ? Array.from({ length: Y + 1 }, (_, t) => ({ ane: t, senp: Math.round(P * (1 + R * t)), konpoze: Math.round(P * (1 + R) ** t) })) : []
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Num id="ip" label="Kapital (G)" value={p} onChange={setP} />
        <Num id="ir" label="To pa ane (%)" value={r} onChange={setR} />
        <Num id="iy" label="Ane (maks 50)" value={y} onChange={setY} />
      </div>
      {ok && (
        <>
          <ChartContainer config={{ senp: { label: 'Enterè senp', color: 'var(--chart-3)' }, konpoze: { label: 'Enterè konpoze', color: 'var(--chart-1)' } }} className="h-56 w-full">
            <LineChart data={data}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="ane" />
              <YAxis width={64} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line dataKey="senp" stroke="var(--color-senp)" dot={false} />
              <Line dataKey="konpoze" stroke="var(--color-konpoze)" dot={false} strokeWidth={2} />
            </LineChart>
          </ChartContainer>
          <p className="font-mono text-xs text-muted-foreground">Senp: P × (1 + r × t) = {money(data[Y].senp)} · Konpoze: P × (1 + r)^t = {money(data[Y].konpoze)}</p>
          <p className="text-sm leading-relaxed">Enterè konpoze travay pou ou lè w ap epaye, men li travay kont ou lè w gen dèt (kat kredi, ti kòb ponya). Menm fòmil la.</p>
        </>
      )}
    </div>
  )
}

function Inflation() {
  const [amount, setAmount] = useState('10000')
  const [rate, setRate] = useState('20')
  const [years, setYears] = useState('5')
  const A = Number(amount)
  const I = Number(rate) / 100
  const Y = Math.min(30, Math.max(0, Math.floor(Number(years))))
  const ok = A > 0 && I > -1 && I <= 5 && Y > 0
  const data = ok ? Array.from({ length: Y + 1 }, (_, t) => ({ ane: t, pouvwa: Math.round(A / (1 + I) ** t) })) : []
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-muted-foreground">Antre yon to enflasyon ou verifye nan yon sous ofisyèl (ex: IHSI oswa BRH). Valè pa defo a se yon egzanp pedagojik sèlman.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Num id="fa" label="Montan jodi a (G)" value={amount} onChange={setAmount} />
        <Num id="fr" label="Enflasyon pa ane (%)" value={rate} onChange={setRate} />
        <Num id="fy" label="Ane (maks 30)" value={years} onChange={setYears} />
      </div>
      {ok && (
        <>
          <ChartContainer config={{ pouvwa: { label: "Pouvwa d'acha", color: 'var(--chart-4)' } }} className="h-52 w-full">
            <BarChart data={data}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="ane" />
              <YAxis width={64} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="pouvwa" fill="var(--color-pouvwa)" radius={4} />
            </BarChart>
          </ChartContainer>
          <p className="text-sm leading-relaxed">
            Apre {Y} ane, {money(A)} ap achte sa {money(data[Y].pouvwa)} achte jodi a. Se pou sa lajan ki dòmi anba matla pèdi valè.
          </p>
        </>
      )}
    </div>
  )
}

const CONCEPTS = [
  { t: 'Envestisman', d: 'Achte yon bagay ki pwodui valè sou plizyè ane (yon biznis, aksyon yon konpayi, edikasyon). Ou konte sou kwasans, pa sou mouvman pri chak jou.' },
  { t: 'Trading', d: 'Achte ak vann sou tan kout pou pwofite mouvman pri. Li mande konesans, disiplin ak jesyon risk. Pifò debitan pèdi lajan.' },
  { t: 'Spekilasyon', d: 'Pran gwo risk sou yon bagay san analiz serye, an espere yon gwo gen rapid. Sa pi pre jwèt aza pase envestisman.' },
  { t: 'Dèt', d: 'Peye dèt ki gen gwo enterè anvan ou panse a trading. Rembouse yon dèt 10% pa mwa se yon «rannman» garanti 10%.' },
]

export function FinancialSchool() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Financial School" title="Lekòl finans" description="Fondasyon an anvan trading: bidjè, epay, dèt, enterè ak enflasyon, an goud." />
      <Tabs defaultValue="budget" className="flex flex-col gap-4">
        <TabsList className="flex h-auto flex-wrap justify-start">
          <TabsTrigger value="budget">Bidjè</TabsTrigger>
          <TabsTrigger value="emergency">Fon ijans</TabsTrigger>
          <TabsTrigger value="interest">Enterè</TabsTrigger>
          <TabsTrigger value="inflation">Enflasyon</TabsTrigger>
          <TabsTrigger value="concepts">Envestisman vs trading</TabsTrigger>
        </TabsList>
        <TabsContent value="budget">
          <Budget />
        </TabsContent>
        <TabsContent value="emergency">
          <Emergency />
        </TabsContent>
        <TabsContent value="interest">
          <Interest />
        </TabsContent>
        <TabsContent value="inflation">
          <Inflation />
        </TabsContent>
        <TabsContent value="concepts">
          <ul className="grid gap-3 md:grid-cols-2">
            {CONCEPTS.map((c) => (
              <li key={c.t} className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4">
                <p className="font-medium">{c.t}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{c.d}</p>
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  )
}
