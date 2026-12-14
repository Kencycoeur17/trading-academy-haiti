'use client'
import {useActionState} from 'react'
import {adminControl} from '@/lib/cohort/actions'
import {Button} from '@/components/ui/button'
export function AdminControl({action,id,label}:{action:'open'|'close'|'recovery-close';id?:string;label:string}){
  const [state,form,pending]=useActionState(adminControl,{})
  return <form action={form} className="space-y-2">
    <input type="hidden" name="action" value={action}/>{id&&<input type="hidden" name="id" value={id}/>}
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" required/> Konfime</label>
    <Button size="sm" variant="outline" disabled={pending}>{label}</Button>
    {state.error&&<p role="alert" className="text-sm">{state.error}</p>}{state.success&&<p role="status" className="text-sm">{state.success}</p>}
  </form>
}
