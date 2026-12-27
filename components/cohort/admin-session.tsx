'use client'
import {useEffect,useState} from 'react'
import {Text} from '@/components/studio/language'

export function AdminSession({expires,now}:{expires:number;now:number}){
 const [soon,setSoon]=useState(false)
 useEffect(()=>{
  const deadline=performance.now()+expires-now
  function check(){
   const remaining=deadline-performance.now()
   setSoon(remaining<300000)
   if(remaining<=0 && navigator.onLine) location.replace('/academy-portal?expired=1')
  }
  function restore(e:PageTransitionEvent){if(e.persisted) location.reload()}
  check()
  const timer=setInterval(check,15000)
  window.addEventListener('pageshow',restore)
  document.addEventListener('visibilitychange',check)
  return ()=>{clearInterval(timer);window.removeEventListener('pageshow',restore);document.removeEventListener('visibilitychange',check)}
 },[expires,now])
 return <div className={'rounded-xl px-3 py-2 text-xs '+(soon?'bg-amber-100 text-amber-950':'bg-muted text-muted-foreground')} role="status">
  <Text ht="Sesyon an ap fini " fr="Fin de session "/>
  {new Intl.DateTimeFormat('fr-HT',{timeZone:'America/Port-au-Prince',dateStyle:'short',timeStyle:'short'}).format(expires)} · Haïti
  {soon&&<strong> · <Text ht="Anrejistre travay ou kounye a." fr="Enregistre ton travail maintenant."/></strong>}
 </div>
}
