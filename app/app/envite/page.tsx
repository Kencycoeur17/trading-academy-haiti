import {redirect} from 'next/navigation'
import {myInvitations} from '@/lib/cohort/invite-server'
import {Invitations} from './share'
export default async function Page(){
 const info=await myInvitations()
 if(!info)redirect('/connexion')
 return <Invitations {...info}/>
}
