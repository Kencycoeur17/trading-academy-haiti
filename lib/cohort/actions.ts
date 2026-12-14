'use server'

import {queuePush} from './push-server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { closeStudent, createStudent, currentSession, configured, adminConfigured, pinConfigured, login, logout, recordQuiz, registerStudent, registrationConfigured, rotateStudentCode, setFeatureConsent, requestPinRecovery, closeRecovery, setRegistrationOpen, reopenStudent, publishAnnouncement, archiveAnnouncement } from './server'
import { coreCourse } from './legacy-courses'
import { grade } from './lms-model'
import { validNotice } from './admin-reports'

type FormState = { error?: string; code?: string; success?: string; reference?: string }
const unavailable = { error: 'Sèvis la pa disponib kounye a. Eseye pita.' }
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function signIn(role: 'admin'|'student', data: FormData): Promise<FormState> {
  if (role==='admin' && !adminConfigured()) return {error:'Modpas administratè a oswa bazdone a poko byen konfigire.'}
  if (!configured()) return unavailable
  try {
    const raw=String(data.get('code')??'')
    if (!await login(role, role==='admin'?raw:raw.trim())) return { error: role==='admin'?'Modpas pa valab oswa twòp tantativ.':'PIN oswa kòd la pa valab.' }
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
    queuePush({role:'admin'})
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
    if (data.get('confirm') !== 'on') return {error:'Konfime aksyon an ak idantite elèv la si sa nesesè.'}
    if (action === 'rotate') {
      if (!pinConfigured()) return {error:'PIN yo poko aktive. Kontakte administratè a.'}
      const request=String(data.get('request')??'')
      if(request&&!uuid.test(request))return {error:'Demann pa valab.'}
      const code = await rotateStudentCode(id,request||undefined)
      // Keep a resolved recovery form mounted until the one-time PIN is copied.
      if(!request) revalidatePath('/academy-portal')
      return code ? {code,success:'PIN ranplase; ansyen sesyon yo fèmen.'} : {error:'Elèv sa a pa aktif.'}
    }
    if (action !== 'close' && action !== 'reopen') return {error:'Aksyon pa valab.'}
    const changed=action==='close'?await closeStudent(id):await reopenStudent(id)
    revalidatePath('/academy-portal')
    return changed?{success:'Aksyon an anrejistre.'}:{error:'Pa gen chanjman.'}
  } catch { return unavailable }
}

export async function featureConsent(data:FormData) {
  const s = await currentSession()
  if (s?.role !== 'student' || !s.student_id || !s.adult_confirmed) return
  await setFeatureConsent(s.student_id, data.get('allow') === 'on')
  revalidatePath('/app/espace-eleve')
}

export async function submitCohortQuiz(level:number, answers:unknown, version=0) {
  try {
    const s = await currentSession()
    if (s?.role !== 'student' || !s.student_id) return {status:'failed' as const}
    if(!Number.isInteger(level)||level<0||level>7)return {status:'failed' as const}
    const published=await coreCourse(level)
    if(published.version!==version)return {status:'failed' as const}
    const result = grade(published.course.questions,answers)
    if (!result) return {status:'failed' as const}
    if (!await recordQuiz(s.student_id,level,result)) return {status:'failed' as const}
    revalidatePath('/app/espace-eleve')
    revalidatePath('/academy-portal')
    return {status:'graded' as const,...result}
  } catch { return {status:'failed' as const} }
}

export async function recoverPin(_:FormState,data:FormData):Promise<FormState> {
  try {
    if(data.get('accept')!=='on'||String(data.get('website')??'')!=='') return {error:'Konfime demann lan.'}
    const reference=await requestPinRecovery(String(data.get('alias')??''))
    if(!reference) return {error:'Demann lan pa disponib. Verifye psedonim ou oswa kontakte animatè a.'}
    queuePush({role:'admin'})
    return {reference}
  } catch {return unavailable}
}
export async function adminControl(_:FormState,data:FormData):Promise<FormState> {
  try {
    if((await currentSession())?.role!=='admin') return {error:'Aksè refize.'}
    if(data.get('confirm')!=='on') return {error:'Konfime aksyon an.'}
    const action=data.get('action')
    if(action==='open'||action==='close') await setRegistrationOpen(action==='open')
    else if(action==='recovery-close') {
      const id=String(data.get('id')??'')
      if(!uuid.test(id)||!await closeRecovery(id)) return {error:'Demann lan pa disponib.'}
    } else return {error:'Aksyon pa valab.'}
    revalidatePath('/academy-portal')
    revalidatePath('/app/enskripsyon')
    return {success:'Chanjman an anrejistre.'}
  } catch {return unavailable}
}

export async function manageAnnouncement(_:FormState,data:FormData):Promise<FormState>{
  try{
    if((await currentSession())?.role!=='admin')return {error:'Aksè refize.'}
    if(data.get('confirm')!=='on')return {error:'Konfime aksyon an.'}
    if(data.get('action')==='publish'){
      const title=String(data.get('title')??'').trim(),body=String(data.get('body')??'').trim()
      if(!validNotice(title,body))return {error:'Tit: 3–100 karaktè; mesaj: 3–600 karaktè.'}
      await publishAnnouncement(title,body)
      queuePush({role:'student'})
    }else if(data.get('action')==='archive'){
      const id=String(data.get('id')??'')
      if(!uuid.test(id)||!await archiveAnnouncement(id))return {error:'Anons sa a pa disponib.'}
    }else return {error:'Aksyon pa valab.'}
    revalidatePath('/academy-portal')
    revalidatePath('/app/espace-eleve')
    return {success:'Aksyon an anrejistre.'}
  }catch{return unavailable}
}
