import {after} from 'next/server'
import {type JsonWebKey} from 'node:crypto'
import {sql,currentSession,pushSessionHash} from './server'
import {safePushEndpoint,newPushKey,publicPushKey,vapidAuthorization} from './push-protocol'
const scope=()=>process.env.VERCEL_ENV==='production'?'production':process.env.VERCEL_URL?'preview:'+process.env.VERCEL_URL:'local'
const subject='https://trading.braintechkensolutions.com/'
const LIMIT=50
type Audience={role:'admin'}|{role:'student';student?:string;group?:string}
async function key(){const [r]=await sql()<{jwk:JsonWebKey;enabled:boolean}[]>`SELECT jwk,enabled FROM academy_private.lms_push_keys WHERE scope=${scope()}`;return r}
export async function pushStatus(endpoint?:string){const s=await currentSession();if(!s)throw Error('forbidden');const k=await key();const hash=await pushSessionHash();const [device]=endpoint&&safePushEndpoint(endpoint)&&hash?await sql()`SELECT endpoint FROM academy_private.lms_push_devices WHERE endpoint=${endpoint} AND scope=${scope()} AND token_hash=${hash}`:[];return {enabled:k?.enabled??false,publicKey:k?.enabled?publicPushKey(k.jwk):null,registered:!!device,admin:s.role==='admin'}}
export async function setPushEnabled(enabled:boolean){if((await currentSession())?.role!=='admin')throw Error('forbidden')
 if(enabled){const k=newPushKey();await sql()`INSERT INTO academy_private.lms_push_keys(scope,jwk,enabled) VALUES(${scope()},${sql().json(k)},true) ON CONFLICT(scope) DO UPDATE SET enabled=true`}
 else await sql()`UPDATE academy_private.lms_push_keys SET enabled=false WHERE scope=${scope()}`
}
export async function registerPush(endpoint:unknown){const ep=safePushEndpoint(endpoint),hash=await pushSessionHash();if(!ep||!hash)throw Error('invalid')
 await sql().begin(async tx=>{const [k]=await tx`SELECT scope FROM academy_private.lms_push_keys WHERE scope=${scope()} AND enabled FOR UPDATE`;if(!k)throw Error('disabled')
 await tx`DELETE FROM academy_private.lms_push_devices d USING academy_private.academy_sessions s WHERE d.token_hash=s.token_hash AND d.scope=${scope()} AND s.expires_at<=now()`
 const [n]=await tx<{n:number}[]>`SELECT count(*)::int n FROM academy_private.lms_push_devices WHERE scope=${scope()} AND endpoint<>${ep}`;if(n.n>=LIMIT)throw Error('limit')
 await tx`INSERT INTO academy_private.lms_push_devices(endpoint,scope,token_hash) VALUES(${ep},${scope()},${hash}) ON CONFLICT(endpoint) DO UPDATE SET token_hash=EXCLUDED.token_hash,scope=EXCLUDED.scope,created_at=now()`})
}
export async function removePush(endpoint:unknown){const ep=safePushEndpoint(endpoint),hash=await pushSessionHash();if(!ep||!hash)throw Error('invalid');await sql()`DELETE FROM academy_private.lms_push_devices WHERE endpoint=${ep} AND scope=${scope()} AND token_hash=${hash}`}
export async function sendPush(a:Audience){
 const k=await key();if(!k?.enabled)return
 const student=a.role==='student'?a.student??null:null,group=a.role==='student'?a.group??null:null
 const rows=await sql()<{endpoint:string}[]>`SELECT d.endpoint FROM academy_private.lms_push_devices d JOIN academy_private.academy_sessions s ON s.token_hash=d.token_hash LEFT JOIN academy_private.academy_students st ON st.id=s.student_id WHERE d.scope=${scope()} AND s.expires_at>now() AND s.role=${a.role} AND (s.role='admin' OR st.active) AND (${student}::uuid IS NULL OR s.student_id=${student}) AND (${group}::uuid IS NULL OR EXISTS(SELECT 1 FROM academy_private.lms_members m WHERE m.student_id=s.student_id AND m.group_id=${group})) LIMIT ${LIMIT}`
 await Promise.allSettled(rows.map(async r=>{const endpoint=safePushEndpoint(r.endpoint);if(!endpoint)return;let status=0;try{const res=await fetch(endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(3500),headers:{Authorization:vapidAuthorization(endpoint,k.jwk,subject),TTL:'300',Urgency:'normal',Topic:'academy-notice'}});status=res.status;await res.body?.cancel()}catch{}
 if(status===404||status===410)await sql()`DELETE FROM academy_private.lms_push_devices WHERE endpoint=${endpoint} AND scope=${scope()}`
 else await sql()`UPDATE academy_private.lms_push_devices SET last_delivery_at=now(),last_status=${status} WHERE endpoint=${endpoint} AND scope=${scope()}`}))
}
export function queuePush(a:Audience){after(async()=>{try{await sendPush(a)}catch{/* Internal inbox remains the durable source. */}})}
export async function queueAdminMutationPush(f:FormData){
 const action=String(f.get('action')??''),id=String(f.get('id')??'')
 if(action==='message-send')queuePush({role:'student',student:String(f.get('student')??'')||undefined,group:String(f.get('group')??'')||undefined})
 else if(action==='course-publish')queuePush({role:'student'})
 else if(action==='assign'&&f.get('group'))queuePush({role:'student',student:String(f.get('student'))})
 else if(action==='event-create')queuePush({role:'student',group:String(f.get('group')??'')||undefined})
 else if(action==='event-edit'||action==='event-cancel'){const [e]=await sql()<{group_id:string|null}[]>`SELECT group_id FROM academy_private.lms_events WHERE id=${id}`;if(e)queuePush({role:'student',group:e.group_id??undefined})}
 else if(['approve','reject','revoke'].includes(action)){const [e]=await sql()<{student_id:string}[]>`SELECT student_id FROM academy_private.lms_exams WHERE id=${id}`;if(e)queuePush({role:'student',student:e.student_id})}
}
