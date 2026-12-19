'use client'
import { useLanguage } from '@/components/studio/language'
import Link from 'next/link'
import { definitions } from '@/lib/content/definitions'

import { useMemo, useState } from 'react'
import { Star } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/page-header'
import { GLOSSARY, type GlossaryCategory } from '@/lib/content'
import { update, useAppState } from '@/lib/store/store'
import { cn } from '@/lib/utils'

const categoriesFr: Record<GlossaryCategory, string> = {
  'Finans pèsonèl': 'Finances personnelles',
  Mache: 'Marché',
  Lòd: 'Ordres',
  Kripto: 'Crypto',
  Grafik: 'Graphiques',
  Analiz: 'Analyse',
  Risk: 'Risque',
  'Sikoloji ak sekirite': 'Psychologie et sécurité',
  Pratik: 'Pratique',
}
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export function Dictionary() {
  const { fr, t: tr } = useLanguage()
  const s = useAppState()
  const [q, setQ] = useState('')
  const [letter, setLetter] = useState<string | null>(null)
  const [cat, setCat] = useState<GlossaryCategory | 'all' | 'fav'>('all')
  const categories = useMemo(() => [...new Set(GLOSSARY.map((t) => t.category))], [])
  const available = useMemo(() => new Set(GLOSSARY.map((t) => t.en[0].toUpperCase())), [])

  const list = useMemo(() => {
    const clean = (v: string) =>
      v
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
    const t = clean(q.trim())
    return GLOSSARY.filter((g) => (cat === 'all' ? true : cat === 'fav' ? s.favorites.includes(g.en) : g.category === cat))
      .filter((g) => !letter || g.en[0].toUpperCase() === letter)
      .filter((g) => !t || clean([g.en, g.fr, g.ht, g.definition, definitions[g.en]].join(' ')).includes(t))
      .sort((a, b) => a.en.localeCompare(b.en))
  }, [q, letter, cat, s.favorites])

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Trading Dictionary"
        title={tr('Diksyonè trileng', 'Dictionnaire trilingue')}
        description={`${GLOSSARY.length} ${tr('tèm an kreyòl, franse ak angle.', 'termes en créole, français et anglais.')} `}
      />
      <Link href="/app/defi" className="text-sm text-primary underline">
        {tr('Pratike ak kat memwa yo', 'Réviser avec les cartes mémoire')} →
      </Link>
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={tr('Chèche yon mo nan nenpòt lang...', 'Chercher un terme dans les trois langues…')}
        aria-label="Chèche yon tèm"
        className="max-w-md"
      />
      <div className="flex flex-wrap gap-1" role="group" aria-label="Filtre pa lèt">
        <button
          type="button"
          onClick={() => setLetter(null)}
          aria-pressed={letter === null}
          className={cn('size-8 rounded text-xs', letter === null ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}
        >
          {tr('Tout', 'Tous')}
        </button>
        {LETTERS.map((l) => (
          <button
            key={l}
            type="button"
            disabled={!available.has(l)}
            onClick={() => setLetter(l)}
            aria-pressed={letter === l}
            className={cn(
              'size-8 rounded font-mono text-xs disabled:opacity-30',
              letter === l ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtre pa kategori">
        {(['all', 'fav', ...categories] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={cn(
              'min-h-8 rounded-full border px-3 text-xs',
              cat === c ? 'border-primary bg-primary/15' : 'border-border text-muted-foreground',
            )}
          >
            {c === 'all'
              ? tr('Tout kategori', 'Toutes les catégories')
              : c === 'fav'
                ? `Favori (${s.favorites.length})`
                : fr
                  ? categoriesFr[c]
                  : c}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {list.length} {tr('rezilta', 'résultat(s)')}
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
                    FR · {t.fr} / HT · {t.ht}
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
              <p className="text-sm leading-relaxed">{fr ? (definitions[t.en] ?? t.definition) : t.definition}</p>
              {t.example && (
                <p className="rounded-lg bg-muted p-2 text-sm leading-relaxed">
                  {tr('Egzanp', 'Exemple en créole')} · {t.example}
                </p>
              )}
              <p className="text-xs text-primary">{fr ? categoriesFr[t.category] : t.category}</p>
              {t.related && t.related.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {tr('Wè tou', 'Voir aussi')}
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
