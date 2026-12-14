import {notFound} from 'next/navigation'
import {currentSession,sql} from '@/lib/cohort/server'
import {validUuid} from '@/lib/cohort/lms-model'
import {PrintCertificate} from '@/components/cohort/lms-forms'
export const dynamic='force-dynamic'
export const metadata={title:'Sètifika akademi',robots:{index:false,follow:false,nocache:true}}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const user=await currentSession().catch(()=>null),{id}=await params
 if(!user||!validUuid(id))notFound()
 const [cert]=await sql()<{certificate_alias:string;score:number;total:number;reviewed_at:string}[]>`SELECT certificate_alias,score,total,reviewed_at::text FROM academy_private.lms_exams WHERE certificate_id=${id} AND status='approved' AND (${user.role==='admin'} OR student_id=${user.student_id})`
 if(!cert)notFound()
 return <div className="mx-auto max-w-3xl space-y-4"><article className="space-y-6 rounded-2xl border-4 border-primary bg-card p-8 text-center print:bg-white print:text-black"><p className="text-sm font-semibold uppercase tracking-widest">Braintechken · Trading Academy Haïti™</p><h1 className="text-3xl font-semibold">Sètifika reyisit</h1><p>Akademi an konfime elèv ki itilize psedonim</p><h2 className="break-words text-3xl font-bold text-primary">{cert.certificate_alias}</h2><p>te valide 8 nivo prensipal yo, gwo evalyasyon final la ak revizyon administratè.</p><p className="text-xl font-semibold">{cert.score}/{cert.total} · {Math.floor(cert.score*100/cert.total)}%</p><p>Dat validasyon: {new Date(cert.reviewed_at).toLocaleDateString('fr-HT',{timeZone:'America/Port-au-Prince'})}</p><p className="break-all text-xs">Referans prive: {id}</p><p className="text-xs">Atestasyon entèn aprantisaj ak simulation. Pa yon diplòm leta, lisans pwofesyonèl oswa garanti kapasite pou fè pwofi. Verifye estati a ak administratè akademi an.</p></article><PrintCertificate/></div>
}
