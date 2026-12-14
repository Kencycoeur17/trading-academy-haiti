import { describe, expect, it } from 'vitest'
import { learningStars, selectFeatured, type FeatureCandidate } from '@/lib/cohort/recognition'

const candidate = (overrides: Partial<FeatureCandidate> = {}): FeatureCandidate => ({
  publicAlias: 'Mangou7', completedLevels: [0, 1], featureOptIn: true, isMinor: false, ...overrides,
})

describe('learning stars', () => {
  it('rewards each valid curriculum milestone once, with no virtual profit input', () => {
    expect(learningStars([0, 0, 1, 7, -1, 8, 1.5, NaN, Infinity])).toBe(3)
    expect(learningStars([0, 1, 2, 3, 4, 5, 6, 7])).toBe(8)
    expect(learningStars([])).toBe(0)
  })
})

describe('featured learners', () => {
  it('excludes minors, unknown ages, opt-outs, learners without a validated level and non-handle aliases', () => {
    expect(selectFeatured([
      candidate(),
      candidate({ publicAlias: 'Minè7', isMinor: true }),
      candidate({ publicAlias: 'Laj7', isMinor: null }),
      candidate({ publicAlias: 'Privé7', featureOptIn: false }),
      candidate({ publicAlias: 'Start7', completedLevels: [] }),
      candidate({ publicAlias: 'person@example.com' }),
      candidate({ publicAlias: 'Name Surname' }),
      candidate({ publicAlias: '50912341234' }),
    ])).toEqual([{ alias: 'Mangou7', stars: 2 }])
  })

  it('is stable, case-insensitively de-duplicates aliases, and caps cards at three', () => {
    const learners = [
      candidate({ publicAlias: 'Zeb7', completedLevels: [0, 1, 2, 3] }),
      candidate({ publicAlias: 'AAk7', completedLevels: [0, 1, 2] }),
      candidate({ publicAlias: 'aak7', completedLevels: [0, 1, 2] }),
      candidate({ publicAlias: 'Beta7', completedLevels: [0, 1, 2] }),
      candidate({ publicAlias: 'Chapo7', completedLevels: [0, 1, 2] }),
    ]
    const expected = [{ alias: 'Zeb7', stars: 4 }, { alias: 'AAk7', stars: 3 }, { alias: 'Beta7', stars: 3 }]
    expect(selectFeatured(learners)).toEqual(expected)
    expect(selectFeatured([...learners].reverse())).toEqual(expected)
  })

  it('returns an empty list rather than publishing test or placeholder learners', () => {
    expect(selectFeatured([])).toEqual([])
  })
})
