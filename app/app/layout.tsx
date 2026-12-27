export const dynamic='force-dynamic'
import {currentSession} from '@/lib/cohort/server'
import {redirect} from 'next/navigation'
import { AppShell } from '@/components/shell/app-shell'
import { TooltipProvider } from '@/components/ui/tooltip'

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const u=await currentSession()
  if(!u)redirect('/connexion')
  return (
    <TooltipProvider delayDuration={200}>
      <AppShell profile={u.student_id??'admin'}>{children}</AppShell>
    </TooltipProvider>
  )
}
