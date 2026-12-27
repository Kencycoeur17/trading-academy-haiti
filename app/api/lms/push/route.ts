import {NextResponse} from 'next/server'
import {currentSession} from '@/lib/cohort/server'
import {pushStatus,setPushEnabled,registerPush,removePush} from '@/lib/cohort/push-server'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'private, no-store, max-age=0','Vary':'Cookie'}
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers})
export async function GET(){try{if(!await currentSession())return reply({error:'unauthorized'},401);return reply(await pushStatus())}catch{return reply({error:'unavailable'},503)}}
export async function POST(req:Request){
 try{if(req.headers.get('origin')!==new URL(req.url).origin||!await currentSession())return reply({error:'forbidden'},403)
 if(Number(req.headers.get('content-length')??0)>5000)return reply({error:'too large'},413)
 const text=await req.text();if(text.length>5000)return reply({error:'too large'},413);const body=JSON.parse(text)
 if(body.action==='enable'||body.action==='disable')await setPushEnabled(body.action==='enable')
 else if(body.action==='subscribe')await registerPush(body.endpoint)
 else if(body.action==='unsubscribe')await removePush(body.endpoint)
 else if(body.action==='status')return reply(await pushStatus(body.endpoint))
 else return reply({error:'invalid'},400)
 return reply({ok:true})
 }catch{return reply({error:'unavailable'},400)}
}
