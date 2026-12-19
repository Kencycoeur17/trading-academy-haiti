import Link from 'next/link'
import {RecoveryForm} from '@/components/cohort/recovery-form'
import {configured} from '@/lib/cohort/server'
export const metadata={title:'PIN bliye',robots:{index:false,follow:false,nocache:true}}
export const dynamic='force-dynamic'
export default function Page(){return <section className="mx-auto max-w-lg space-y-5 rounded-2xl border bg-card p-6"><h1 className="text-2xl font-semibold">Ou bliye PIN ou?</h1><p className="text-sm text-muted-foreground">Administratè a sèlman ka ranplase PIN ou. Ansyen PIN ak sesyon yo ap anile; pwogrè w ap rete. Si li pa ka verifye idantite w, li pa dwe bay aksè.</p>{configured()?<RecoveryForm/>:<p>Sèvis la poko aktive. Kontakte animatè a.</p>}<Link className="underline text-sm" href="/app/espace-eleve">Retounen konekte</Link></section>}
