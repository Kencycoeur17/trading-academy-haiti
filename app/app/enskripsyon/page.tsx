import type { Metadata } from 'next'
import Link from 'next/link'
import { GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RegistrationForm } from '@/components/cohort/registration-form'
import { currentSession, registrationOpen } from '@/lib/cohort/server'

export const metadata:Metadata={title:'Enskripsyon elèv',robots:{index:false,follow:false,nocache:true}}
export const dynamic='force-dynamic'

export default async function RegistrationPage(){
  const user=await currentSession().catch(()=>null)
  const open=await registrationOpen().catch(()=>false)
  return <div className="mx-auto max-w-lg space-y-4 py-6 sm:py-12">
    <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-8">
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><GraduationCap aria-hidden="true"/></div>
      <header><p className="text-sm font-medium text-primary">Trading Academy Haïti</p><h1 className="mt-1 text-3xl font-semibold">Vin yon elèv</h1><p className="mt-2 text-muted-foreground">Kreye yon kont gratis ak yon psedonim. Nou ba ou yon PIN prive pou sove pwogrè w, quiz ak zetwal ou.</p></header>
      {user ? <p className="rounded-lg border p-3 text-sm">Ou deja konekte. Retounen nan espas ou.</p> : open ? <RegistrationForm/> : <p role="status" className="rounded-xl border p-4">Enskripsyon yo poko ouvè. Ou ka toujou aprann gratis kòm envite.</p>}
      <div className="space-y-2 border-t pt-4">
        <Button asChild variant="outline" className="w-full"><Link href="/app/espace-eleve">{user?'Retounen nan espas mwen':'Mwen deja gen PIN mwen'}</Link></Button>
        <Button asChild variant="ghost" className="w-full"><Link href="/app/academy/0">Kontinye kòm envite</Link></Button>
      </div>
    </section>
  </div>
}
