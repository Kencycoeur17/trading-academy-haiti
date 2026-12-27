import { Sparkles, Star } from 'lucide-react'
import { learningStars, TOTAL_LEARNING_STARS, type FeaturedLearner } from '@/lib/cohort/recognition'

type RecognitionProps = {
  completedLevels: readonly number[]
  /** Pass only the already-approved projection for authenticated group members. */
  featured?: readonly FeaturedLearner[]
}

export function Recognition({ completedLevels, featured }: RecognitionProps) {
  const stars = learningStars(completedLevels)

  return (
    <div className={featured === undefined ? undefined : 'grid gap-4 lg:grid-cols-2'}>
      <section aria-label="Zetwal aprantisaj ou" className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold">
            <Star className="size-5 shrink-0 text-gold" aria-hidden="true" /> Zetwal aprantisaj ou
          </h2>
          <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-sm font-semibold">
            {stars}/{TOTAL_LEARNING_STARS} zetwal
          </span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Chak nivo ou valide vo yon zetwal. Pwofi fiktif pa bay zetwal.
        </p>
        <div
          role="progressbar"
          aria-label="Pwogrè zetwal"
          aria-valuemin={0}
          aria-valuemax={TOTAL_LEARNING_STARS}
          aria-valuenow={stars}
          className="h-2 overflow-hidden rounded-full bg-primary/20"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${(stars / TOTAL_LEARNING_STARS) * 100}%` }} />
        </div>
        <p className="text-sm">
          {stars === 0
            ? 'Valide premye quiz nivo ou pou jwenn premye zetwal ou.'
            : stars === TOTAL_LEARNING_STARS
              ? 'Bravo! Ou valide tout nivo yo.'
              : 'Kontinye aprann nan ritm pa w. Chak nivo se yon nouvo pa.'}
        </p>
      </section>

      {featured !== undefined && (
        <section aria-label="Elèv an vedèt" className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Sparkles className="size-5 shrink-0 text-gold" aria-hidden="true" /> Elèv an vedèt
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            N ap selebre nivo elèv yo valide. Se sèlman tinon elèv ki chwazi parèt nou montre.
          </p>
          {featured.length === 0 ? (
            <p className="rounded-lg bg-muted p-3 text-sm">Poko gen elèv ki parèt isit la.</p>
          ) : (
            <ul className="grid gap-2">
              {featured.map(({ alias, stars: featuredStars }) => (
                <li key={alias} className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-muted px-3 py-2 text-sm">
                  <span className="min-w-0 break-all font-medium">{alias}</span>
                  <span className="flex items-center gap-1.5">
                    <Star className="size-4 fill-current text-gold" aria-hidden="true" /> {featuredStars} zetwal
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
