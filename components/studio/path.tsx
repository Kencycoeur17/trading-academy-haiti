'use client'
import Link from 'next/link'
import { ArrowUpRight, BookOpen, ChartNoAxesCombined, Languages, ListChecks } from 'lucide-react'
import { useLanguage } from './language'
export function StudyPath({ level = -1 }: { level?: number }) {
  const { t } = useLanguage()
  return (
    <section className="studio-banner">
      <div className="flex flex-wrap justify-between gap-2">
        <h2 className="font-semibold">
          {t('Antrènman pèsonèl', 'Entraînement personnel')} {level >= 0 ? ' · ' + t('Nivo ', 'Niveau ') + level : ''}
        </h2>
        <span className="text-xs text-emerald-200">{t('San lajan reyèl', 'Sans argent réel')}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          {
            href: '/app/defi' + (level >= 0 ? '?level=' + level : ''),
            label: t('Defi pratik', 'Défis pratiques'),
            icon: ListChecks,
          },
          { href: '/app/dictionary', label: t('Vokabilè', 'Vocabulaire'), icon: Languages },
          { href: '/app/market', label: t('Mache', 'Marchés'), icon: ChartNoAxesCombined },
          { href: '/app/academy', label: t('Leson', 'Leçons'), icon: BookOpen },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="rounded-xl border border-white/15 bg-white/5 p-3 text-sm hover:bg-white/15"
          >
            <Icon className="mb-2 size-5 text-emerald-300" />
            {label}
          </Link>
        ))}
      </div>
    </section>
  )
}
export function Focus({ counts }: { counts: number[] }) {
  const { t } = useLanguage()
  const total = counts.reduce((a, b) => a + b, 0)
  const focus = counts.slice(0, 8).indexOf(Math.max(...counts.slice(0, 8)))
  return (
    <section className="studio-banner">
      <p className="kicker">{t('Swivi pedagojik', 'Suivi pédagogique')}</p>
      <h2 className="my-2 text-xl font-semibold">
        {total > counts[8]
          ? t('Prepare yon atelye pou nivo ', 'Préparer un atelier pour le niveau ') + focus
          : t('Pa gen nivo an atant', 'Aucun niveau en attente')}
      </h2>
      <p className="text-sm">
        {t(
          'Elèv aktif selon premye nivo yo poko valide. Chwazi yon nivo pou w wè egzèsis yo.',
          'Élèves actifs par premier niveau non validé. Choisis un niveau pour consulter les exercices.',
        )}
      </p>
      <div className="my-4 grid grid-cols-4 gap-2 md:grid-cols-8">
        {counts.slice(0, 8).map((n, i) => (
          <Link key={i} className="rounded-lg bg-white/10 p-2 hover:bg-white/20" href={'/app/defi?level=' + i}>
            <span className="text-xs">
              {t('Nivo', 'Niv.')} {i}
            </span>
            <strong className="block text-xl">{n}</strong>
            <div className="mt-2 h-1 rounded bg-white/15">
              <div className="h-full rounded bg-emerald-300" style={{ width: (n * 100) / Math.max(1, total) + '%' }} />
            </div>
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap justify-between gap-3 text-sm">
        <span>
          {t('Tout nivo valide', 'Tous niveaux validés')} · {counts[8]} / {total}
        </span>
        <Link className="inline-flex gap-1 underline" href="/academy-portal?tab=announcements">
          {t('Ekri yon anons', 'Rédiger une annonce')}
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  )
}
