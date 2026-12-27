'use client'
import { useLanguage } from '@/components/studio/language'
import { Currency } from './currency'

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
const usd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n < 2 ? 4 : 2 })
const compact = (n: number | null) =>
  n === null ? '—' : n.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 })

async function fetcher(url: string): Promise<MarketCache> {
  const res = await fetch(url)
  const body = await res.json()
  if (!res.ok) throw new Error(body.error ?? 'Erè enkoni')
  return body
}

export function MarketWatch() {
  const { fr, t: tr } = useLanguage()
  const s = useAppState()
  const [q, setQ] = useState('')
  const [onlyWatch, setOnlyWatch] = useState(false)
  const { data, error, isLoading, isValidating, mutate } = useSWR('/api/market', fetcher, {
    refreshInterval: 120_000,
    shouldRetryOnError: false,
    revalidateOnFocus: false,
    dedupingInterval: 60_000,
    onSuccess: (d) =>
      update((st) => {
        st.market = { at: d.at, source: d.source, coins: d.coins }
      }),
  })

  const shown = data ?? s.market
  const fromCache = !!shown && (!data || !!error)
  const stale = shown ? Date.now() - new Date(shown.at).getTime() > STALE_MS : false

  const coins = useMemo(() => {
    const t = q.trim().toLowerCase()
    return (shown?.coins ?? []).filter(
      (c) => (!onlyWatch || s.watchlist.includes(c.id)) && (!t || `${c.name} ${c.symbol}`.toLowerCase().includes(t)),
    )
  }, [shown, q, onlyWatch, s.watchlist])

  const changes = coins.filter((c) => c.change24h !== null)
  const range = Math.max(1, ...changes.map((c) => Math.abs(c.change24h!)))
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Market Watch"
        title={tr('Obsève mache yo', 'Observer les marchés')}
        description={tr(
          'Pri reyèl men ak reta, pou aprann li yon mache. Pa gen okenn siyal acha oswa vant.',
          'Cours différés à usage pédagogique. Aucun signal d’achat ou de vente.',
        )}
        actions={
          <Button variant="outline" size="sm" onClick={() => mutate()} disabled={isValidating}>
            <RefreshCw className={cn('size-4', isValidating && 'animate-spin')} /> {tr('Rafrechi', 'Actualiser')}
          </Button>
        }
      />
      <Currency fallback={!!error || (!!shown && !shown.coins.length)} />
      <Disclaimer>
        {tr(
          'Done sa yo se pou obsèvasyon edikatif sèlman. Pa gen okenn rekòmandasyon, e pa achte okenn aktif sou baz paj sa a.',
          'Données éducatives uniquement. Ces cours ne constituent pas des recommandations.',
        )}
      </Disclaimer>

      <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4 text-sm" aria-live="polite">
        {shown ? (
          <>
            <p>
              <span className="text-muted-foreground">Sous:</span> {shown.source}
            </p>
            <p>
              <span className="text-muted-foreground">{tr('Mizajou', 'Relevé')}</span>{' '}
              {new Date(shown.at).toLocaleString('fr-FR')} · <span className="text-muted-foreground">Tip:</span>{' '}
              {tr('Done reyèl ak reta (jiska kèk minit)', 'Données différées')}
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">{tr('Pa gen done ankò.', 'Aucune donnée reçue.')}</p>
        )}
        {error && (
          <p className="flex items-center gap-2 text-loss">
            {typeof navigator !== 'undefined' && !navigator.onLine ? (
              <WifiOff className="size-4" />
            ) : (
              <AlertTriangle className="size-4" />
            )}
            {fr ? 'Actualisation CoinGecko indisponible.' : error.message}
            {fromCache &&
              tr(' N ap montre dènye done ki te sove sou aparèy la.', ' Derniers cours conservés sur cet appareil.')}
          </p>
        )}
        {stale && (
          <p className="flex items-center gap-2 text-gold">
            <AlertTriangle className="size-4" /> Done sa yo pase 10 minit. Yo ka pa reflete mache a kounye a.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={tr('Chèche (BTC, Ethereum...)', 'Rechercher (BTC, Ethereum…)')}
          aria-label="Chèche yon aktif"
          className="max-w-xs"
        />
        <Button variant={onlyWatch ? 'default' : 'outline'} onClick={() => setOnlyWatch((v) => !v)} aria-pressed={onlyWatch}>
          <Star className="size-4" /> {tr('Lis siveyans', 'Ma sélection')} ({s.watchlist.length})
        </Button>
      </div>

      {!!changes.length && (
        <figure className="space-y-3 rounded-2xl border bg-card p-4">
          <figcaption className="font-semibold">
            {tr('Konpare varyasyon yo sou 24 èdtan', 'Comparer les variations sur 24 h')}
          </figcaption>
          <p className="text-xs text-muted-foreground">
            {tr(
              'Mitan an se zewo. Bès sou bò goch, ogmantasyon sou bò dwat.',
              'Le centre représente zéro. Baisses à gauche, hausses à droite.',
            )}
          </p>
          {changes.map((c) => {
            const v = c.change24h!
            return (
              <div key={c.id} className="grid grid-cols-[3.5rem_1fr_5rem] items-center gap-2 font-mono text-xs">
                <span>{c.symbol}</span>
                <div className="relative h-3 bg-muted">
                  <div className="absolute top-0 left-1/2 h-full w-px bg-muted-foreground" />
                  <div
                    className={'absolute top-0 h-full rounded-sm ' + (v < 0 ? 'right-1/2 bg-loss' : 'left-1/2 bg-gain')}
                    style={{ width: (Math.abs(v) * 50) / range + '%' }}
                  />
                </div>
                <span className="text-right">
                  {v > 0 ? '+' : ''}
                  {v.toFixed(2)}%
                </span>
              </div>
            )
          })}
        </figure>
      )}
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
                <th className="p-3">{tr('Aktif', 'Actif')}</th>
                <th className="p-3 text-right">{tr('Pri', 'Prix')} (USD)</th>
                <th className="p-3 text-right">24h</th>
                <th className="p-3 text-right">{tr('Volim 24h', 'Volume 24 h')}</th>
                <th className="p-3 text-right">{tr('Kapitalizasyon', 'Capitalisation')}</th>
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
                    <td
                      className={cn(
                        'p-3 text-right font-mono',
                        c.change24h === null ? '' : c.change24h >= 0 ? 'text-gain' : 'text-loss',
                      )}
                    >
                      {c.change24h === null ? '—' : `${c.change24h >= 0 ? '+' : ''}${c.change24h.toFixed(2)}%`}
                    </td>
                    <td className="p-3 text-right font-mono">{compact(c.volume)}</td>
                    <td className="p-3 text-right font-mono">{compact(c.marketCap)}</td>
                  </tr>
                )
              })}
              {coins.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-muted-foreground">
                    {shown?.coins.length
                      ? tr('Okenn aktif pa koresponn.', 'Aucun actif correspondant.')
                      : tr('Pa gen done CoinGecko pou kounye a.', 'Cours CoinGecko indisponibles.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        {tr(
          'Variasyon 24h la pa di anyen sou sa ki pral rive. Stablecoin yo ka pèdi parite yo ak dola a tou.',
          'La variation sur 24 h ne prédit pas la suite. Un stablecoin peut perdre sa parité.',
        )}
      </p>
    </div>
  )
}
