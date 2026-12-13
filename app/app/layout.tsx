import { AppShell } from '@/components/shell/app-shell'
import { TooltipProvider } from '@/components/ui/tooltip'

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <AppShell>{children}</AppShell>
    </TooltipProvider>
  )
}
