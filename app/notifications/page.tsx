import {redirect} from 'next/navigation'
import {currentSession} from '@/lib/cohort/server'
export const dynamic='force-dynamic'
export const metadata={robots:{index:false,follow:false,nocache:true}}
export default async function Page(){const s=await currentSession().catch(()=>null);redirect(s?.role==='admin'?'/academy-portal?tab=notifications':s?.role==='student'?'/app/lms?tab=notifications':'/app/espace-eleve')}
