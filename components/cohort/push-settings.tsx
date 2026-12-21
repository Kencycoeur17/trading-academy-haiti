'use client'
import {useState,useEffect} from 'react'
import {Button} from '@/components/ui/button'
type State={enabled:boolean;publicKey:string|null;registered?:boolean;admin:boolean}
const request=async(action:string,endpoint?:string)=>{const r=await fetch('/api/lms/push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,endpoint})});if(!r.ok)throw Error('push');return r.json()}
export function PushSettings(){
 const [state,setState]=useState<State|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failed,setFailed]=useState(false)
 const supported=typeof window!=='undefined'&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window
 async function refresh(){const r=await fetch('/api/lms/push',{cache:'no-store'});if(!r.ok)throw Error('push');const next:State=await r.json();if(supported){const reg=await navigator.serviceWorker.getRegistration();const sub=await reg?.pushManager.getSubscription();if(sub){const s=await request('status',sub.endpoint);next.registered=s.registered}}setState(next)}
 useEffect(()=>{void refresh().catch(()=>setFailed(true))},[])
 async function run(fn:()=>Promise<void>){setBusy(true);setMessage('');try{await fn();await refresh()}catch{setMessage('Aksyon pa disponib. Verifye pèmisyon navigatè a, koneksyon an oswa limit aparèy yo.')}finally{setBusy(false)}}
 async function subscribe(){if(!state?.publicKey||!supported)return;const permission=await Notification.requestPermission();if(permission!=='granted')throw Error('permission');const reg=await navigator.serviceWorker.getRegistration();if(!reg?.active)throw Error('worker')
 const existing=await reg.pushManager.getSubscription();const bytes=Uint8Array.from(atob(state.publicKey.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(state.publicKey.length/4)*4,'=')),c=>c.charCodeAt(0))
 const sub=existing??await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});await request('subscribe',sub.endpoint);setMessage('Alèt push aktive pou sesyon sa a.')}
 async function unsubscribe(){const reg=await navigator.serviceWorker.getRegistration(),sub=await reg?.pushManager.getSubscription();if(sub){await request('unsubscribe',sub.endpoint);await sub.unsubscribe()}setMessage('Alèt push dezaktive.')}
 if(!state)return <section className="min-w-0 rounded-xl border p-4"><h2 className="font-semibold">Alèt push sou aparèy</h2><p role="status" className="mt-2 text-sm text-muted-foreground">{failed?'Sèvis la pa disponib kounye a.':'N ap verifye sèvis la…'}</p>{failed&&<Button type="button" size="sm" variant="outline" onClick={()=>{setFailed(false);void refresh().catch(()=>setFailed(true))}}>Eseye ankò</Button>}</section>
 return <section className="space-y-3 rounded-xl border bg-card p-4"><h2 className="font-semibold">Alèt push sou aparèy</h2><p className="text-sm text-muted-foreground">Alèt jeneral sèlman, san non, nòt ni PIN. Opsyonèl. Apre dekoneksyon oswa ekspirasyon sesyon an, aktive ankò. Jiska 50 aparèy aktif pa anviwònman pou pilòt la.</p>
 {state.admin&&<Button size="sm" variant="outline" disabled={busy} onClick={()=>run(async()=>{await request(state.enabled?'disable':'enable');setMessage('Paramèt anrejistre.')})}>{state.enabled?'Dezaktive push akademi an':'Aktive sèvis push akademi an'}</Button>}
 {(state.enabled||state.registered)&&(supported?<Button disabled={busy} size="sm" variant="outline" onClick={()=>run(state.registered?unsubscribe:subscribe)}>{state.registered?'Retire aparèy sa a':'Aktive alèt sou aparèy sa a'}</Button>:<p className="text-sm">Navigatè sa a pa sipòte push. Sou iPhone, ajoute sit la sou ekran akèy epi ouvri app la.</p>)}
 {message&&<p role="status" className="text-sm">{message}</p>}</section>
}
