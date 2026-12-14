'use client'

import { useActionState } from 'react'
import { adminSignIn, studentSignIn, invite, manageStudent } from '@/lib/cohort/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function SignInForm({admin=false}:{admin?:boolean}) {
  const [state,form,pending] = useActionState(admin ? adminSignIn : studentSignIn,{})
  return <form action={form} className="grid max-w-sm gap-3">
    <label htmlFor="academy-code">Kòd aksè</label>
    <Input id="academy-code" name="code" type="password" autoComplete="current-password" spellCheck={false} autoCapitalize="none" required maxLength={128} />
    {state.error && <p role="alert" className="text-sm">{state.error}</p>}
    <Button disabled={pending}>{pending ? 'N ap verifye…' : 'Konekte'}</Button>
  </form>
}

function Code({code}:{code:string}) {
  return <div role="status" className="space-y-2 rounded-lg border border-primary/40 p-3">
    <p className="text-sm">Kopye kòd sa a kounye a, epi remèt li bay elèv la an prive. Nou pa ka montre l ankò.</p>
    <code className="block select-all break-all text-sm">{code}</code>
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
    <Button disabled={pending}>Kreye kòd aksè</Button>
    {state.error && <p role="alert">{state.error}</p>}
    {state.code && <Code code={state.code}/>}
  </form>
}

export function StudentActions({id}:{id:string}) {
  const [state,form,pending] = useActionState(manageStudent,{})
  return <details className="rounded-lg border p-3">
    <summary className="cursor-pointer text-sm">Jere aksè</summary>
    <form action={form} className="mt-3 flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id}/>
      <Button variant="outline" size="sm" disabled={pending} name="action" value="rotate">Ranplase kòd</Button>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" /> Konfime fèmen kont lan</label>
      <Button variant="destructive" size="sm" disabled={pending} name="action" value="close">Fèmen aksè</Button>
    </form>
    {state.error && <p role="alert" className="mt-2">{state.error}</p>}
    {state.code && <div className="mt-2"><Code code={state.code}/></div>}
  </details>
}
