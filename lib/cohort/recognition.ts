export type FeatureCandidate = {
  /** A separate, approved display handle, never the student's private name. */
  publicAlias: string
  completedLevels: readonly number[]
  featureOptIn: boolean
  isMinor: boolean | null
}

export type FeaturedLearner = { alias: string; stars: number }

export const TOTAL_LEARNING_STARS = 8
const FEATURE_SLOTS = 3

/** Each independently validated course level earns exactly one star. */
export function learningStars(completedLevels: readonly number[]): number {
  return new Set(completedLevels.filter((level) => Number.isInteger(level) && level >= 0 && level < TOTAL_LEARNING_STARS)).size
}

function compareStable(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0
}

/** Validate presentation, not anonymity: approve a separate pseudonym before use. */
export function normalizePublicAlias(raw: string): string | null {
  const alias = raw.normalize('NFC').trim()
  return /^(?=.{3,20}$)\p{L}[\p{L}\p{N}_-]*$/u.test(alias) ? alias : null
}

/** Call on the server using verified progress. Only alias and stars leave it. */
export function selectFeatured(candidates: readonly FeatureCandidate[]): FeaturedLearner[] {
  const eligible = candidates.flatMap((student) => {
    if (student.featureOptIn !== true || student.isMinor !== false) return []
    const alias = normalizePublicAlias(student.publicAlias)
    const stars = learningStars(student.completedLevels)
    return alias && stars > 0 ? [{ alias, stars }] : []
  })
  eligible.sort((a, b) => b.stars - a.stars
    || compareStable(a.alias.toLowerCase(), b.alias.toLowerCase())
    || compareStable(a.alias, b.alias))
  const seen = new Set<string>()
  return eligible.filter(({ alias }) => {
    const key = alias.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).slice(0, FEATURE_SLOTS)
}
