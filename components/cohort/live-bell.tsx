'use client'
import Link from 'next/link'
import {useEffect,useRef,useState} from 'react'
import {Bell,Volume2,VolumeX,RefreshCw} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {Dialog,DialogTrigger,DialogContent,DialogHeader,DialogTitle,DialogDescription,DialogClose} from '@/components/ui/dialog'
import {useRouter} from 'next/navigation'
import {toast} from 'sonner'
export function LiveBell({role,initial}:{role:'admin'|'student';initial?:number|null}){
 const [count,setCount]=useState<number|null>(initial??null),[sound,setSound]=useState(false),[desktop,setDesktop]=useState(false),[offline,setOffline]=useState(false)
 const [open,setOpen]=useState(false)
 const audio=useRef<AudioContext|null>(null),known=useRef<Set<string>|null>(null),router=useRouter(),soundRef=useRef(false),desktopRef=useRef(false)
 function tone(){const a=audio.current;if(!a||a.state!=='running')return;const osc=a.createOscillator(),gain=a.createGain();osc.frequency.value=660;gain.gain.setValueAtTime(.055,a.currentTime);gain.gain.exponentialRampToValueAtTime(.001,a.currentTime+.22);osc.connect(gain);gain.connect(a.destination);osc.start();osc.stop(a.currentTime+.25)}
 async function toggleSound(){if(sound){setSound(false);soundRef.current=false;return}try{audio.current??=new AudioContext();await audio.current.resume();setSound(true);soundRef.current=true;tone()}catch{toast('Son pa disponib sou aparèy sa a.')}}
 async function toggleDesktop(){if(desktop){setDesktop(false);desktopRef.current=false;return}try{if(!('Notification' in window)||await Notification.requestPermission()!=='granted'){toast('Notifikasyon navigatè pa otorize.');return}setDesktop(true);desktopRef.current=true}catch{toast('Notifikasyon navigatè pa disponib.')}}
 useEffect(()=>{setCount(initial??null)},[initial])
 useEffect(()=>{let active=true,busy=false,last=0;const controller=new AbortController()
 const poll=async()=>{if((document.hidden&&!desktopRef.current&&!soundRef.current)||Date.now()-last<5000)return;if(busy||!navigator.onLine){if(active&&!navigator.onLine)setOffline(true);return}busy=true;last=Date.now();try{const r=await fetch('/api/lms/notifications',{cache:'no-store',signal:typeof AbortSignal.any==="function"?AbortSignal.any([controller.signal,AbortSignal.timeout(12000)]):controller.signal});if(!r.ok){if(active)setOffline(true);return}const data=await r.json() as {count:number;items:string[]};if(!active||!Array.isArray(data.items))return;const fresh=known.current!==null&&data.items.some(id=>!known.current!.has(id));known.current=new Set(data.items);setCount(data.count);setOffline(false);if(fresh){toast('Ou gen nouvo notifikasyon nan akademi an.');if(soundRef.current)tone();if(desktopRef.current&&document.hidden&&'Notification' in window&&Notification.permission==='granted')try{const reg=await navigator.serviceWorker?.getRegistration();if(reg?.active)await reg.showNotification('Trading Academy Haïti',{body:'Ou gen yon nouvo notifikasyon. Louvri akademi an.',tag:'academy-lms'});else new Notification('Trading Academy Haïti',{body:'Ou gen yon nouvo notifikasyon. Louvri akademi an.',tag:'academy-lms'})}catch{}}}catch{if(active)setOffline(true)}finally{busy=false}}
 void poll();const t=setInterval(poll,45000);window.addEventListener('focus',poll);window.addEventListener('online',poll);return()=>{active=false;controller.abort();clearInterval(t);window.removeEventListener('focus',poll);window.removeEventListener('online',poll);if(audio.current){void audio.current.close().catch(()=>{});audio.current=null}}},[role])
 return <div className="no-print flex min-w-0 flex-wrap items-center gap-1">
 <Button asChild size="sm" variant="outline"><Link href={role==='admin'?'/academy-portal?tab=notifications':'/app/lms?tab=notifications'} aria-label="Notifikasyon akademi"><Bell className="size-4"/><span aria-live="polite">{count??'—'}</span>{offline&&<span className="text-xs text-muted-foreground">Offline</span>}</Link></Button>
 <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button type="button" variant="outline" size="sm" aria-label="Paramèt alèt">Alèt</Button></DialogTrigger>
 <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto w-[calc(100%-2rem)] max-w-sm p-4 sm:p-6" data-testid="alert-settings">
 <DialogHeader className="pr-6"><DialogTitle>Paramèt alèt</DialogTitle><DialogDescription>Alèt pandan sit la ouvè. Verifikasyon chak 45 segonn.</DialogDescription></DialogHeader>
 <div className="space-y-2"><Button type="button" size="lg" variant="outline" className="w-full justify-start" aria-pressed={sound} onClick={toggleSound}>{sound?<Volume2 className="size-4"/>:<VolumeX className="size-4"/>} Son: {sound?'Aktif':'Fèmen'}</Button><Button type="button" size="lg" variant="outline" className="w-full justify-start" aria-pressed={desktop} onClick={toggleDesktop}>Alèt navigatè: {desktop?'Aktif':'Fèmen'}</Button><Button type="button" size="lg" variant="outline" className="w-full justify-start" onClick={()=>{setOpen(false);router.refresh();window.dispatchEvent(new Event('focus'))}}><RefreshCw className="size-4"/> Rafrechi paj</Button>
 <Button asChild variant="outline" className="w-full whitespace-normal h-auto min-h-10" onClick={()=>setOpen(false)}><Link href={role==='admin'?'/academy-portal?tab=notifications':'/app/lms?tab=notifications'}>Sant notifikasyon ak Push</Link></Button></div><DialogClose asChild><Button type="button" className="w-full">Fèmen</Button></DialogClose>
 </DialogContent></Dialog></div>
}
