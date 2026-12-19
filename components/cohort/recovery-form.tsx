'use client'
import {useActionState} from 'react'
import {recoverPin} from '@/lib/cohort/actions'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
export function RecoveryForm(){
  const [state,form,pending]=useActionState(recoverPin,{})
  if(state.reference) return <div className="space-y-3 rounded-xl border p-4" role="status"><h2 className="font-semibold">Demann an anrejistre</h2><p className="text-sm">Kopye referans sa a epi kontakte animatè akademi an an prive oswa an pèsòn. Li dwe verifye idantite w anvan li ka kreye yon nouvo PIN. Referans sa a pa yon prèv idantite.</p><code className="block break-all select-all">{state.reference}</code></div>
  return <form action={form} className="grid gap-3">
    <label htmlFor="recover-alias">Telefòn, kòd sipò oswa ansyen psedonim</label><Input id="recover-alias" name="alias" required minLength={2} maxLength={32} autoComplete="off"/>
    <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="accept" required/> Mwen dakò kontakte administratè a an prive pou verifye idantite mwen. Mwen pap voye modpas, PIN ni pyès idantite nan fòm sa a.</label>
    <Button disabled={pending}>{pending?'N ap voye…':'Voye demann bay administratè'}</Button>
    {state.error&&<p role="alert" className="text-sm">{state.error}</p>}
  </form>
}
