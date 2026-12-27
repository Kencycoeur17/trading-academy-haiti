'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, ArrowRight, MessagesSquare, RefreshCcw, Download, WifiOff } from 'lucide-react'
import { COURSES } from '@/lib/content'
import { plan, type Result } from '@/lib/study-plan'
import { useLanguage } from './language'
export function Notebook() {
  const { t } = useLanguage()
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
      <WifiOff className="size-5 text-primary" />
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="font-semibold">{t('Kaye san entènèt', 'Cahier hors ligne')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t(
            '8 nivo ak 48 kesyon. Sove fichye a, epi ouvri l menm san rezo.',
            '8 niveaux et 48 questions. Enregistre le fichier puis ouvre-le sans réseau.',
          )}
        </p>
      </div>
      <a href="/kaye" className="rounded-xl border px-4 py-3 text-sm font-medium">
        {t('Louvri', 'Ouvrir')}
      </a>
      <a
        href="/kaye"
        download="Trading-Academy-Haiti.html"
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
      >
        <Download size={16} />
        {t('Telechaje', 'Télécharger')}
      </a>
    </section>
  )
}
export function LearningPlan({
  done,
  results,
  account = false,
  threshold = 80,
}: {
  done: number[]
  results: Result[]
  account?: boolean
  threshold?: number
}) {
  const { t, fr } = useLanguage()
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const refresh = () => setNow(new Date())
    refresh()
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])
  const { review, next } = plan(done, results, threshold, now ?? new Date(0))
  const focus = now ? review[0] : undefined
  const level = focus?.level ?? next
  const title = (n: number) => (fr ? COURSES[n].fr : COURSES[n].title)
  const link =
    'flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/20 bg-white/5 p-3 text-sm hover:bg-white/15'
  return (
    <section className="studio-banner space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="kicker text-emerald-200">{t('Plan etid mwen', 'Mon plan d’étude')}</p>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
          {account ? t('Rezilta kont mwen', 'Résultats du compte') : t('Sou aparèy sa a', 'Sur cet appareil')}
        </span>
      </div>
      <div aria-live="polite">
        <h2 className="text-xl font-semibold tracking-tight">
          {level !== undefined
            ? (focus ? t('Revize', 'Réviser') : t('Aprann', 'Apprendre')) + ' · ' + title(level)
            : t('8 nivo valide', '8 niveaux validés')}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-200">
          {focus
            ? focus.weak
              ? t(
                  'Dènye nòt la se ' +
                    focus.last_percent +
                    '%. Objektif la se ' +
                    threshold +
                    '%. Gade egzanp lan ankò anvan ou refè quiz la.',
                  'Dernière note de ' +
                    focus.last_percent +
                    ' % pour un objectif de ' +
                    threshold +
                    ' %. Revois l’exemple avant de refaire le quiz.',
                )
              : t(
                  'Sa fè ' + focus.days + ' jou depi dènye quiz sa a. Eseye sonje repons yo anvan ou gade leson an.',
                  'Dernier quiz il y a ' + focus.days + ' jours. Essaie de retrouver les réponses de mémoire.',
                )
            : level !== undefined
              ? t(
                  'Li leson an, eseye defi yo epi verifye sa w aprann.',
                  'Lis la leçon, essaie les défis puis vérifie tes acquis.',
                )
              : t('Kontinye pratike ak egzamen an.', 'Poursuis avec les évaluations.')}
        </p>
      </div>
      {level !== undefined ? (
        <div className="grid gap-2 sm:grid-cols-3">
          <Link className={link} href={'/app/academy/' + level}>
            <BookOpen size={16} />
            {t('Leson', 'Leçon')} {level}
            <ArrowRight size={16} />
          </Link>
          <Link className={link} href={'/app/defi?level=' + level}>
            <RefreshCcw size={16} />
            {t('6 defi', '6 défis')}
            <ArrowRight size={16} />
          </Link>
          <Link className={link} href={account ? '/app/espace-eleve/' + level : '/app/academy/' + level + '#quiz'}>
            {account ? t('Quiz verifye', 'Quiz vérifié') : t('Quiz pratik', 'Quiz local')}
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <Link className={link} href={account ? '/app/lms?tab=exam' : '/app/quiz?mode=final'}>
          {t('Egzamen', 'Examen')}
          <ArrowRight size={16} />
        </Link>
      )}
      {now && review.length > 1 && (
        <details>
          <summary className="cursor-pointer text-sm">
            {t('Lòt leson pou revize', 'Autres révisions')} · {review.length - 1}
          </summary>
          {review.slice(1).map((r) => (
            <Link key={r.level} className="mt-2 block text-sm underline" href={'/app/academy/' + r.level}>
              {title(r.level)} · {r.last_percent}%
            </Link>
          ))}
        </details>
      )}
      <div className="flex flex-wrap justify-between gap-3 border-t border-white/15 pt-3 text-sm">
        {next !== undefined && focus && next !== focus.level && (
          <Link className="underline" href={'/app/academy/' + next}>
            {t('Kontinye nan nivo ', 'Continuer au niveau ')}
            {next}
          </Link>
        )}
        <Link
          className="inline-flex items-center gap-2 text-emerald-200 underline"
          href={account ? '/app/mesaj?level=' + (level ?? '') : '/app/espace-eleve'}
        >
          <MessagesSquare size={16} />
          {account
            ? t('Mande èd sou leson an', 'Demander de l’aide')
            : t('Konekte pou mande èd', 'Se connecter pour demander de l’aide')}
        </Link>
      </div>
    </section>
  )
}
