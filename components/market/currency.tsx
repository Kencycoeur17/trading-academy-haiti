'use client'
import { useState } from 'react'
import useSWR from 'swr'
import { useLanguage } from '@/components/studio/language'
import { ArrowLeftRight } from 'lucide-react'
type Rates = { rates: Record<string, number>; at: string }
async function load(url: string): Promise<Rates> {
  const res = await fetch(url)
  if (!res.ok) throw Error()
  return res.json()
}
export function Currency({ fallback }: { fallback: boolean }) {
  const { t } = useLanguage()
  const { data, error, mutate, isValidating } = useSWR('/api/change', load, {
    refreshInterval: 300000,
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  })
  const [amount, set] = useState('10')
  const [reverse, swap] = useState(false)
  const value = Number(amount.replace(',', '.'))
  const fmt = (n: number) => n.toLocaleString('fr-HT', { maximumFractionDigits: 5 })
  if (!data)
    return (
      <p role="status">
        {error ? t('To chanj yo pa disponib.', 'Taux indisponibles.') : t('N ap chaje to yo…', 'Chargement des taux…')}{' '}
        {error && (
          <button className="underline" onClick={() => mutate()}>
            {t('Eseye ankò', 'Réessayer')}
          </button>
        )}
      </p>
    )
  const { rates, at } = data
  const base = reverse ? 'HTG' : 'USD',
    target = reverse ? 'USD' : 'HTG'
  const result = reverse ? value / rates.HTG : value * rates.HTG
  return (
    <section className="studio-banner space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{t('Konprann to chanj yo', 'Comprendre le change')}</h2>
        <button disabled={isValidating} onClick={() => mutate()} className="text-sm underline">
          {t('Mete to yo ajou', 'Actualiser les taux')}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {['HTG', 'DOP', 'EUR', 'CAD'].map((k) => (
          <div className="rounded-lg bg-white/10 p-3" key={k}>
            <p className="font-mono text-xs text-emerald-200">USD / {k}</p>
            <b>{rates[k] ? fmt(rates[k]) : '—'}</b>
          </div>
        ))}
      </div>
      {rates.HTG && (
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-0 items-center gap-2">
            <input
              aria-label={base}
              inputMode="decimal"
              className="w-28 rounded-xl border border-white/30 bg-black/20 p-3"
              value={amount}
              onChange={(e) => set(e.target.value)}
              maxLength={12}
            />
            {base}
          </label>
          <button
            aria-label={t('Envèse lajan yo', 'Inverser les devises')}
            onClick={() => swap(!reverse)}
            className="rounded-full border border-white/40 p-2"
          >
            <ArrowLeftRight size={18} />
          </button>
          <output className="font-mono text-xl text-emerald-200">
            {/^\d+([.,]\d*)?$/.test(amount) && Number.isFinite(result) ? fmt(result) + ' ' + target : '—'}
          </output>
        </div>
      )}
      <p className="text-sm">
        {t(
          'To endikatif san frè. Bank ak biwo chanj yo ka gen lòt pri.',
          'Taux indicatifs hors frais. Les cours des banques et bureaux de change peuvent différer.',
        )}
      </p>
      {fallback && (
        <div>
          <h3 className="mb-2 font-medium">{t('Lòt sous pri an USD', 'Autre source de prix en USD')}</h3>
          <div className="flex flex-wrap gap-3">
            {['BTC', 'ETH', 'SOL', 'USDC', 'USDT', 'XRP', 'ADA']
              .filter((s) => rates[s])
              .map((s) => (
                <span key={s} className="rounded-lg bg-white/10 p-2 text-sm">
                  {s} · {fmt(1 / rates[s])}
                </span>
              ))}
          </div>
        </div>
      )}
      <p className="text-xs text-slate-200">
        Coinbase · {t('Done resevwa', 'Relevé reçu')}{' '}
        {new Date(at).toLocaleString('fr-HT', { timeZone: 'America/Port-au-Prince' })} (Haïti){' '}
        {error && t('· Dènye done sove', '· Dernier relevé en mémoire')}
      </p>
    </section>
  )
}
