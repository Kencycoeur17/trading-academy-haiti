'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { AlertTriangle, RefreshCw, Star, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Disclaimer, PageHeader } from '@/components/page-header'
import { update, useAppState } from '@/lib/store/store'
import type { MarketCache } from '@/lib/store/state'
import { cn } from '@/lib/utils'

const STALE_MS = 10 * 60_000
const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n < 2 ? 4 : 2 })
const compact = (n: number | null) => (n === null ? '—' : n.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 }))

async function fetcher(url: string): Promise<MarketCache> {
  const res = await fetch(url)
  const body = await res.json()
  if (!res.ok) throw new Error(body.error ?? 'Erè enkoni')
  return body
}

export function MarketWatch() {
  const s = useAppState()
  const [q, setQ] = useState('')
  const [onlyWatch, setOnlyWatch] = useState(false)
  const { data, error, isLoading, isValidating, mutate } = useSWR('/api/market', fetcher, {
    refreshInterval: 120_000,
    revalidateOnFocus: false,
    dedupingInterval: 60_000,
    onSuccess: (d) =>
      update((st) => {
        st.market = { at: d.at, source: d.source, coins: d.coins }
      }),
  })

  const shown = data ?? s.market
  const fromCache = !data && !!s.market
  const stale = shown ? Date.now() - new Date(shown.at).getTime() > STALE_MS : false

  const coins = useMemo(() => {
    const t = q.trim().toLowerCase()
    return (shown?.coins ?? []).filter((c) => (!onlyWatch || s.watchlist.includes(c.id)) && (!t || `${c.name} ${c.symbol}`.toLowerCase().includes(t)))
  }, [shown, q, onlyWatch, s.watchlist])

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Market Watch"
        title="Obsève mache yo"
        description="Pri reyèl men ak reta, pou aprann li yon mache. Pa gen okenn siyal acha oswa vant."
        actions={
          <Button variant="outline" size="sm" onClick={() => mutate()} disabled={isValidating}>
            <RefreshCw className={cn('size-4', isValidating && 'animate-spin')} /> Rafrechi
          </Button>
        }
      />
      <Disclaimer>Done sa yo se pou obsèvasyon edikatif sèlman. Pa gen okenn rekòmandasyon, e pa achte okenn aktif sou baz paj sa a.</Disclaimer>

      <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4 text-sm" aria-live="polite">
        {shown ? (
          <>
            <p>
              <span className="text-muted-foreground">Sous:</span> {shown.source}
            </p>
            <p>
              <span className="text-muted-foreground">Mizajou:</span> {new Date(shown.at).toLocaleString('fr-FR')} · <span className="text-muted-foreground">Tip:</span> Done reyèl ak reta (jiska kèk minit)
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">Pa gen done ankò.</p>
        )}
        {error && (
          <p className="flex items-center gap-2 text-loss">
            {typeof navigator !== 'undefined' && !navigator.onLine ? <WifiOff className="size-4" /> : <AlertTriangle className="size-4" />}
            {error.message}
            {fromCache && ' Nap montre dènye done ki te sove sou aparèy la.'}
          </p>
        )}
        {stale && (
          <p className="flex items-center gap-2 text-gold">
            <AlertTriangle className="size-4" /> Done sa yo pase 10 minit. Yo ka pa reflete mache a kounye a.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chèche (BTC, Ethereum...)" aria-label="Chèche yon aktif" className="max-w-xs" />
        <Button variant={onlyWatch ? 'default' : 'outline'} onClick={() => setOnlyWatch((v) => !v)} aria-pressed={onlyWatch}>
          <Star className="size-4" /> Lis siveyans ({s.watchlist.length})
        </Button>
      </div>

      {isLoading && !shown ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Pri kriptomonnen</caption>
            <thead className="bg-muted text-left text-xs text-muted-foreground">
              <tr>
                <th className="p-3">
                  <span className="sr-only">Siveyans</span>
                </th>
                <th className="p-3">Aktif</th>
                <th className="p-3 text-right">Pri (USD)</th>
                <th className="p-3 text-right">24h</th>
                <th className="p-3 text-right">Volim 24h</th>
                <th className="p-3 text-right">Kapitalizasyon</th>
              </tr>
            </thead>
            <tbody>
              {coins.map((c) => {
                const watched = s.watchlist.includes(c.id)
                const stable = ['USDT', 'USDC'].includes(c.symbol)
                return (
                  <tr key={c.id} className="border-t border-border">
                    <td className="p-3">
                      <button
                        type="button"
                        aria-pressed={watched}
                        aria-label={watched ? `Retire ${c.name} nan lis siveyans` : `Ajoute ${c.name} nan lis siveyans`}
                        onClick={() =>
                          update((d) => {
                            d.watchlist = watched ? d.watchlist.filter((w) => w !== c.id) : [...d.watchlist, c.id]
                          })
                        }
                      >
                        <Star className={cn('size-4', watched ? 'fill-gold text-gold' : 'text-muted-foreground')} />
                      </button>
                    </td>
                    <td className="p-3">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.symbol}
                        {stable && ' · stablecoin'}
                      </p>
                    </td>
                    <td className="p-3 text-right font-mono">{usd(c.price)}</td>
                    <td className={cn('p-3 text-right font-mono', c.change24h === null ? '' : c.change24h >= 0 ? 'text-gain' : 'text-loss')}>{c.change24h === null ? '—' : `${c.change24h >= 0 ? '+' : ''}${c.change24h.toFixed(2)}%`}</td>
                    <td className="p-3 text-right font-mono">{compact(c.volume)}</td>
                    <td className="p-3 text-right font-mono">{compact(c.marketCap)}</td>
                  </tr>
                )
              })}
              {coins.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-muted-foreground">
                    {shown ? 'Okenn aktif pa koresponn.' : 'Pa gen koneksyon e pa gen done sove. Eseye ankò lè rezo a tounen.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">Variasyon 24h la pa di anyen sou sa ki pral rive. Stablecoin yo ka pèdi parite yo ak dola a tou.</p>
    </div>
  )
}
