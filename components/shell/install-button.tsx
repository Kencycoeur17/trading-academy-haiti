'use client'

import { useEffect, useState } from 'react'
import { Download, Share } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

export function InstallButton({admin=false}:{admin?:boolean}={}) {
  const [deferred, setDeferred] = useState<PromptEvent | null>(null)
  const [ios, setIos] = useState(false)
  const [showIos, setShowIos] = useState(false)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
    setInstalled(standalone)
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone)
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setDeferred(e as PromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferred(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed || (!admin && !deferred && !ios)) return null

  const install = async () => {
    if (ios || !deferred) return setShowIos(true)
    if (!deferred) return
    await deferred.prompt()
    await deferred.userChoice
    setDeferred(null)
  }

  return (
    <>
      <Button variant="ghost" size={admin?'sm':'icon'} onClick={install} aria-label="Enstale aplikasyon an">
        <Download className="size-5" />{admin&&"Enstale TA Admin"}
      </Button>
      <Dialog open={showIos} onOpenChange={setShowIos}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enstale aplikasyon an</DialogTitle>
            <DialogDescription> {admin?'Administrasyon an mande entènèt.':'Swiv etap sa yo.'}</DialogDescription>
          </DialogHeader>
          {!ios?<p>Nan Chrome, ouvri meni ⋮ epi chwazi “Installer l’application” oswa “Ajouter à l’écran d’accueil” si opsyon an disponib.</p>:<ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed">
            <li>
              Louvri paj la nan <strong>Safari</strong>.
            </li>
            <li>
              Peze bouton Pataje <Share className="inline size-4" aria-label="Pataje" />.
            </li>
            <li>
              Chwazi <strong>Sur l’écran d’accueil / Add to Home Screen</strong>.
            </li>
            <li>Peze Ajoute.</li>
          </ol>}
        </DialogContent>
      </Dialog>
    </>
  )
}
