import { redirect } from 'next/navigation'
import { currentSession } from '@/lib/cohort/server'
import { HelpPanel, type InboxParams } from '@/components/cohort/help-panel'
export const metadata = { title: 'Kesyon prive', robots: { index: false, follow: false, nocache: true } }
export const dynamic = 'force-dynamic'
export default async function Questions({ searchParams }: { searchParams: Promise<InboxParams> }) {
  const user = await currentSession()
  if (user?.role !== 'student' || !user.student_id) redirect('/app/espace-eleve')
  return <HelpPanel admin={false} params={await searchParams} />
}
