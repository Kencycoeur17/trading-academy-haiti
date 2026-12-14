'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { closeStudent, createStudent, currentSession, configured, pinConfigured, login, logout, recordQuiz, registerStudent, registrationConfigured, rotateStudentCode, setFeatureConsent } from './server'
import { gradeLesson } from './grade'

type FormState = { error?: string; code?: string }
const unavailable = { error: 'Sèvis la pa disponib kounye a. Eseye pita.' }
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function signIn(role: 'admin'|'student', data: FormData): Promise<FormState> {
  if (!configured()) return unavailable
  try {
    if (!await login(role, String(data.get('code') ?? '').trim())) return { error: 'Kòd la pa valab.' }
  } catch { return unavailable }
  redirect(role === 'admin' ? '/academy-portal' : '/app/espace-eleve')
}

export async function adminSignIn(_: FormState, data: FormData) { return signIn('admin', data) }
export async function studentSignIn(_: FormState, data: FormData) { return signIn('student', data) }

export async function signOut() {
  await logout()
  redirect('/')
}

export async function register(_: FormState,data:FormData):Promise<FormState> {
  try {
    if (!registrationConfigured()) return {error:'Enskripsyon yo poko ouvè.'}
    if (await currentSession()) return {error:'Ou deja konekte. Dekonekte anvan ou kreye yon lòt kont.'}
    if (data.get('accept')!=='on') return {error:'Konfime règ aprantisaj yo.'}
    if (String(data.get('website')??'') !== '') return unavailable
    const result=await registerStudent(String(data.get('alias')??''))
    if (result.status==='invalid') return {error:'Chwazi yon psedonim ant 2 ak 32 karaktè.'}
    if (result.status==='limited') return {error:'Nou rive nan limit enskripsyon pou jodi a. Eseye demen.'}
    if (result.status!=='created') return unavailable
    revalidatePath('/academy-portal')
    return {code:result.code}
  } catch { return unavailable }
}

export async function invite(_: FormState, data:FormData):Promise<FormState> {
  try {
    if ((await currentSession())?.role !== 'admin') return {error:'Aksè refize.'}
    if (!pinConfigured()) return {error:'PIN yo poko aktive. Kontakte administratè a.'}
    const code = await createStudent(String(data.get('alias') ?? ''),data.get('adult') === 'on')
    if (!code) return {error:'Chwazi yon psedonim ant 2 ak 32 karaktè.'}
    revalidatePath('/academy-portal')
    return {code}
  } catch { return unavailable }
}

export async function manageStudent(_: FormState, data:FormData):Promise<FormState> {
  try {
    if ((await currentSession())?.role !== 'admin') return {error:'Aksè refize.'}
    const id = String(data.get('id') ?? '')
    if (!uuid.test(id)) return {error:'Elèv sa a pa disponib.'}
    const action = data.get('action')
    if (action === 'rotate') {
      if (!pinConfigured()) return {error:'PIN yo poko aktive. Kontakte administratè a.'}
      const code = await rotateStudentCode(id)
      return code ? {code} : {error:'Elèv sa a pa aktif.'}
    }
    if (action !== 'close' || data.get('confirm') !== 'on') return {error:'Konfime dezaktivasyon an.'}
    await closeStudent(id)
    revalidatePath('/academy-portal')
    return {}
  } catch { return unavailable }
}

export async function featureConsent(data:FormData) {
  const s = await currentSession()
  if (s?.role !== 'student' || !s.student_id || !s.adult_confirmed) return
  await setFeatureConsent(s.student_id, data.get('allow') === 'on')
  revalidatePath('/app/espace-eleve')
}

export async function submitCohortQuiz(level:number, answers:unknown) {
  try {
    const s = await currentSession()
    if (s?.role !== 'student' || !s.student_id) return {status:'failed' as const}
    const result = gradeLesson(level,answers)
    if (!result) return {status:'failed' as const}
    if (!await recordQuiz(s.student_id,level,result)) return {status:'failed' as const}
    revalidatePath('/app/espace-eleve')
    revalidatePath('/academy-portal')
    return {status:'graded' as const,...result}
  } catch { return {status:'failed' as const} }
}
