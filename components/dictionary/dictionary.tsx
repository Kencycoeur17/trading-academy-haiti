'use client'

import { useMemo, useState } from 'react'
import { Star } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/page-header'
import { GLOSSARY, type GlossaryCategory } from '@/lib/content'
import { update, useAppState } from '@/lib/store/store'
import { cn } from '@/lib/utils'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export function Dictionary() {
  const s = useAppState()
  const [q, setQ] = useState('')
  const [letter, setLetter] = useState<string | null>(null)
  const [cat, setCat] = useState<GlossaryCategory | 'all' | 'fav'>('all')
  const categories = useMemo(() => [...new Set(GLOSSARY.map((t) => t.category))], [])
  const available = useMemo(() => new Set(GLOSSARY.map((t) => t.en[0].toUpperCase())), [])

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return GLOSSARY.filter((g) => (cat === 'all' ? true : cat === 'fav' ? s.favorites.includes(g.en) : g.category === cat))
      .filter((g) => !letter || g.en[0].toUpperCase() === letter)
      .filter((g) => !t || [g.en, g.fr, g.ht, g.definition].join(' ').toLowerCase().includes(t))
      .sort((a, b) => a.en.localeCompare(b.en))
  }, [q, letter, cat, s.favorites])

  return (
    <div className="flex flex-col gap-5">
      <PageHeader eyebrow="Trading Dictionary" title="Diksyonè trileng" description={`${GLOSSARY.length} tèm an kreyòl, franse ak angle.`} />
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chèche yon mo nan nenpòt lang..." aria-label="Chèche yon tèm" className="max-w-md" />
      <div className="flex flex-wrap gap-1" role="group" aria-label="Filtre pa lèt">
        <button type="button" onClick={() => setLetter(null)} aria-pressed={letter === null} className={cn('size-8 rounded text-xs', letter === null ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>
          Tout
        </button>
        {LETTERS.map((l) => (
          <button key={l} type="button" disabled={!available.has(l)} onClick={() => setLetter(l)} aria-pressed={letter === l} className={cn('size-8 rounded font-mono text-xs disabled:opacity-30', letter === l ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>
            {l}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtre pa kategori">
        {(['all', 'fav', ...categories] as const).map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={cn('min-h-8 rounded-full border px-3 text-xs', cat === c ? 'border-primary bg-primary/15' : 'border-border text-muted-foreground')}>
            {c === 'all' ? 'Tout kategori' : c === 'fav' ? `Favori (${s.favorites.length})` : c}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {list.length} rezilta
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((t) => {
          const fav = s.favorites.includes(t.en)
          return (
            <li key={t.en} id={`term-${t.en}`} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{t.en}</p>
                  <p className="text-xs text-muted-foreground">
                    FR: {t.fr} · HT: {t.ht}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={fav}
                  aria-label={fav ? `Retire ${t.en} nan favori` : `Ajoute ${t.en} nan favori`}
                  onClick={() =>
                    update((d) => {
                      d.favorites = fav ? d.favorites.filter((f) => f !== t.en) : [...d.favorites, t.en]
                    })
                  }
                >
                  <Star className={cn('size-5', fav ? 'fill-gold text-gold' : 'text-muted-foreground')} />
                </button>
              </div>
              <p className="text-sm leading-relaxed">{t.definition}</p>
              {t.example && <p className="rounded-lg bg-muted p-2 text-sm leading-relaxed">Egzanp: {t.example}</p>}
              <p className="text-xs text-primary">{t.category}</p>
              {t.related && t.related.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  Wè tou:{' '}
                  {t.related.map((r, i) => (
                    <span key={r}>
                      <button
                        type="button"
                        className="underline hover:text-foreground"
                        onClick={() => {
                          setQ(r)
                          setLetter(null)
                          setCat('all')
                        }}
                      >
                        {r}
                      </button>
                      {i < t.related!.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
