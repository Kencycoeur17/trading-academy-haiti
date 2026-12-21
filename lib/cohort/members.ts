'use server'
import {randomUUID,randomInt} from 'node:crypto'
import {redirect} from 'next/navigation'
import {revalidatePath} from 'next/cache'
import {inviteCode} from './invite'
import {signupIssues,type Issue} from './signup'
import {z} from 'zod'
import {credential,normalizePhone,digest} from './member'
import {sql,currentSession,login,registrationOpen} from './server'
import {DAILY_REGISTRATION_LIMIT} from './registration'
import {queuePush} from './push-server'
const read=(f:FormData,k:string)=>String(f.get(k)??'').trim()
const invalid='Verifye enfòmasyon yo. Vérifie les informations saisies.'
const failed='Aksyon an pa fèt. Réessaie plus tard.'
const email=(f:FormData)=>z.email().max(254).safeParse(read(f,'email').toLowerCase())
async function send(id:string){
 const key=process.env.ACADEMY_RESEND_KEY
 if(!key||process.env.VERCEL_ENV!=='production')return false
 const code=String(randomInt(100000,1000000))
 const hash=digest('otp:'+id+':'+code)
 const [row]=await sql()<{email:string}[]>`UPDATE academy_private.academy_students SET otp_hash=${hash},otp_sent=now(),otp_tries=0 WHERE id=${id} AND active AND email IS NOT NULL AND verified_at IS NULL AND (otp_sent IS NULL OR otp_sent<now()-interval '2 minutes') RETURNING email`
 if(!row)return false
 const [limit]=await sql()`INSERT INTO academy_private.academy_login_limits AS l VALUES(${'mail:'+digest(row.email)},date_trunc('day',now()),1) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN l.window_start=excluded.window_start THEN l.attempts+1 ELSE 1 END,window_start=excluded.window_start RETURNING attempts`
 if(limit.attempts>5)return false
 const res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},signal:AbortSignal.timeout(6000),body:JSON.stringify({from:'Trading Academy Haiti <academy@mail.trading.braintechkensolutions.com>',to:[row.email],subject:'Trading Academy Haïti · Kòd verifikasyon',text:'Kòd ou / Votre code : '+code+'\nValab 10 minit. Pa pataje kòd sa a.\nValable 10 minutes. Ne partage pas ce code. Si tu n’as rien demandé, ignore ce message.'})})
 return res.ok
}
export async function enroll(f:FormData):Promise<Issue[]>{
 const errors=signupIssues(f)
 if(errors.length)return errors
 const phone=normalizePhone(read(f,'phone'))!,pin=read(f,'pin')
 const mail={data:read(f,'email').toLowerCase()}
 const first=read(f,'first'),last=read(f,'last')
 let id:string,upgrade=false
 try{
 const user=await currentSession()
 if(user&&(!user.student_id||user.role!=='student'))return ['session']
 upgrade=!!user
 id=user?.student_id||randomUUID()
 if(!upgrade&&!await registrationOpen())return ['closed']
 const hash=await credential(phone,pin)
 await sql().begin(async tx=>{
 if(!upgrade){
 const [quota]=await tx`INSERT INTO academy_private.academy_login_limits AS l VALUES('registration',date_trunc('day',now(),'America/Port-au-Prince'),1) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN l.window_start=excluded.window_start THEN l.attempts+1 ELSE 1 END,window_start=excluded.window_start RETURNING attempts`
 if(quota.attempts>DAILY_REGISTRATION_LIMIT)throw Error('limit')
 await tx`INSERT INTO academy_private.academy_students(id,alias,access_hash) VALUES(${id},${'TA-'+id.slice(0,8)},${hash})`
 }
 const rows=await tx`UPDATE academy_private.academy_students SET short_pin=true,verified_at=CASE WHEN email=${mail.data} THEN verified_at END,otp_hash=null,first_name=${first},last_name=${last},phone=${phone},whatsapp=${f.has('whatsapp')},email=${mail.data},access_hash=${hash} WHERE id=${id} AND NOT short_pin AND active RETURNING id`
 if(!rows.length)throw Error('session')
 const ref=inviteCode(f.get('referral'))
 if(ref&&!upgrade)await tx`UPDATE academy_private.academy_students child SET invited_by=parent.id FROM academy_private.academy_students parent
 WHERE child.id=${id} AND child.invited_by IS NULL AND parent.invite_code=${ref} AND parent.active AND parent.verified_at IS NOT NULL AND parent.id<>child.id AND lower(parent.email)<>lower(child.email)`
 })
 }catch(e){
 if(e instanceof Error && (e.message==='limit'||e.message==='session'))return [e.message]
 const code=(e as {code?:string})?.code
 if(code==='23505')return ['duplicate']
 console.error('academy enrollment failed',code?.match(/^[A-Z0-9_]{3,24}$/)?.[0]??'unknown')
 return ['service']
 }
 const delivered=await send(id).catch(()=>false)
 if(!upgrade){
 try{queuePush({role:'admin'})}catch{}
 if(!await login('student',pin,phone).catch(()=>false))return ['saved']
 }
 redirect('/app/espace-eleve?mail='+(delivered?'sent':'pending'))
}
export async function phoneLogin(_:string,f:FormData){
 const phone=normalizePhone(read(f,'phone')),pin=read(f,'pin')
 try{if(!phone||!await login('student',pin,phone))return 'Nimewo oswa PIN pa valab. Identifiants incorrects ou trop de tentatives.'}catch{return failed}
 redirect('/app/espace-eleve')
}
export async function verify(_:string,f:FormData){
 const user=await currentSession()
 if(!user?.student_id)return failed
 const id=user.student_id
 if(f.has('consent')){
 await sql()`UPDATE academy_private.academy_students SET whatsapp=${f.has('whatsapp')} WHERE id=${id}`
 }else if(f.has('resend')){
 const mail=email(f)
 if(!mail.success)return invalid
 await sql()`UPDATE academy_private.academy_students SET email=${mail.data},otp_hash=null WHERE id=${id} AND verified_at IS NULL AND email<>${mail.data} AND (otp_sent IS NULL OR otp_sent<now()-interval '2 minutes')`
 const ok=await send(id).catch(()=>false)
 revalidatePath('/app/espace-eleve')
 return ok?'Kòd voye · Code envoyé':'Pa voye. Envoi indisponible ou trop récent.'
 }else{
 const hash=digest('otp:'+id+':'+read(f,'otp'))
 try{
 const [row]=await sql()`UPDATE academy_private.academy_students SET otp_tries=otp_tries+1,verified_at=CASE WHEN otp_hash=${hash} THEN now() END,otp_hash=CASE WHEN otp_hash=${hash} THEN NULL ELSE otp_hash END WHERE id=${id} AND verified_at IS NULL AND otp_hash IS NOT NULL AND otp_tries<5 AND otp_sent>now()-interval '10 minutes' RETURNING verified_at`
 if(!row?.verified_at)return 'Kòd pa valab · Code invalide ou expiré'
 }catch{return invalid}
 }
 revalidatePath('/app/espace-eleve')
 return 'Anrejistre · Enregistré'
}
