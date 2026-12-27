'use client'
import {useState} from 'react'
import {Users,Copy,Share2,MessageCircle} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {useLanguage} from '@/components/studio/language'
import {inviteLink,limit,reward} from '@/lib/cohort/invite'
import Link from 'next/link'

export function Invitations({code,total,qualified,xp,invited,welcome}:{code:string|null;total:number;qualified:number;xp:number;invited:boolean;welcome:boolean}){
 const {t}=useLanguage()
 const [status,set]=useState('')
 const link=code?inviteLink(code):''
 const message=t('Bonjou! 🇭🇹 Vin aprann baz trading ak mwen sou Trading Academy Haïti. Kou an kreyòl, quiz ak pratik ak lajan fiktif. Tout bagay gratis, san depo. Avèk lyen sa a, ou jwenn 25 XP lè w verifye imel ou epi w pase premye nivo w. Mwen ka resevwa 25 XP tou.','Salut ! 🇭🇹 Rejoins-moi sur Trading Academy Haïti pour apprendre en créole ou en français. Cours, quiz et simulations gratuits, sans dépôt. Avec ce lien, tu gagnes 25 XP après vérification de ton e-mail et validation d’un niveau. Je peux aussi recevoir 25 XP.')
 async function copy(value:string){
  try{await navigator.clipboard.writeText(value);set(t('Kopye!','Copié !'))}catch{set(t('Peze lontan pou kopye tèks la.','Appuie longuement pour copier le texte.'))}
 }
 async function share(){
  if(!navigator.share)return copy(message+'\n'+link)
  try{await navigator.share({title:'Trading Academy Haïti',text:message,url:link})}catch(e){if((e as Error).name!=='AbortError')await copy(message+'\n'+link)}
 }
 return <div className="mx-auto w-full max-w-2xl space-y-5">
 <header className="studio-banner space-y-3"><Users/><h1 className="text-2xl font-bold">{t('Envite zanmi w','Inviter mes amis')}</h1>
 <p>{t('Chak zanmi ki verifye imel li epi ki valide yon nivo resevwa 25 XP. Ou resevwa 25 XP pou chak nan 10 premye zanmi ki fè sa.','Chaque ami qui vérifie son e-mail et valide un niveau reçoit 25 XP. Tu gagnes 25 XP pour chacun des 10 premiers.')}</p>
 <div className="h-2 rounded bg-white/20"><div className="h-full rounded bg-emerald-300" style={{width:Math.min(100,100*qualified/limit)+'%'}}/></div>
 <p>{Math.min(qualified,limit)*reward} / {limit*reward} XP · {t('Bonis envitasyon','Bonus de parrainage')}</p></header>
 <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[t('Enskri','Inscrits'),t('An atant','En attente'),t('Valide','Validés'),t('XP total','Total XP')].map((v,i)=><div className="rounded-xl border bg-card p-3 text-sm" key={i}>{v}<strong className="block text-xl">{[total,total-qualified,qualified,xp][i]}</strong></div>)}</div>
 {invited&&<p className="rounded-xl border p-4">{welcome?t('Ou resevwa 25 XP akèy!','Tu as reçu 25 XP de bienvenue !'):t('Verifye imel ou epi valide yon nivo pou 25 XP akèy ou.','Vérifie ton e-mail et valide un niveau pour tes 25 XP de bienvenue.')}</p>}
 {code?<section className="space-y-4 rounded-2xl border bg-card p-5">
 <h2 className="font-semibold">{t('Lyen pa m','Mon lien personnel')}</h2>
 <p className="select-all break-all rounded-xl bg-muted p-3 text-sm" data-testid="invite-link">{link}</p>
 <div className="flex flex-wrap gap-2"><Button asChild><a target="_blank" rel="noopener noreferrer" href={'https://wa.me/?text='+encodeURIComponent(message+'\n'+link)}><MessageCircle/>WhatsApp</a></Button>
 <Button variant="outline" onClick={()=>copy(link)}><Copy/>{t('Kopye lyen','Copier le lien')}</Button>
 <Button variant="outline" onClick={share}><Share2/>{t('Pataje','Partager')}</Button></div>
 <p role="status" className="text-primary">{status}</p>
 <details><summary className="cursor-pointer">{t('Gade mesaj la','Voir le message')}</summary><p className="my-3 select-text text-sm">{message}</p><Button variant="outline" onClick={()=>copy(message+'\n'+link)}>{t('Kopye mesaj la','Copier le message')}</Button></details></section>:
 <Link href="/app/espace-eleve" className="block rounded-xl border p-4 text-primary">{t('Verifye imel ou pou jwenn lyen ou','Vérifie ton e-mail pour obtenir ton lien')} →</Link>}
 <p className="text-sm text-muted-foreground">{t('Se sèlman nouvo kont aktif ki konte. Yon sèl moun ka envite w. XP yo pa lajan epi yo pa chanje klasman semèn nan. Voye lyen an sèlman bay moun ki enterese.','Seuls les nouveaux comptes actifs comptent. Un parrain par compte. Ces XP sont sans valeur monétaire et hors classement hebdomadaire. Partage le lien uniquement avec les personnes intéressées.')}</p>
 </div>
}
