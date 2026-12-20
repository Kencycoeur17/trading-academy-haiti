import {EmailReset} from '@/components/cohort/email-reset'
import Link from 'next/link'
import {RecoveryForm} from '@/components/cohort/recovery-form'
import {configured} from '@/lib/cohort/server'
export const metadata={title:'PIN bliye',robots:{index:false,follow:false,nocache:true}}
export const dynamic='force-dynamic'
export default function Page(){return <section className="mx-auto max-w-lg space-y-5 rounded-2xl border bg-card p-6"><EmailReset/><h2 className="border-t pt-5 font-semibold">San imel verifye? · Assistance admin</h2>{configured()?<RecoveryForm/>:<p>Sèvis la poko aktive. Kontakte animatè a.</p>}<Link className="underline text-sm" href="/app/espace-eleve">Retounen konekte</Link></section>}
