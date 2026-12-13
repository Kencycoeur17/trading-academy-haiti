'use client'

import { useMemo, useState } from 'react'
import { Download, NotebookPen, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { EmptyState, PageHeader, Stat } from '@/components/page-header'
import { newId } from '@/components/quiz/quiz-runner'
import { logActivity, update, useAppState } from '@/lib/store/store'
import type { JournalEntry } from '@/lib/store/state'
import { dateOnly, money, pct, signed } from '@/lib/format'
import { download, toCsv } from '@/lib/export'
import { cn } from '@/lib/utils'

const EMOTIONS = ['Kalm', 'Konfyans', 'Laperèz', 'FOMO', 'Kòlè', 'Enpasyans', 'Kanpe sou plan']
const CONTEXTS = ['Tandans monte', 'Tandans desann', 'Lateral', 'Breakout', 'Pullback', 'Volatilite wo']
const select = 'h-10 rounded-md border border-input bg-background px-3 text-sm'

const empty = (): Omit<JournalEntry, 'id'> => ({ date: new Date().toISOString().slice(0, 10), asset: 'BTC fiktif', timeframe: '1H', context: CONTEXTS[0], side: 'buy', entry: null, exit: null, risk: null, result: null, emotions: [], discipline: 'Wi', reasoning: '', mistakes: '', lessons: '' })
const toNum = (v: string) => (v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : null)

export function Journal() {
  const s = useAppState()
  const [form, setForm] = useState(empty)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | JournalEntry['discipline']>('all')
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }))

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return [...s.journal]
      .filter((e) => filter === 'all' || e.discipline === filter)
      .filter((e) => !t || [e.asset, e.context, e.reasoning, e.mistakes, e.lessons, ...e.emotions].join(' ').toLowerCase().includes(t))
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [s.journal, q, filter])

  const stats = useMemo(() => {
    const j = s.journal
    const disciplined = j.filter((e) => e.discipline === 'Wi').length
    const withMistakes = j.filter((e) => e.mistakes.trim()).length
    const emo = new Map<string, number>()
    for (const e of j) for (const m of e.emotions) emo.set(m, (emo.get(m) ?? 0) + 1)
    const top = [...emo.entries()].sort((a, b) => b[1] - a[1])[0]
    return { disciplined: j.length ? (disciplined / j.length) * 100 : 0, withMistakes, top: top?.[0] ?? '—', total: j.reduce((n, e) => n + (e.result ?? 0), 0) }
  }, [s.journal])

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.reasoning.trim()) return toast.error('Ekri rezònman ou anvan ou sove.')
    const clean = { ...form, asset: form.asset.slice(0, 40), reasoning: form.reasoning.slice(0, 2000), mistakes: form.mistakes.slice(0, 2000), lessons: form.lessons.slice(0, 2000) }
    update((d) => {
      d.journal.push({ id: newId(), ...clean })
      logActivity(d, { kind: 'journal', label: `Jounal: ${clean.asset} (${clean.context})` })
    })
    setForm(empty())
    toast.success('Nòt jounal la sove.')
  }

  const rows = s.journal.map((e) => ({ ...e, emotions: e.emotions.join('; ') }))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Trading Journal"
        title="Jounal trading"
        description="Objektif jounal la se aprann nan erè ou yo ak respekte plan ou — pa konte gen."
        actions={
          <>
            <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => download('jounal.csv', toCsv(rows), 'text/csv')}>
              <Download className="size-4" /> CSV
            </Button>
            <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => download('jounal.json', JSON.stringify(s.journal, null, 2), 'application/json')}>
              <Download className="size-4" /> JSON
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Antre" value={s.journal.length} />
        <Stat label="Plan respekte" value={pct(stats.disciplined, 0)} tone="gain" />
        <Stat label="Erè analize" value={stats.withMistakes} />
        <Stat label="Emosyon ki pi souvan" value={stats.top} />
      </div>

      <form onSubmit={save} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-medium">Nouvo antre</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="date">Dat</Label>
            <Input id="date" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="asset">Aktif fiktif</Label>
            <Input id="asset" value={form.asset} maxLength={40} onChange={(e) => set('asset', e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="tf">Timeframe</Label>
            <select id="tf" className={select} value={form.timeframe} onChange={(e) => set('timeframe', e.target.value)}>
              {['15m', '1H', '4H', '1J'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="ctx">Sitiyasyon mache a</Label>
            <select id="ctx" className={select} value={form.context} onChange={(e) => set('context', e.target.value)}>
              {CONTEXTS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="side">Tip tranzaksyon</Label>
            <select id="side" className={select} value={form.side} onChange={(e) => set('side', e.target.value as JournalEntry['side'])}>
              <option value="buy">Acha</option>
              <option value="sell">Vant</option>
              <option value="none">Pa antre (obsèvasyon)</option>
            </select>
          </div>
          {(['entry', 'exit', 'risk', 'result'] as const).map((k) => (
            <div key={k} className="flex flex-col gap-1">
              <Label htmlFor={k}>{{ entry: 'Pri antre', exit: 'Pri sòti', risk: 'Risk planifye (G)', result: 'Rezilta simile (G)' }[k]}</Label>
              <Input id={k} type="number" inputMode="decimal" value={form[k] ?? ''} onChange={(e) => set(k, toNum(e.target.value))} />
            </div>
          ))}
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">Emosyon</legend>
          <div className="flex flex-wrap gap-2">
            {EMOTIONS.map((m) => {
              const on = form.emotions.includes(m)
              return (
                <button key={m} type="button" aria-pressed={on} onClick={() => set('emotions', on ? form.emotions.filter((x) => x !== m) : [...form.emotions, m])} className={cn('min-h-9 rounded-full border px-3 text-sm', on ? 'border-primary bg-primary/15' : 'border-border text-muted-foreground')}>
                  {m}
                </button>
              )
            })}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">Èske ou te respekte plan ou?</legend>
          <div className="flex gap-2">
            {(['Wi', 'An pati', 'Non'] as const).map((v) => (
              <button key={v} type="button" aria-pressed={form.discipline === v} onClick={() => set('discipline', v)} className={cn('min-h-9 rounded-lg border px-4 text-sm', form.discipline === v ? 'border-primary bg-primary/15' : 'border-border')}>
                {v}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-3 lg:grid-cols-3">
          {(['reasoning', 'mistakes', 'lessons'] as const).map((k) => (
            <div key={k} className="flex flex-col gap-1">
              <Label htmlFor={k}>{{ reasoning: 'Rezònman (obligatwa)', mistakes: 'Erè', lessons: 'Leson aprann' }[k]}</Label>
              <Textarea id={k} value={form[k]} maxLength={2000} onChange={(e) => set(k, e.target.value)} rows={3} />
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Kapti grafik: pou kenbe aplikasyon an lejè, pran yon screenshot sou telefòn ou epi dekri l nan rezònman an.</p>
        <Button type="submit" className="w-fit">
          Sove antre a
        </Button>
      </form>

      <section className="flex flex-col gap-3" aria-labelledby="entries">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="entries" className="font-medium">
            Antre yo ({list.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chèche..." className="h-9 w-48" aria-label="Chèche nan jounal la" />
            <select className={cn(select, 'h-9')} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Filtre disiplin">
              <option value="all">Tout</option>
              <option value="Wi">Plan respekte</option>
              <option value="An pati">An pati</option>
              <option value="Non">Plan pa respekte</option>
            </select>
          </div>
        </div>
        {list.length === 0 ? (
          <EmptyState icon={NotebookPen} title="Pa gen antre">
            Apre chak sesyon nan Lab la, ekri sa ou te panse ak sa ou te santi.
          </EmptyState>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {list.map((e) => (
              <li key={e.id} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">
                      {e.asset} · {e.timeframe} · {e.context}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {dateOnly(e.date)} · Plan: {e.discipline}
                      {e.risk !== null ? ` · Risk ${money(e.risk)}` : ''}
                      {e.result !== null ? ` · ${signed(e.result)}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Efase antre a"
                    className="text-muted-foreground hover:text-loss"
                    onClick={() =>
                      update((d) => {
                        d.journal = d.journal.filter((x) => x.id !== e.id)
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                {e.emotions.length > 0 && <p className="text-xs">Emosyon: {e.emotions.join(', ')}</p>}
                <p className="leading-relaxed">{e.reasoning}</p>
                {e.mistakes && <p className="leading-relaxed text-loss">Erè: {e.mistakes}</p>}
                {e.lessons && <p className="leading-relaxed text-gain">Leson: {e.lessons}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
