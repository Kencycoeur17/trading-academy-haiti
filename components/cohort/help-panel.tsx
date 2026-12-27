import { tickets } from '@/lib/cohort/help-server'
import { topic } from '@/lib/cohort/help'
import { HelpDesk } from './help-desk'
import { Text } from '@/components/studio/language'
export type InboxParams = { topic?: string; page?: string; level?: string; status?: string }
export async function HelpPanel({ admin, params }: { admin: boolean; params: InboxParams }) {
  const page = /^\d{1,5}$/.test(params.page ?? '') ? Number(params.page) : 0
  const level = /^[0-7]$/.test(params.level ?? '') ? String(params.level) : ''
  const filter = topic.safeParse(params.topic).data ?? ''
  const answered = params.status === 'done'
  const rows = await tickets(admin, answered, filter, page).catch(() => null)
  if (!rows)
    return (
      <p role="alert">
        <Text ht="Mesaj yo pa disponib kounye a. Eseye ankò pita." fr="Messagerie indisponible. Réessaie plus tard." />
      </p>
    )
  return (
    <HelpDesk
      key={[page, level, filter, answered].join('-')}
      admin={admin}
      page={page}
      rows={rows}
      level={level}
      filter={filter}
      answered={answered}
    />
  )
}
