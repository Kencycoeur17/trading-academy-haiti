'use server'
import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { question, response } from './help'
import { currentSession, sql } from './server'
import { queuePush } from './push-server'
function refresh() {
  revalidatePath('/academy-portal')
  revalidatePath('/app/mesaj')
}
export async function ask(_: string, form: FormData) {
  const user = await currentSession()
  if (user?.role !== 'student' || !user.student_id) return 'denied'
  const data = question.safeParse(Object.fromEntries(form))
  if (!data.success) return 'invalid'
  const { level, topic, body } = data.data
  const owner = user.student_id
  try {
    const ok = await sql().begin(async (tx) => {
      await tx`SELECT pg_advisory_xact_lock(hashtext(${owner}))`
      const rows = await tx`INSERT INTO academy_private.lms_help(id,student_id,topic,level,question)
 SELECT ${randomUUID()},${owner},${topic},${level === '' ? null : Number(level)},${body}
 WHERE NOT EXISTS(SELECT 1 FROM academy_private.lms_help WHERE student_id=${owner} AND (created_at>now()-interval '30 seconds' OR (question=${body} AND answered_at IS NULL)))
 AND (SELECT count(*) FROM academy_private.lms_help WHERE student_id=${owner} AND answered_at IS NULL)<5
 AND (SELECT count(*) FROM academy_private.lms_help WHERE student_id=${owner} AND created_at>now()-interval '24 hours')<10 RETURNING id`
      return rows.length === 1
    })
    if (!ok) return 'limit'
  } catch {
    return 'error'
  }
  refresh()
  queuePush({ role: 'admin' })
  return 'sent'
}
export async function reply(_: string, form: FormData) {
  if ((await currentSession())?.role !== 'admin') return 'denied'
  const data = response.safeParse({ ids: form.getAll('ticket'), body: form.get('body'), confirm: form.get('confirm') })
  if (!data.success) return 'invalid'
  const { ids, body } = data.data
  let recipients: string[]
  try {
    recipients = await sql().begin(async (tx) => {
      const rows = await tx<
        { student_id: string }[]
      >`UPDATE academy_private.lms_help SET answer=${body},answered_at=now() WHERE id IN ${tx(ids)} AND answered_at IS NULL RETURNING student_id`
      if (rows.length !== ids.length) throw Error('changed')
      return [...new Set(rows.map((row) => row.student_id))]
    })
  } catch {
    return 'error'
  }
  refresh()
  for (const student of recipients) queuePush({ role: 'student', student })
  return 'sent'
}
