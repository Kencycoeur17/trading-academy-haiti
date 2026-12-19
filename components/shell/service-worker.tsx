'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'

/** Registers the service worker in production and offers a reload when a new version is waiting. */
export function ServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return
    let reloading = false
    let hadController=Boolean(navigator.serviceWorker.controller)
    const onChange=()=>{
      if(!hadController){hadController=true;return}
      if(reloading)return
      reloading=true
      window.location.reload()
    }
    navigator.serviceWorker.addEventListener('controllerchange',onChange)
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        const offer = (worker: ServiceWorker) =>
          toast('Nouvo vèsyon disponib', {
            description: 'Rechaje pou jwenn dènye amelyorasyon yo.',
            duration: Infinity,
            action: { label: 'Mete ajou', onClick: () => worker.postMessage({ type: 'SKIP_WAITING' }) },
          })
        if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting)
        reg.addEventListener('updatefound', () => {
          const w = reg.installing
          w?.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w)
          })
        })
      })
      .catch(() => {})
    return ()=>navigator.serviceWorker.removeEventListener('controllerchange',onChange)
  }, [])
  return null
}
