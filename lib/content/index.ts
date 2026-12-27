import {studioTerms} from './studio'
import coursesData from './courses.data.json'
import supplementaryData from './supplementary.data.json'
import glossaryData from './glossary.data.json'
import resourcesData from './resources.data.json'
import { EXTRA_QUESTIONS } from './questions'
import { EXTRA_TERMS } from './terms'

export type Question = {
  id: string
  prompt: string
  options: string[]
  answer: number
  explanation: string
  /** Bank topic used for filtering and review. */
  topic?: string
}

export type Course = {
  level: number
  title: string
  fr: string
  en: string
  goal: string
  theory: string[]
  demo: string
  exercise: string
  correction: string
  questions: Question[]
}

export type GlossaryCategory = 'Finans pèsonèl' | 'Mache' | 'Lòd' | 'Kripto' | 'Grafik' | 'Analiz' | 'Risk' | 'Sikoloji ak sekirite' | 'Pratik'

export type Term = { en: string; fr: string; ht: string; definition: string; example?: string; category: GlossaryCategory; related?: string[] }

export type Resource = { name: string; description: string; url: string; platforms: string; note: string; kind: 'Edikasyon' | 'Done mache' | 'Platfòm ak kont demo' }

export const COURSES = (coursesData as unknown as (Omit<Course, "questions"> & { questions: Question[] })[]).map((c) => ({
  ...c,
  questions: c.questions.map((q) => ({ ...q, topic: `level-${c.level}` })),
})) as Course[]

/** Category for each of the 45 original v1 glossary terms, in order. */
const LEGACY_CATEGORIES: GlossaryCategory[] = [
  ...Array<GlossaryCategory>(5).fill('Finans pèsonèl'),
  ...Array<GlossaryCategory>(9).fill('Mache'),
  ...Array<GlossaryCategory>(3).fill('Lòd'),
  ...Array<GlossaryCategory>(4).fill('Kripto'),
  ...Array<GlossaryCategory>(7).fill('Grafik'),
  ...Array<GlossaryCategory>(7).fill('Analiz'),
  ...Array<GlossaryCategory>(5).fill('Risk'),
  ...Array<GlossaryCategory>(3).fill('Sikoloji ak sekirite'),
  ...Array<GlossaryCategory>(2).fill('Pratik'),
]

export const GLOSSARY: Term[] = [
  ...(glossaryData as Omit<Term, 'category'>[]).map((t, i) => ({ ...t, category: LEGACY_CATEGORIES[i] ?? 'Mache' })),
  ...EXTRA_TERMS, ...studioTerms,
].sort((a, b) => a.en.localeCompare(b.en))

const RESOURCE_KINDS: Record<string, Resource['kind']> = {
  TradingView: 'Done mache',
  'Binance Academy': 'Edikasyon',
  CoinGecko: 'Done mache',
  CoinMarketCap: 'Done mache',
  Investopedia: 'Edikasyon',
  'MetaTrader 5': 'Platfòm ak kont demo',
}

export const RESOURCES: Resource[] = (resourcesData as Omit<Resource, 'kind'>[]).map((r) => ({ ...r, kind: RESOURCE_KINDS[r.name] ?? 'Edikasyon' }))

export const LEVEL_QUESTIONS = COURSES.flatMap((c) => c.questions)
export const SUPPLEMENTARY = supplementaryData as {id:string;title:string;fr:string;en:string;goal:string;theory:string[];exercise:string;correction:string;questions:Question[]}[]
export const QUESTION_BANK: Question[] = [...LEVEL_QUESTIONS, ...EXTRA_QUESTIONS, ...SUPPLEMENTARY.flatMap(c=>c.questions)]

export function findQuestion(id: string) {
  return QUESTION_BANK.find((q) => q.id === id)
}

/** Final exam: the third question of each level, as in v1. */
export const FINAL_EXAM = COURSES.map((c) => c.questions[2])

export const PLACEMENT_TEST: Question[] = [COURSES[0].questions[1], COURSES[1].questions[0], COURSES[3].questions[0], COURSES[5].questions[0], COURSES[6].questions[1]]

export function passed(score: number, total: number, thresholdPct: number) {
  return total > 0 && (score / total) * 100 >= thresholdPct
}
