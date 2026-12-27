import Link from 'next/link'
import {sql,configured} from '@/lib/cohort/server'
import {validUuid} from '@/lib/cohort/lms-model'
import {ShieldCheck,ShieldAlert} from 'lucide-react'
export const dynamic='force-dynamic'
export const metadata={title:'Verifye sètifika',robots:{index:false,follow:false,nocache:true}}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;let status:string|null=null,unavailable=false
 if(validUuid(id)&&configured())try{const [row]=await sql()<{status:string}[]>`SELECT status FROM academy_private.lms_exams WHERE certificate_id=${id} AND status IN ('approved','revoked')`;status=row?.status??null}catch{unavailable=true}
 else if(!configured())unavailable=true
 return <main className="mx-auto grid min-h-dvh max-w-lg place-items-center p-5"><article className="w-full space-y-4 rounded-2xl border bg-card p-6"><p className="text-sm font-semibold text-primary">BRAINTECHKEN TRADING ACADEMY™</p><h1 className="text-2xl font-semibold">Verifikasyon sètifika</h1>{status==='approved'?<p className="flex items-center gap-2 font-semibold text-primary"><ShieldCheck/> Sètifika aktif</p>:<p className="flex items-center gap-2"><ShieldAlert/>{unavailable?'Verifikasyon pa disponib':status==='revoked'?'Sètifika retire':'Referans pa jwenn'}</p>}<p className="break-all text-xs">Referans: {validUuid(id)?id:'—'}</p><p className="text-sm text-muted-foreground">Rezilta sa a konfime estati referans lan sèlman. Pou pwoteje elèv yo, non, nòt ak lòt done pa piblik. Kontakte administratè a pou yon verifikasyon idantite avèk konsantman elèv la. Atestasyon entèn, pa diplòm leta oswa lisans finansye.</p><Link className="text-sm text-primary underline" href="/">Akèy akademi an</Link></article></main>
}
