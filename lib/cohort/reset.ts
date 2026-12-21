'use server'
import {randomInt} from 'node:crypto'
import {after} from 'next/server'
import {sql} from './server'
import {digest,credential,normalizePhone} from './member'

const read=(data:FormData,key:string)=>String(data.get(key)??'').trim()
async function dispatch(phone:string,address:string){
 const key=process.env.ACADEMY_RESEND_KEY
 if(!key||process.env.VERCEL_ENV!=='production')return
 const code=String(randomInt(10000000,100000000))
 const [student]=await sql()`UPDATE academy_private.academy_students SET reset_hash=${digest('reset:'+phone+':'+code)},reset_attempts=0,reset_sent=now()
 WHERE phone=${phone} AND email=${address} AND verified_at IS NOT NULL AND active AND short_pin
 AND (reset_sent IS NULL OR reset_sent<now()-interval '2 minutes') RETURNING id`
 if(!student)return
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},signal:AbortSignal.timeout(7000),
 body:JSON.stringify({from:'Trading Academy Haiti <academy@mail.trading.braintechkensolutions.com>',to:[address],subject:'Trading Academy Haïti · Nouvo PIN / Nouveau PIN',text:'Kòd pou chanje PIN ou / Code de réinitialisation : '+code+'\n10 minit / 10 minutes. Pa pataje kòd sa a. Si ou pa t mande l, inyore mesaj sa a. Ne communique jamais ce code. Ignore ce message si tu n’as rien demandé.'})})
 if(!response.ok)console.error('PIN reset delivery',response.status)
}
export async function resetPin(_:string,data:FormData){
 const phone=normalizePhone(read(data,'phone'))
 if(!phone)return 'phone'
 try{
 const request=data.get('mode')==='send'
 const bucket=(request?'reset-mail:':'reset-try:')+digest(phone)
 const [limit]=await sql()`INSERT INTO academy_private.academy_login_limits AS l VALUES(${bucket},date_trunc('hour',now()),1)
 ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN l.window_start=excluded.window_start THEN l.attempts+1 ELSE 1 END,window_start=excluded.window_start RETURNING attempts`
 if(limit.attempts>(request?4:15))return 'limit'
 if(request){
 const email=read(data,'email').toLowerCase()
 if(!email||email.length>254)return 'email'
 after(async()=>{try{await dispatch(phone,email)}catch{console.error('PIN reset delivery unavailable')}})
 return 'sent'
 }
 const code=read(data,'code'),pin=read(data,'pin')
 if(!/^\d{8}$/.test(code))return 'invalid'
 if(!/^\d{4,6}$/.test(pin)||pin!==read(data,'repeat'))return 'pin'
 return await sql().begin(async tx=>{
 const [row]=await tx`UPDATE academy_private.academy_students SET reset_attempts=reset_attempts+1 WHERE phone=${phone} AND active AND verified_at IS NOT NULL AND short_pin AND reset_hash IS NOT NULL AND reset_attempts<5 AND reset_sent>now()-interval '10 minutes' RETURNING id,reset_hash=${digest('reset:'+phone+':'+code)} AS valid`
 if(!row?.valid)return 'invalid'
 const hash=await credential(phone,pin)
 await tx`UPDATE academy_private.academy_students SET access_hash=${hash},reset_hash=null WHERE id=${row.id}`
 await tx`DELETE FROM academy_private.academy_sessions WHERE student_id=${row.id}`
 await tx`DELETE FROM academy_private.academy_login_limits WHERE bucket=${'tel:'+digest(phone)}`
 return 'done'
 })
 }catch{return 'failed'}
}
