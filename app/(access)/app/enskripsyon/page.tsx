export const dynamic='force-dynamic'
import {inviteCode} from '@/lib/cohort/invite'
import {registrationOpen,currentSession,sql} from '@/lib/cohort/server'
import {redirect} from 'next/navigation'
import {Account} from '@/components/cohort/registration-form'
export default async function Page({searchParams}:{searchParams:Promise<{ref?:string}>}){
 if(await currentSession())redirect('/app/espace-eleve')
 if(!await registrationOpen())return <p className="p-6">Enskripsyon fèmen · Inscriptions fermées · <a href="/connexion">Konekte</a></p>
 const raw=(await searchParams).ref
 const code=inviteCode(raw)
 const valid=code&&(await sql()`SELECT 1 FROM academy_private.academy_students WHERE active AND verified_at IS NOT NULL AND invite_code=${code}`).length
 return <Account register referral={valid?code:raw?'invalid':undefined}/>
}
