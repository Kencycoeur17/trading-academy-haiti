'use client'
import {useLanguage} from '@/components/studio/language'


import { useActionState, useState } from 'react'
import Link from 'next/link'
import { adminSignIn, studentSignIn, invite, manageStudent } from '@/lib/cohort/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function SignInForm({admin=false}:{admin?:boolean}) {
  const [state,form,pending] = useActionState(admin ? adminSignIn : studentSignIn,{})
  const [visible,reveal]=useState(false)
  const [legacy,setLegacy] = useState(false)
  const {fr,t:tr}=useLanguage()
  const numeric = !admin && !legacy
  return <form action={form} className="grid w-full max-w-sm gap-3">
    <label htmlFor="academy-code" className="text-sm font-medium">{admin ? tr('Modpas administratè',"Mot de passe administrateur") : numeric ? tr('PIN prive (12 chif)',"PIN privé (12 chiffres)") : tr('Kòd aksè prive',"Code privé")}</label>
    <Input key={String(numeric)} id="academy-code" name="code" type={admin&&visible?"text":"password"} inputMode={numeric ? 'numeric' : 'text'} autoComplete="current-password" spellCheck={false} autoCapitalize="none" required maxLength={numeric ? 16 : 128} placeholder={numeric ? '•••• •••• ••••' : admin ? '••••••••••••' : 'Kòd aksè'} />
    {admin && <button type="button" aria-pressed={visible} onClick={()=>reveal(!visible)} className="justify-self-end py-1 text-sm text-primary">{visible?tr('Kache modpas la','Masquer le mot de passe'):tr('Montre modpas la','Afficher le mot de passe')}</button>}
    {!admin && <button type="button" className="w-fit text-sm text-muted-foreground underline" onClick={()=>setLegacy(v=>!v)}>{legacy ? tr('Itilize PIN mwen',"Utiliser mon PIN") : tr('Mwen gen yon ansyen kòd',"Ancien code")}</button>}
    {admin && <p className="text-xs text-muted-foreground">{tr("Sesyon an dire 8 èdtan. Dekonekte lè w fini.","Session de 8 heures. Déconnecte-toi après utilisation.")}</p>}
    {numeric && <p className="text-xs text-muted-foreground">{tr("Antre PIN akademi an te ba ou a. Pa pataje l ak pèsonn.","Utilise le PIN fourni par l’académie. Garde-le secret.")}</p>}
    {!admin && <Link href="/app/pin-bliye" className="text-sm font-medium underline">{tr("Mwen bliye PIN mwen","PIN oublié")}</Link>}
    {state.error && <p role="alert" className="text-sm">{admin&&fr?(state.error.startsWith('Modpas pa')?'Mot de passe incorrect ou trop de tentatives. Réessaie dans une minute.':'Service indisponible. Réessaie plus tard.'):state.error}</p>}
    <Button disabled={pending}>{pending ? tr('N ap verifye…','Vérification…') : tr('Konekte',"Connexion")}</Button>
  </form>
}

export function Code({code}:{code:string}) {
  return <div role="status" className="space-y-2 rounded-lg border border-primary/40 p-3">
    <p className="text-sm">Kopye kòd sa a kounye a, epi remèt li bay elèv la an prive. Nou pa ka montre l ankò.</p>
    <code className="block select-all break-all text-sm">{code.replace(/(\d{4})(?=\d)/g, '$1 ')}</code>
    <Button type="button" variant="outline" onClick={async e=>{
      const button=e.currentTarget
      try { await navigator.clipboard.writeText(code); button.textContent='Kòd la kopye' } catch { button.textContent='Chwazi kòd la pou kopye l' }
    }}>Kopye kòd la</Button>
  </div>
}

export function InviteForm() {
  const [state,form,pending] = useActionState(invite,{})
  return <form action={form} className="grid gap-3">
    <label htmlFor="alias">Psedonim elèv la</label>
    <Input id="alias" name="alias" required minLength={2} maxLength={32} autoComplete="off" placeholder="Egzanp: MangoKlere" />
    <label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" name="adult" /> Mwen konfime elèv sa a gen 18 an oswa plis.</label>
    <Button disabled={pending}>Kreye PIN elèv</Button>
    {state.error && <p role="alert">{state.error}</p>}
    {state.code && <Code code={state.code}/>}
  </form>
}

export function StudentActions({id,active=true,pinReady=true}:{id:string;active?:boolean;pinReady?:boolean}) {
  const [state,form,pending] = useActionState(manageStudent,{})
  return <details className="rounded-lg border p-3">
    <summary className="cursor-pointer text-sm">Jere aksè</summary>
    <form action={form} className="mt-3 flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id}/>
      <label className="w-full flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required/> Mwen konfime aksyon an. Pou PIN, mwen verifye idantite elèv la an prive (pa sèlman psedonim).</label>
      {active ? <><Button variant="outline" size="sm" disabled={pending || !pinReady} name="action" value="rotate">Jenere nouvo PIN</Button><Button variant="destructive" size="sm" disabled={pending} name="action" value="close">Fèmen aksè</Button></> : <Button variant="outline" size="sm" disabled={pending} name="action" value="reopen">Reaktive kont</Button>}
    </form>
    {state.error && <p role="alert" className="mt-2">{state.error}</p>}
    {state.success && <p role="status" className="mt-2 text-sm">{state.success}</p>}
    {state.code && <div className="mt-2"><Code code={state.code}/></div>}
  </details>
}
