'use client'

import { useSyncExternalStore } from 'react'
import { Wifi, WifiOff } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

function subscribe(cb: () => void) {
  window.addEventListener('online', cb)
  window.addEventListener('offline', cb)
  return () => {
    window.removeEventListener('online', cb)
    window.removeEventListener('offline', cb)
  }
}

export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
}

export function NetworkStatus() {
  const online = useOnline()
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span role="status" className="flex size-9 items-center justify-center" aria-label={online ? 'Sou entènèt' : 'Ofline'}>
          {online ? <Wifi className="size-5 text-primary" /> : <WifiOff className="size-5 text-loss" />}
        </span>
      </TooltipTrigger>
      <TooltipContent>{online ? 'Sou entènèt' : 'Ofline — leson, lab, quiz ak jounal toujou mache'}</TooltipContent>
    </Tooltip>
  )
}
