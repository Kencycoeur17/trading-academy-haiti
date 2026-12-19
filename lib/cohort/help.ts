import { z } from 'zod'
export const topics = {
  lesson: ['Leson', 'Leçon'],
  quiz: ['Quiz', 'Quiz'],
  offline: ['San entènèt', 'Hors ligne'],
  access: ['Aksè', 'Accès'],
  other: ['Lòt', 'Autre'],
}
export const topic = z.enum(['lesson', 'quiz', 'offline', 'access', 'other'])
export type Ticket = {
  id: string
  alias: string
  topic: keyof typeof topics
  level: number | null
  question: string
  created_at: string
  answer: string | null
  answered_at: string | null
}
const content = (min: number) =>
  z
    .string()
    .trim()
    .min(min)
    .max(600)
    .refine((v) => !/(?:\d[ .-]*){12}|\bpin\s*[:=]?\s*\d|\S+@\S+\.\S+/i.test(v))
export const question = z.object({ topic, level: z.union([z.literal(''), z.string().regex(/^[0-7]$/)]), body: content(8) })
export const response = z.object({
  ids: z
    .array(z.uuid())
    .min(1)
    .max(20)
    .refine((a) => new Set(a).size === a.length),
  body: content(3),
  confirm: z.literal('on'),
})
