import {currentSession as sessionGuard} from '@/lib/cohort/server'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { COURSES } from '@/lib/content'
import { guides } from '@/lib/content/french'
import { scenarios, vocabulary } from '@/lib/content/studio'
export const dynamic = 'force-dynamic'
export async function GET() {
 if(!await sessionGuard())return new Response('Connexion requise',{status:401,headers:{'Cache-Control':'private,no-store'}})

  const book = COURSES.map((c, i) => {
    const [goal, a, b, demo, exercise, correction] = guides[i]
    const pack = (fr: boolean) => [...scenarios(fr).slice(i * 3, i * 3 + 3), ...vocabulary(fr).slice(i * 3, i * 3 + 3)]
    return [
      {
        title: c.title,
        goal: c.goal,
        theory: c.theory,
        demo: c.demo,
        exercise: c.exercise,
        correction: c.correction,
        quiz: pack(false),
      },
      { title: c.fr, goal, theory: [a, b], demo, exercise, correction, quiz: pack(true) },
    ]
  })
  const template = readFileSync(join(process.cwd(), 'app/kaye/notebook.html'), 'utf8')
  const html = template.replace('/*DATA*/', () => JSON.stringify(book).replaceAll('<', '\\u003c'))
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
