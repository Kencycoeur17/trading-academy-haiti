'use client'
import {useActionState,useState} from 'react'
import {Switch,useLanguage} from '@/components/studio/language'
import {resetPin} from '@/lib/cohort/reset'
import {Button} from '@/components/ui/button'
import Link from 'next/link'
const field='block w-full min-w-0 rounded-xl border bg-background p-3 mt-1 text-base'
export function EmailReset(){
 const {t}=useLanguage()
 const [state,action,busy]=useActionState(resetPin,'')
 const [phone,setPhone]=useState(''),[mail,setMail]=useState('')
 const messages:Record<string,string>={
 phone:t('Verifye nimewo a.','Vérifie le numéro.'),email:t('Verifye imel la.','Vérifie ton e-mail.'),
 sent:t('Si enfòmasyon yo koresponn ak yon kont ki gen imel verifye, w ap resevwa yon kòd. Tcheke spam. Tann 2 minit anvan ou mande yon lòt.','Si les informations correspondent à un compte vérifié, tu recevras un code. Vérifie tes spams. Attends 2 minutes avant de réessayer.'),
 invalid:t('Kòd la pa bon oswa li ekspire.','Code incorrect ou expiré.'),
 pin:t('De PIN yo dwe menm epi gen 4 a 6 chif.','Les PIN doivent être identiques et comporter 4 à 6 chiffres.'),
 limit:t('Twòp esè. Eseye ankò nan yon èdtan.','Trop de tentatives. Réessaie dans une heure.'),
 done:t('PIN ou chanje. Tout sesyon yo fèmen.','PIN modifié. Toutes les sessions ont été fermées.'),
 failed:t('Sèvis la pa disponib. Eseye pita.','Service indisponible. Réessaie plus tard.')}
 return <><div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">{t('PIN bliye?','PIN oublié ?')}</h1><Switch/></div>
 {state!=='done'&&<form className="grid gap-3" action={action}>
 <label>{t('Telefòn','Téléphone')}<input className={field} type="tel" name="phone" required value={phone} onChange={e=>setPhone(e.target.value)}/></label>
 <label>{t('Imel verifye','E-mail vérifié')}<input type="email" name="email" className={field} required value={mail} onChange={e=>setMail(e.target.value)}/></label>
 <Button disabled={busy} name="mode" value="send">{t('Resevwa kòd la','Recevoir le code')}</Button></form>}
 <p role="status" className="text-sm font-medium">{messages[state]}</p>
 {state==='done'?<Link href="/connexion" className="underline">{t('Konekte','Connexion')}</Link>:<form className="grid gap-3 rounded-2xl border p-4" action={action}>
 <input type="hidden" name="phone" value={phone}/>
 {[['code',t('Kòd imel · 8 chif','Code e-mail · 8 chiffres')],['pin',t('Nouvo PIN','Nouveau PIN')],['repeat',t('Konfime PIN','Confirmer le PIN')]].map(([name,title])=><label key={name}>{title}<input className={field} name={name} required inputMode="numeric" pattern={name==='code'?'[0-9]{8}':'[0-9]{4,6}'} type={name==='code'?'text':'password'} autoComplete={name==='code'?'one-time-code':'new-password'}/></label>)}
 <small>{t('10 minit · 5 esè · PIN 4 a 6 chif. Tout sesyon ap fèmen.','10 minutes · 5 essais · PIN de 4 à 6 chiffres. Toutes les sessions seront fermées.')}</small>
 <Button disabled={busy} name="mode" value="reset">{t('Chanje PIN','Changer le PIN')}</Button></form>}</>
}
