export const dynamic='force-dynamic'
import {currentSession} from '@/lib/cohort/server'
import {redirect} from 'next/navigation'
import {Account} from '@/components/cohort/registration-form'
export default async function Page(){
 const u=await currentSession()
 if(u)redirect(u.role==='admin'?'/academy-portal':'/app/espace-eleve')
 return <Account/>
}
