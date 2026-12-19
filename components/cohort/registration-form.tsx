'use client'
import {useLanguage} from '@/components/studio/language'


import { useActionState, useState } from 'react'
import Link from 'next/link'
import { register } from '@/lib/cohort/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function RegistrationForm() {
  const {fr,t:tr}=useLanguage()
  const [state,form,pending]=useActionState(register,{})
  const [saved,setSaved]=useState(false)
  const [copied,setCopied]=useState(false)
  if(state.code) return <section className="space-y-4" aria-label="Kont ou kreye">
    <h2 className="text-xl font-semibold">{tr("Kont ou kreye!","Compte créé !")}</h2>
    <p className="text-sm">{tr("Men PIN prive ou. Se sèl fason ou ka konekte. Konsève l nan yon kote ki an sekirite; nou pap montre l ankò.","Voici ton PIN privé. Conserve-le en sécurité pour te connecter. Il ne sera plus affiché.")}</p>
    <code className="block select-all break-words rounded-xl border border-primary/40 bg-primary/5 p-4 text-center text-2xl font-semibold tracking-wide tabular-nums">{state.code.replace(/(\d{4})(?=\d)/g,'$1 ')}</code>
    <Button type="button" variant="outline" className="w-full" onClick={async()=>{try{await navigator.clipboard.writeText(state.code!);setCopied(true)}catch{setCopied(false)}}}>{copied?tr('PIN kopye','PIN copié'):tr('Kopye PIN mwen','Copier mon PIN')}</Button>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={saved} onChange={e=>setSaved(e.target.checked)}/> {tr("Mwen konsève PIN mwen nan yon kote prive.","J’ai conservé mon PIN en lieu sûr.")}</label>
    {saved ? <Button asChild className="w-full"><Link href="/app/espace-eleve">{tr("Konekte nan espas elèv mwen","Accéder à mon espace")}</Link></Button> : <Button disabled className="w-full">{tr("Konekte nan espas elèv mwen","Accéder à mon espace")}</Button>}
    <p className="text-xs text-muted-foreground">{tr("Pa voye PIN ou bay pèsonn. Si w pèdi l, akademi an ka ede w sèlman si li ka verifye kont ou san dout.","Ne communique ton PIN à personne. La récupération dépend de la vérification du compte.")}</p>
  </section>
  return <form action={form} className="grid gap-4">
    <label htmlFor="student-alias" className="text-sm font-medium">{tr("Psedonim ou","Ton pseudonyme")}</label>
    <Input id="student-alias" name="alias" required minLength={2} maxLength={32} autoComplete="off" placeholder="Egzanp: MangoKlere" aria-describedby="alias-help"/>
    <p id="alias-help" className="text-xs text-muted-foreground">{tr("Pa itilize non konplè, nimewo telefòn, imel oswa dat nesans ou.","Évite nom complet, téléphone, e-mail et date de naissance.")}</p>
    <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="accept" required className="mt-1"/> {tr("Mwen konprann akademi an se pou aprann ak pratike ak lajan fiktif sèlman. Pwofil mwen prive.","Je comprends que les exercices utilisent uniquement de l’argent fictif. Mon profil est privé.")}</label>
    {state.error && <p role="alert" className="rounded-lg border p-3 text-sm">{state.error}</p>}
    <Button disabled={pending}>{pending?tr('N ap kreye kont ou…','Création…'):tr('Kreye kont gratis mwen','Créer mon compte gratuit')}</Button>
  </form>
}
