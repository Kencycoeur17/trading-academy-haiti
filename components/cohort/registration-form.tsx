'use client'
import {useActionState,useState,useTransition,type FormEvent} from 'react'
import {issues,signupIssues,type Issue} from '@/lib/cohort/signup'
import Link from 'next/link'
import {ShieldCheck,ArrowRight} from 'lucide-react'
import {useLanguage,Switch} from '@/components/studio/language'
import {enroll,phoneLogin,verify} from '@/lib/cohort/members'
import {SignInForm} from './forms'
import {Button} from '@/components/ui/button'
import {Logo} from '@/components/brand/logo'
const input="mt-1 block w-full rounded-xl border bg-background px-3 py-3 text-base focus:border-primary"
export function Account({register=false,upgrade=false,referral}:{referral?:string;register?:boolean;upgrade?:boolean}){
 const {t}=useLanguage()
 const [msg,action,logging]=useActionState(phoneLogin,'')
 const [saving,start]=useTransition()
 const busy=logging||saving
 const [errors,setErrors]=useState<Issue[]>([])
 const issue=(key:string)=>errors.find(k=>k===key||(key==='phone'&&k==='duplicate'))
 const attrs=(key:string)=>register&&issue(key)?{'aria-invalid':true,'aria-describedby':'error-'+key}:{}
 function hint(key:string){
  const code=issue(key)
  if(!code)return null
  return <span id={'error-'+key} className="mt-1 block text-sm font-medium text-loss" role="alert">{t(issues[code][0],issues[code][1])}</span>
 }
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(busy)return
  const form=e.currentTarget
  const data=new FormData(form)
  function report(list:Issue[]){
   setErrors(list)
   const key=list[0]==='duplicate'?'phone':list[0]
   if(key)requestAnimationFrame(()=>form.querySelector<HTMLInputElement>('[name="'+key+'"]')?.focus())
  }
  const problems=signupIssues(data)
  report(problems)
  if(problems.length)return
  start(async()=>{
   try{report(await enroll(data))}catch{report(['service'])}
  })
 }
 const [visible,show]=useState(false)
 return <div className="mx-auto w-full max-w-lg space-y-5 px-3 py-6">
 <div className="flex items-center justify-between"><Link href="/"><Logo/></Link><Switch/></div>
 <section className="overflow-hidden rounded-3xl border bg-card shadow-xl">
 <header className="studio-banner"><ShieldCheck className="mb-4 text-emerald-200"/><p className="kicker">Trading Academy · Haïti</p>
 <h1 className="mt-2 text-2xl font-semibold">{upgrade?t('Konplete pwofil mwen','Compléter mon profil'):register?t('Kreye kont gratis','Créer un compte gratuit'):t('Byenveni ankò','Bon retour')}</h1>
 <p className="mt-2 text-sm">{register?t('Ekri non legal ou jan li dwe parèt sou sètifika a.','Indique ton identité telle qu’elle devra figurer sur le certificat.'):t('Antre nimewo telefòn ou ak PIN ou.','Utilise ton numéro de téléphone et ton PIN.')}</p></header>
 <form action={register?undefined:action} method={register?'post':undefined} noValidate={register} onSubmit={register?submit:undefined} onChange={register?e=>{
 const field=e.target.getAttribute("name")
 const current=signupIssues(new FormData(e.currentTarget))
 setErrors(old=>old.filter(k=>current.includes(k)||(k==='duplicate'&&field!=='phone')))
 }:undefined} className="space-y-4 p-5 text-sm [&_input[aria-invalid=true]]:border-red-500">
 {referral&&<div className="rounded-xl border bg-muted p-3">{referral==='invalid'?t('Lyen sa a pa valab. Ou ka enskri san envitasyon.','Lien invalide. Tu peux continuer sans parrainage.'):<><label className="flex gap-2"><input type="checkbox" name="referral" value={referral} defaultChecked/>{t('Aksepte envitasyon an · 25 XP','Accepter le parrainage · 25 XP')}</label><p className="mt-2 text-xs">{t('Verifye imel ou epi valide yon nivo. Moun ki envite w la ka jwenn 25 XP tou. Li wè kantite moun sèlman.','Vérifie ton e-mail et valide un niveau. Ton parrain peut aussi recevoir 25 XP. Il voit uniquement des compteurs.')}</p></>}</div>}
 {register&&<><div className="grid gap-3 sm:grid-cols-2">{['first','last'].map((k,i)=><label key={k}>{i?t('Siyati','Nom de famille'):t('Prenon','Prénom(s)')}<input required name={k} {...attrs(k)} autoComplete={i?'family-name':'given-name'} maxLength={50} className={input}/>{hint(k)}</label>)}</div>
 <label className="block">{t('Imel','E-mail')}<input name="email" {...attrs("email")} type="email" autoComplete="email" className={input} required maxLength={254}/>{hint("email")}</label></>}
 <label className="block">{t('Telefòn oswa WhatsApp','Téléphone ou WhatsApp')}<input name="phone" {...attrs("phone")} type="tel" autoComplete="tel" placeholder="+509 34 00 00 00" required className={input}/>{hint("phone")}</label>
 <p className="text-xs text-muted-foreground">{t('8 chif pou Ayiti. Pou lòt peyi yo, mete + ak kòd peyi a.','8 chiffres en Haïti. Ailleurs, indique + et l’indicatif pays.')}</p>
 {(register?['pin','repeat']:['pin']).map(k=><label className="block" key={k}>{k==='pin'?'PIN · '+t('4 a 6 chif','4 à 6 chiffres'):t('Konfime PIN','Confirmer le PIN')}<input className={input} name={k} {...attrs(k)} autoComplete={register?'new-password':'current-password'} type={visible?'text':'password'} inputMode="numeric" required pattern="[0-9]{4,6}" maxLength={register?undefined:6}/>{hint(k)}</label>)}
 <button type="button" className="text-primary" onClick={()=>show(!visible)}>{visible?t('Kache PIN','Masquer le PIN'):t('Montre PIN','Afficher le PIN')}</button>
 {register?<><label className="flex items-start gap-2"><input type="checkbox" name="whatsapp"/>{t('Mwen dakò pou administrasyon an kontakte m sou WhatsApp pou kou yo.','J’autorise les contacts pédagogiques de l’administration sur WhatsApp.')}</label>
 <label className="flex items-start gap-2"><input type="checkbox" name="accept" {...attrs("accept")} required/>{t('Mwen aksepte règ akademi an. Tout egzèsis yo fiktif.','J’accepte les conditions. Tous les exercices sont fictifs.')}{hint("accept")}</label>
 <Link href="/legal/privacy" className="underline">{t('Konfidansyalite','Confidentialité')}</Link> · <Link className="underline" href="/legal/terms">{t('Kondisyon','Conditions')}</Link></>:<Link className="block text-primary" href="/app/pin-bliye">{t('PIN bliye?','PIN oublié ?')}</Link>}
  {errors.map(k=>['session','saved','closed','limit','service'].includes(k)?<div key={k}>{hint(k)}</div>:null)}
 {errors.includes('duplicate')&&<Link className="block underline" href="/app/pin-bliye">{t('PIN bliye?','PIN oublié ?')}</Link>}
 {errors.includes('saved')&&<Link href="/connexion" className="block underline">{t('Konekte','Connexion')}</Link>}
 {msg&&<p role="alert"  className="text-loss">{msg}</p>}
 <Button disabled={busy} className="h-12 w-full">{busy?'…':upgrade?t('Sove','Enregistrer'):register?t('Kreye kont gratis mwen','Créer mon compte'):t('Konekte','Connexion')}<ArrowRight/></Button></form>
 {!register&&<details className="border-t p-5"><summary className="cursor-pointer text-sm">{t('Ansyen kont · PIN 12 chif oswa kòd','Ancien compte · PIN à 12 chiffres ou code')}</summary><SignInForm/></details>}
 </section>
 {!upgrade&&<Link className="block text-center text-primary" href={register?'/connexion':'/app/enskripsyon'}>{register?t('Mwen gen kont deja','Déjà inscrit ? Connexion'):t('Kreye yon kont gratis','Créer un compte gratuit')}</Link>}
 </div>
}
export function VerifyPanel({email,verified,whatsapp,alias,fullname,mail}:{email:string;verified:boolean;whatsapp:boolean;alias:string;fullname:string;mail?:string}){
 const {t}=useLanguage()
 const [msg,action,pending]=useActionState(verify,'')
 return <section className="space-y-3 rounded-2xl border bg-card p-5 text-sm"><h2 className="text-lg font-semibold">{fullname}</h2>
 <p>{t('Kòd sipò','Référence assistance')} · {alias}</p>
 {verified?<p className="text-primary">✓ {email}</p>:<>
 <p>{t('Verifye imel ou pou debloke egzamen final ak sètifika.','Vérifie ton e-mail pour débloquer l’examen final et le certificat.')}</p>
 {mail==='sent'&&<p role="status">{t('Nou voye kòd la nan imel ou. Tcheke spam tou.','Code envoyé. Pense à vérifier les courriers indésirables.')}</p>}
 {mail==='pending'&&<p className="text-gold">{t('Imel la pa pati. Ou ka deja etidye. Eseye ankò pita.','Envoi indisponible. Les cours restent ouverts. Réessaie plus tard.')}</p>}
 <form action={action} className="flex flex-wrap items-end gap-2"><label className="min-w-0 flex-1">{t('Kòd imel','Code e-mail')} · 10 min<input className={input} name="otp" inputMode="numeric" required pattern="[0-9]{6}" autoComplete="one-time-code"/></label><Button disabled={pending}>{t('Verifye','Vérifier')}</Button></form>
 <form action={action} className="flex flex-wrap gap-2"><input aria-label="Email" className={input} name="email" defaultValue={email} type="email" required/><Button name="resend" variant="outline" disabled={pending}>{t('Voye kòd la','Envoyer le code')}</Button></form></>}
 <form action={action} className="flex flex-wrap items-center gap-2"><label><input type="checkbox" name="whatsapp" defaultChecked={whatsapp}/> {t('Mwen aksepte kontak sou WhatsApp','J’autorise le contact WhatsApp')}</label><Button name="consent" disabled={pending} variant="outline">{t('Sove','Enregistrer')}</Button></form><p role="status">{msg}</p></section>
}
