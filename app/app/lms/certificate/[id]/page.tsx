import Link from 'next/link'
import {notFound} from 'next/navigation'
import {currentSession,sql} from '@/lib/cohort/server'
import {validUuid} from '@/lib/cohort/lms-model'
import {PrintCertificate} from '@/components/cohort/lms-forms'
export const dynamic='force-dynamic'
export const metadata={title:'Sètifika akademi',robots:{index:false,follow:false,nocache:true}}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const user=await currentSession().catch(()=>null),{id}=await params
 if(!user||!validUuid(id))notFound()
 const [cert]=await sql()<{certificate_alias:string;score:number;total:number;reviewed_at:string;practical_score:number|null}[]>`SELECT certificate_alias,score,total,reviewed_at::text,practical_score FROM academy_private.lms_exams WHERE certificate_id=${id} AND status='approved' AND (${user.role==='admin'} OR student_id=${user.student_id})`
 if(!cert)notFound()
 return <div className="academy-student mx-auto w-full min-w-0 max-w-3xl space-y-4"><article id="academy-certificate" className="space-y-6 rounded-2xl border-4 border-primary bg-card p-4 sm:p-8 text-center print:bg-white print:text-black"><p className="text-sm font-semibold uppercase tracking-widest">Braintechken · Trading Academy Haïti™</p><h1 className="text-3xl font-semibold">Sètifika reyisit</h1><p>Akademi an konfime elèv ki itilize psedonim</p><h2 className="break-words text-3xl font-bold text-primary">{cert.certificate_alias}</h2><p>te valide 8 nivo prensipal yo, gwo evalyasyon final la ak revizyon administratè.</p><p className="text-xl font-semibold">{cert.score}/{cert.total} · {Math.floor(cert.score*100/cert.total)}%</p>{cert.practical_score!==null&&<p>Nòt evalyasyon pratik: {cert.practical_score}%</p>}<p>Dat validasyon: {new Date(cert.reviewed_at).toLocaleDateString('fr-HT',{timeZone:'America/Port-au-Prince'})}</p><p className="break-all text-xs">Referans verifikasyon: {id}</p><p className="text-xs">Atestasyon entèn aprantisaj ak simulation. Pa yon diplòm leta, lisans pwofesyonèl oswa garanti kapasite pou fè pwofi. Verifye estati referans lan sou paj verifikasyon akademi an, san afiche idantite elèv la.</p><p className="break-all text-xs">/certificat/{id}</p></article><div className="no-print flex flex-wrap gap-3"><PrintCertificate/><Link href={'/certificat/'+id} className="rounded-lg border px-4 py-2 text-sm underline">Verifye estati</Link></div></div>
}
