import { currentSession, sql } from './server'
import { topic, type Ticket } from './help'
export async function queueSize() {
  if ((await currentSession())?.role !== 'admin') throw Error('forbidden')
  const [row] = await sql()<{ n: number }[]>`SELECT count(*)::int n FROM academy_private.lms_help WHERE answered_at IS NULL`
  return row.n
}
export async function tickets(admin: boolean, answered: boolean, filter: string, page: number) {
  const s = await currentSession()
  if (!s || s.role !== (admin ? 'admin' : 'student') || (!admin && !s.student_id)) throw Error('forbidden')
  const category = topic.safeParse(filter).data ?? ''
  return sql()<Ticket[]>`SELECT h.id,s.alias,h.topic,h.level,h.question,h.created_at::text,h.answer,h.answered_at::text
 FROM academy_private.lms_help h JOIN academy_private.academy_students s ON h.student_id=s.id
 WHERE (${admin} OR h.student_id=${s.student_id}::uuid) AND (h.answered_at IS NOT NULL)=${answered}
 AND (${category}='' OR h.topic=${category})
 ORDER BY CASE WHEN h.answered_at IS NULL THEN h.created_at END ASC, h.answered_at DESC,h.id
 LIMIT 21 OFFSET ${page * 20}`
}
