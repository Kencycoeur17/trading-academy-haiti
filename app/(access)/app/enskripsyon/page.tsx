export const dynamic='force-dynamic'
import {registrationOpen,currentSession} from '@/lib/cohort/server'
import {redirect} from 'next/navigation'
import {Account} from '@/components/cohort/registration-form'
export default async function Page(){
 if(await currentSession())redirect('/app/espace-eleve')
 if(!await registrationOpen())return <p className="p-6">Enskripsyon fèmen · Inscriptions fermées · <a href="/connexion">Konekte</a></p>
 return <Account register/>
}
