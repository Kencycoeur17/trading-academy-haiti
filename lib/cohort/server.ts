import {cache} from 'react'
import {readOnceMore} from './read'
import {credential,digest,normalizePhone} from './member'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'
import postgres from 'postgres'
import { validAdminPassword, matchesAdminPassword, adminSessionHash } from './admin-password'
import { generatePin, normalizePin, pinHash, STUDENT_ATTEMPTS_PER_MINUTE } from './pin'
import { DAILY_REGISTRATION_LIMIT, normalizeStudentAlias, registrationEnabled } from './registration'

const SESSION = '__Host-academy-session'
const info = { admin: 8 * 3600, student: 14 * 86400 } as const
type Role = keyof typeof info
let connection: ReturnType<typeof postgres> | undefined
const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const access = () => randomBytes(24).toString('base64url')
const validCode = (value: string) => /^[A-Za-z0-9_-]{32}$/.test(value)

export function pinConfigured() {
  return /^[A-Za-z0-9_-]{43,128}$/.test(process.env.ACADEMY_PIN_PEPPER ?? '')
}

export function configured() {
  return Boolean(process.env.ACADEMY_DATABASE_URL)
}
export function adminConfigured() {
  return configured() && validAdminPassword(process.env.ACADEMY_ADMIN_KEY)
}
function adminHash(token:string) { const key=process.env.ACADEMY_ADMIN_KEY; return validAdminPassword(key)?adminSessionHash(token,key):null }
export function registrationConfigured() {
  return configured() && pinConfigured() && registrationEnabled(process.env.ACADEMY_REGISTRATION_OPEN)
}
export function sql() {
  if (!configured()) throw new Error('Academy cohort is not configured')
  const url=process.env.ACADEMY_DATABASE_URL!
  const localTest=process.env.CI==='true' && !process.env.VERCEL && process.env.ACADEMY_LOCAL_TEST_DB==='1' && new URL(url).hostname==='127.0.0.1'
  return (connection ??= postgres(url, { max: 2, prepare: false, ssl: localTest?false:'require', connect_timeout: 5, idle_timeout: 5, queue_timeout: 4, query_timeout: 6, cancel_timeout: 1, max_lifetime: 120 }))
}

export async function registrationOpen() {
  if (!registrationConfigured()) return false
  const [row] = await readOnceMore(()=>sql()<{registration_open:boolean}[]>`SELECT registration_open FROM academy_private.academy_settings WHERE id=true`)
  return row?.registration_open === true
}
export async function setRegistrationOpen(open:boolean) {
  await sql().begin(async tx=>{
    await tx`UPDATE academy_private.academy_settings SET registration_open=${open},updated_at=now() WHERE id=true`
    await tx`INSERT INTO academy_private.academy_admin_events(id,event) VALUES(${randomUUID()},${open?'registration_open':'registration_closed'})`
  })
}
export async function requestPinRecovery(raw:string) {
  const phone=normalizePhone(raw)
  const alias=phone?null:normalizeStudentAlias(raw)
  if ((!alias&&!phone) || !configured()) return null
  return sql().begin(async tx=>{
    const [quota]=await tx<{attempts:number}[]>`INSERT INTO academy_private.academy_login_limits AS limits(bucket,window_start,attempts)
      VALUES('recovery',date_trunc('day',now(),'America/Port-au-Prince'),1)
      ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN limits.window_start=EXCLUDED.window_start THEN LEAST(limits.attempts+1,51) ELSE 1 END,window_start=EXCLUDED.window_start RETURNING attempts`
    if (!quota || quota.attempts>50) return null
    const id=randomUUID()
    const ref=phone?(await tx`SELECT alias FROM academy_private.academy_students WHERE active AND phone=${phone}`)[0]?.alias:alias
    if(ref)await tx`INSERT INTO academy_private.academy_recovery_requests(id,alias) VALUES(${id},${ref})`
    return id
  })
}
export async function closeRecovery(id:string) {
  return sql().begin(async tx=>{
    const rows=await tx`UPDATE academy_private.academy_recovery_requests SET status='closed',closed_at=now() WHERE id=${id} AND status='pending' RETURNING id`
    if(!rows.length) return false
    await tx`INSERT INTO academy_private.academy_admin_events(id,event) VALUES(${randomUUID()},'recovery_closed')`
    return true
  })
}
export async function adminOverview(tab="all") {
  const [summary]=await sql()<{pending:number;attempts:number;student_sessions:number;admin_sessions:number;registration_open:boolean}[]>`SELECT
    (SELECT count(*)::int FROM academy_private.academy_recovery_requests WHERE status='pending') AS pending,
    (SELECT COALESCE(sum(attempts),0)::int FROM academy_private.academy_quiz_summary) AS attempts,
    (SELECT count(*)::int FROM academy_private.academy_sessions WHERE role='student' AND expires_at>now()) AS student_sessions,
    (SELECT count(*)::int FROM academy_private.academy_sessions WHERE role='admin' AND expires_at>now()) AS admin_sessions,
    COALESCE((SELECT registration_open FROM academy_private.academy_settings WHERE id=true),false) AS registration_open`
  const requests=tab!=='all'&&tab!=='recovery'?[]:await sql()<{id:string;alias:string;created_at:string}[]>`SELECT id,alias,created_at::text FROM academy_private.academy_recovery_requests WHERE status='pending' ORDER BY created_at DESC LIMIT 100`
  const events=!['all','overview','audit'].includes(tab)?[]:await sql()<{id:string;event:string;alias:string|null;created_at:string}[]>`SELECT e.id,e.event,s.alias,e.created_at::text FROM academy_private.academy_admin_events e LEFT JOIN academy_private.academy_students s ON s.id=e.student_id ORDER BY e.created_at DESC LIMIT 50`
  return {summary,requests,events}
}

export async function adminAnalytics() {
  const counts=await sql()<{level:number;validated:number;learners:number;attempts:number;average:number|null}[]>`SELECT l.level,
    (SELECT count(*)::int FROM academy_private.academy_progress p JOIN academy_private.academy_students s ON s.id=p.student_id WHERE p.level=l.level AND s.active) AS validated,
    (SELECT count(*)::int FROM academy_private.academy_quiz_summary q JOIN academy_private.academy_students s ON s.id=q.student_id WHERE q.level=l.level AND s.active) AS learners,
    (SELECT COALESCE(sum(q.attempts),0)::int FROM academy_private.academy_quiz_summary q JOIN academy_private.academy_students s ON s.id=q.student_id WHERE q.level=l.level AND s.active) AS attempts,
    (SELECT round(avg(q.best_percent))::int FROM academy_private.academy_quiz_summary q JOIN academy_private.academy_students s ON s.id=q.student_id WHERE q.level=l.level AND s.active) AS average
    FROM generate_series(0,7) l(level) ORDER BY l.level`
  const daily=await sql()<{day:string;enrolled:number}[]>`WITH days AS (SELECT ((now() AT TIME ZONE 'America/Port-au-Prince')::date-offset_day) AS report_day FROM generate_series(6,0,-1) AS offsets(offset_day))
    SELECT to_char(d.report_day,'YYYY-MM-DD') AS "day",(SELECT count(*)::int FROM academy_private.academy_students s WHERE (s.created_at AT TIME ZONE 'America/Port-au-Prince')::date=d.report_day) AS enrolled FROM days d ORDER BY d.report_day`
  return {counts,daily}
}
export async function announcements(activeOnly=false) {
  return sql()<{id:string;title:string;body:string;created_at:string;archived_at:string|null}[]>`SELECT id,title,body,created_at::text,archived_at::text FROM academy_private.academy_announcements WHERE NOT ${activeOnly} OR archived_at IS NULL ORDER BY created_at DESC LIMIT ${activeOnly?5:50}`
}
export async function publishAnnouncement(title:string,body:string) {
  await sql()`INSERT INTO academy_private.academy_announcements(id,title,body) VALUES(${randomUUID()},${title},${body})`
}
export async function archiveAnnouncement(id:string) {
  const rows=await sql()`UPDATE academy_private.academy_announcements SET archived_at=now() WHERE id=${id} AND archived_at IS NULL RETURNING id`
  return rows.length>0
}
export async function currentSession() {
  if (!configured()) return null
  const token = (await cookies()).get(SESSION)?.value
  if (!token || !validCode(token)) return null
  return sessionForRequest(token)
}
// React scopes memoization to one render. A changed cookie always gets a fresh lookup.
const sessionForRequest=cache(async (token:string)=>{
  const [row] = await readOnceMore(()=>sql()<{expires_ms:number; role: Role; student_id: string | null; alias: string | null; adult_confirmed: boolean | null; feature_opt_in: boolean | null}[]>`
    SELECT (extract(epoch from s.expires_at)*1000)::float8 AS expires_ms, s.role, s.student_id, p.alias, p.adult_confirmed, p.feature_opt_in
    FROM academy_private.academy_sessions s LEFT JOIN academy_private.academy_students p ON s.student_id = p.id
    WHERE s.expires_at > now() AND ((s.role='admin' AND s.token_hash=${adminHash(token)}) OR (s.role='student' AND p.active AND s.token_hash=${hash(token)}))
  `)
  return row ?? null
})

export async function pushSessionHash(){
 const s=await currentSession();if(!s)return null
 const token=(await cookies()).get(SESSION)?.value
 if(!token||!validCode(token))return null
 return s.role==='admin'?adminHash(token):hash(token)
}
export async function login(role: Role, code: string, phone?:string) {
  if (!configured()) return false
  if (role === 'admin') {
    if (!adminConfigured()) return false
    const [attempt]=await sql()<{attempts:number}[]>`INSERT INTO academy_private.academy_login_limits AS limits(bucket,window_start,attempts)
      VALUES('admin',date_trunc('minute',now()),1)
      ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN limits.window_start=EXCLUDED.window_start THEN LEAST(limits.attempts+1,16) ELSE 1 END,window_start=EXCLUDED.window_start RETURNING attempts`
    if(!attempt || attempt.attempts>15) return false
    if (!matchesAdminPassword(code,process.env.ACADEMY_ADMIN_KEY)) return false
  }
  let studentHash: string | undefined
  if (role === 'student') {
    const pin = normalizePin(code)
    if(phone){
      if(!/^\d{4,6}$/.test(code))return false
    }else if (pin && pinConfigured()) studentHash = pinHash(pin, process.env.ACADEMY_PIN_PEPPER!)
    else if (validCode(code)) studentHash = hash(code)
    else return false
    // Shared, persistent limiter: no per-instance memory or untrusted proxy header.
    const [attempt] = await sql()<{attempts:number}[]>`
      INSERT INTO academy_private.academy_login_limits AS limits (bucket, window_start, attempts)
      VALUES ('student', date_trunc('minute', now()), 1)
      ON CONFLICT (bucket) DO UPDATE SET
        attempts = CASE WHEN limits.window_start = EXCLUDED.window_start
          THEN LEAST(limits.attempts + 1, ${STUDENT_ATTEMPTS_PER_MINUTE + 1}) ELSE 1 END,
        window_start = EXCLUDED.window_start
      RETURNING attempts
    `
    if (!attempt || attempt.attempts > STUDENT_ATTEMPTS_PER_MINUTE) return false
    if(phone){
      const [limit]=await sql()`INSERT INTO academy_private.academy_login_limits AS l VALUES(${'tel:'+digest(phone)},now(),1) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN l.window_start<now()-interval '15 minutes' THEN 1 ELSE l.attempts+1 END,window_start=CASE WHEN l.window_start<now()-interval '15 minutes' THEN now() ELSE l.window_start END RETURNING attempts`
      if(limit.attempts>5)return false
      studentHash=await credential(phone,code)
    }
  }
  const jar = await cookies()
  const oldToken = jar.get(SESSION)?.value
  const token = access()
  const loggedIn = await sql().begin(async tx => {
    let id: string | null = null
    if (role === 'student') {
      const [student] = await tx<{id:string}[]>`SELECT id FROM academy_private.academy_students WHERE access_hash = ${studentHash!} AND active FOR UPDATE`
      if (!student) return false
      id = student.id
      if(phone)await tx`DELETE FROM academy_private.academy_login_limits WHERE bucket=${"tel:"+digest(phone)}`
    }
    if (oldToken && validCode(oldToken)) await tx`DELETE FROM academy_private.academy_sessions WHERE token_hash = ${hash(oldToken)} OR token_hash = ${adminHash(oldToken)}`
    await tx`INSERT INTO academy_private.academy_sessions (token_hash,student_id,role,expires_at)
      VALUES (${role==='admin'?adminHash(token):hash(token)},${id},${role},${new Date(Date.now() + info[role]*1000)})`
    return true
  })
  if (!loggedIn) return false
  jar.set(SESSION, token, { httpOnly:true, secure:true, sameSite:'strict', path:'/', maxAge:info[role] })
  return true
}

export async function logout() {
  const jar = await cookies()
  const token = jar.get(SESSION)?.value
  if (configured() && token && validCode(token)) await sql()`DELETE FROM academy_private.academy_sessions WHERE token_hash = ${hash(token)} OR token_hash = ${adminHash(token)}`
  jar.set(SESSION, '', { httpOnly:true, secure:true, sameSite:'strict', path:'/', maxAge:0 })
}

export async function createStudent(raw: string, adult: boolean) {
  const alias = normalizeStudentAlias(raw)
  if (!alias) return null
  if (!pinConfigured()) throw new Error('PIN secret not configured')
  for (let i=0; i<5; i++) {
    const code = generatePin()
    const rows = await sql()`INSERT INTO academy_private.academy_students (id, alias, access_hash, adult_confirmed)
      VALUES (${randomUUID()},${alias},${pinHash(code, process.env.ACADEMY_PIN_PEPPER!)},${adult})
      ON CONFLICT (access_hash) DO NOTHING RETURNING id`
    if (rows.length) return code
  }
  throw new Error('PIN allocation failed')
}

/** Public pilot enrollment: atomic daily quota and insert; no adult/feature claims from client. */
export async function registerStudent(raw: string) {
  const alias = normalizeStudentAlias(raw)
  if (!alias) return {status:'invalid' as const}
  if (!registrationConfigured()) return {status:'closed' as const}
  return sql().begin(async tx=>{
    const [settings]=await tx<{registration_open:boolean}[]>`SELECT registration_open FROM academy_private.academy_settings WHERE id=true FOR SHARE`
    if(!settings?.registration_open) return {status:'closed' as const}
    const [quota] = await tx<{attempts:number}[]>`
      INSERT INTO academy_private.academy_login_limits AS limits (bucket,window_start,attempts)
      VALUES ('registration', date_trunc('day',now(),'America/Port-au-Prince'),1)
      ON CONFLICT (bucket) DO UPDATE SET
        attempts=CASE WHEN limits.window_start=EXCLUDED.window_start THEN LEAST(limits.attempts+1,${DAILY_REGISTRATION_LIMIT+1}) ELSE 1 END,
        window_start=EXCLUDED.window_start
      RETURNING attempts`
    if (!quota || quota.attempts>DAILY_REGISTRATION_LIMIT) return {status:'limited' as const}
    for(let i=0;i<5;i++) {
      const code=generatePin()
      const rows=await tx`INSERT INTO academy_private.academy_students (id,alias,access_hash,adult_confirmed,feature_opt_in)
        VALUES (${randomUUID()},${alias},${pinHash(code,process.env.ACADEMY_PIN_PEPPER!)},false,false)
        ON CONFLICT (access_hash) DO NOTHING RETURNING id`
      if(rows.length) return {status:'created' as const,code}
    }
    throw new Error('PIN allocation failed')
  })
}

export async function rotateStudentCode(id: string, requestId?:string) {
  if (!pinConfigured()) throw new Error('PIN secret not configured')
  const code = generatePin()
  return await sql().begin(async tx=>{
    if(requestId){
      const [request]=await tx<{alias:string}[]>`SELECT alias FROM academy_private.academy_recovery_requests WHERE id=${requestId} AND status='pending' FOR UPDATE`
      if(!request)return null
      const [student]=await tx`SELECT id FROM academy_private.academy_students WHERE id=${id} AND active AND lower(alias)=lower(${request.alias}) FOR UPDATE`
      if(!student)return null
    }
    const rows=await tx`UPDATE academy_private.academy_students SET reset_hash=null,short_pin=false,access_hash=${pinHash(code, process.env.ACADEMY_PIN_PEPPER!)} WHERE id=${id} AND active RETURNING id`
    if (!rows.length) return null
    await tx`DELETE FROM academy_private.academy_sessions WHERE student_id=${id}`
    await tx`INSERT INTO academy_private.academy_admin_events(id,event,student_id) VALUES(${randomUUID()},'pin_reset',${id})`
    if(requestId){
      await tx`UPDATE academy_private.academy_recovery_requests SET status='closed',closed_at=now() WHERE id=${requestId}`
      await tx`INSERT INTO academy_private.academy_admin_events(id,event,student_id) VALUES(${randomUUID()},'recovery_closed',${id})`
    }
    return code
  })
}

export async function closeStudent(id: string) {
  return sql().begin(async tx=>{
    const rows=await tx`UPDATE academy_private.academy_students SET ranking_opt_in=false,reset_hash=null,active=false, feature_opt_in=false WHERE id=${id} AND active RETURNING id`
    if(!rows.length) return false
    await tx`DELETE FROM academy_private.academy_sessions WHERE student_id=${id}`
    await tx`INSERT INTO academy_private.academy_admin_events(id,event,student_id) VALUES(${randomUUID()},'student_closed',${id})`
    return true
  })
}

export async function reopenStudent(id:string) {
  return sql().begin(async tx=>{
    const rows=await tx`UPDATE academy_private.academy_students SET active=true WHERE id=${id} AND NOT active RETURNING id`
    if(!rows.length) return false
    await tx`INSERT INTO academy_private.academy_admin_events(id,event,student_id) VALUES(${randomUUID()},'student_reopened',${id})`
    return true
  })
}

export async function listStudents() {
  return sql()<{id:string;alias:string;fullname:string|null;active:boolean;adult_confirmed:boolean;feature_opt_in:boolean;levels:number[];last_completed:string|null;created_at:string;attempts:number;best_average:number|null}[]>`
    SELECT s.id,s.alias,s.first_name||' '||s.last_name as fullname,s.active,s.adult_confirmed,s.feature_opt_in,
      COALESCE(array_agg(p.level ORDER BY p.level) FILTER (WHERE p.level IS NOT NULL), ARRAY[]::smallint[]) AS levels,
      max(p.completed_at)::text AS last_completed,s.created_at::text AS created_at,
      (SELECT COALESCE(sum(q.attempts),0)::int FROM academy_private.academy_quiz_summary q WHERE q.student_id=s.id) AS attempts,
      (SELECT round(avg(q.best_percent))::int FROM academy_private.academy_quiz_summary q WHERE q.student_id=s.id) AS best_average
    FROM academy_private.academy_students s LEFT JOIN academy_private.academy_progress p ON s.id=p.student_id
    GROUP BY s.id ORDER BY s.active DESC, lower(s.alias),s.id
  `
}

export async function recordQuiz(id:string, level:number, result:{score:number;total:number;passed:boolean}) {
  const percent = Math.floor(result.score * 100 / result.total)
  return sql().begin(async tx=>{
    const [student] = await tx`SELECT id FROM academy_private.academy_students WHERE id=${id} AND active FOR UPDATE`
    if (!student) return false
    await tx`INSERT INTO academy_private.academy_quiz_summary AS q (student_id,level,attempts,best_percent,last_percent)
      VALUES (${id},${level},1,${percent},${percent})
      ON CONFLICT (student_id,level) DO UPDATE SET attempts=LEAST(q.attempts,2147483646)+1,
        best_percent=GREATEST(q.best_percent,EXCLUDED.best_percent),last_percent=EXCLUDED.last_percent,last_attempt_at=now()`
    await tx`INSERT INTO academy_private.learning_days(student_id,day) VALUES(${id},(now() AT TIME ZONE 'America/Port-au-Prince')::date) ON CONFLICT DO NOTHING`
    if (result.passed) await tx`INSERT INTO academy_private.academy_progress(student_id,level) VALUES (${id},${level}) ON CONFLICT DO NOTHING`
    return true
  })
}

export async function studentQuizSummary(id:string) {
  return sql()<{level:number;attempts:number;best_percent:number;last_percent:number;last_attempt_at:string}[]>`
    SELECT level,attempts,best_percent,last_percent,last_attempt_at::text
    FROM academy_private.academy_quiz_summary WHERE student_id=${id} ORDER BY last_attempt_at DESC`
}

export async function setFeatureConsent(id: string, enabled:boolean) {
  await sql()`UPDATE academy_private.academy_students SET feature_opt_in=${enabled}
    WHERE id=${id} AND active AND (adult_confirmed OR NOT ${enabled})`
}

export async function studentLevels(id:string) {
  return (await sql()<{level:number}[]>`SELECT level FROM academy_private.academy_progress WHERE student_id=${id} ORDER BY level`).map(row=>row.level)
}

export async function featuredStudents() {
  return sql()<{alias:string;levels:number[]}[]>`
    SELECT s.alias, array_agg(p.level ORDER BY p.level) AS levels
    FROM academy_private.academy_students s INNER JOIN academy_private.academy_progress p ON s.id=p.student_id
    WHERE s.active AND s.adult_confirmed AND s.feature_opt_in
    GROUP BY s.id HAVING count(*) >= 2 ORDER BY count(*) DESC, lower(s.alias),s.id LIMIT 12
  `
}
