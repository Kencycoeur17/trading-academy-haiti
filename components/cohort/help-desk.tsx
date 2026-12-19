'use client'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { Send, MessagesSquare, Clock3, CheckCheck } from 'lucide-react'
import { useLanguage } from '@/components/studio/language'
import { Button } from '@/components/ui/button'
import { topics, type Ticket } from '@/lib/cohort/help'
import { ask, reply } from '@/lib/cohort/help-actions'
import { COURSES } from '@/lib/content'
const field = 'block w-full min-w-0 rounded-xl border bg-background p-3 text-base'
const fmt = new Intl.DateTimeFormat('fr-HT', { timeZone: 'America/Port-au-Prince', dateStyle: 'medium', timeStyle: 'short' })
const messages: Record<string, [string, string]> = {
  sent: ['Mesaj voye.', 'Message envoyé.'],
  error: [
    'Pa gen chanjman. Rafrechi paj la epi verifye lis la.',
    'Aucune modification. Actualise la liste et vérifie les questions.',
  ],
  denied: ['Konekte ankò.', 'Reconnecte-toi.'],
  invalid: [
    'Verifye tèks la ak seleksyon an. Pa mete PIN, imel oswa nimewo prive.',
    'Vérifie le texte et la sélection. Retire tout PIN, e-mail ou numéro privé.',
  ],
  limit: [
    'Tann 30 segonn ant mesaj yo. Pa repete kesyon an. Limit la se 5 kesyon an atant ak 10 pa 24 èdtan.',
    'Patiente 30 secondes entre les envois. Évite les doublons. Limite de 5 questions en attente et 10 par 24 h.',
  ],
}
function Notice({ value }: { value: string }) {
  const { fr } = useLanguage()
  return messages[value] ? (
    <p role="status" className={value === 'sent' ? 'text-primary' : 'text-loss'}>
      {messages[value][fr ? 1 : 0]}
    </p>
  ) : null
}
function Compose({ level }: { level: string }) {
  const { t, fr } = useLanguage()
  const [state, action, pending] = useActionState(async (prev: string, f: FormData) => {
    const result = await ask(prev, f)
    if (result === 'sent') set('')
    return result
  }, '')
  const [draft, set] = useState('')
  return (
    <form action={action} className="space-y-3 rounded-2xl border bg-card p-5">
      <h2 className="text-lg font-semibold">{t('Poze yon kesyon', 'Poser une question')}</h2>
      <p className="text-sm text-muted-foreground">
        {t(
          'Se ou menm ak administrasyon an sèlman ki wè mesaj la. Pa mete PIN, nimewo telefòn, non konplè ni done finansye.',
          'Seuls toi et l’administration pouvez lire cet échange. Aucun PIN, téléphone, nom complet ou renseignement financier.',
        )}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          {t('Sijè', 'Sujet')}
          <select className={field} name="topic">
            {Object.entries(topics).map(([k, v]) => (
              <option key={k} value={k}>
                {v[fr ? 1 : 0]}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0">
          {t('Nivo', 'Niveau')}
          <select className={field} name="level" defaultValue={level}>
            <option value="">{t('Jeneral', 'Général')}</option>
            {COURSES.map((c) => (
              <option value={c.level} key={c.level}>
                {c.level} · {fr ? c.fr : c.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        {t('Kesyon w', 'Ta question')} · {draft.length}/600
        <textarea
          disabled={pending}
          name="body"
          className={field}
          required
          minLength={8}
          maxLength={600}
          rows={3}
          value={draft}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <Button disabled={pending || draft.trim().length < 8}>
        <Send />
        {t('Voye kesyon an', 'Envoyer la question')}
      </Button>
      <Notice value={state} />
    </form>
  )
}
export function HelpDesk({
  admin,
  rows,
  page,
  answered,
  filter,
  level,
}: {
  admin: boolean
  rows: Ticket[]
  page: number
  answered: boolean
  filter: string
  level: string
}) {
  const { t, fr } = useLanguage()
  const [chosen, choose] = useState<string[]>([])
  const [draft, set] = useState('')
  const [state, action, pending] = useActionState(async (prev: string, f: FormData) => {
    const result = await reply(prev, f)
    if (result === 'sent') {
      set('')
      choose([])
    }
    return result
  }, '')
  const path = admin ? '/academy-portal?tab=help&' : '/app/mesaj?'
  const href = (done: boolean, cat: string, p = 0) =>
    path + 'status=' + (done ? 'done' : 'open') + '&topic=' + encodeURIComponent(cat) + '&page=' + p
  const items = rows.slice(0, 20)
  const selected = items.filter((i) => chosen.includes(i.id))
  const canReply = admin && !answered
  const open = t('An atant', 'En attente'),
    closed = t('Repons', 'Réponses')
  return (
    <div className="mx-auto w-full min-w-0 max-w-4xl space-y-5">
      {!admin && (
        <>
          <div className="studio-banner">
            <MessagesSquare />
            <h1 className="mt-2 text-2xl font-bold">{t('Kesyon prive mwen', 'Mes questions privées')}</h1>
            <Link className="text-sm underline" href="/app/espace-eleve">
              {t('Espas elèv', 'Espace élève')}
            </Link>
          </div>
          {!answered && <Compose level={level} />}
        </>
      )}
      <nav className="flex flex-wrap gap-2">
        {[open, closed].map((v, i) => (
          <Link
            key={i}
            href={href(!!i, filter)}
            aria-current={answered === !!i ? 'page' : undefined}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
          >
            {i ? <CheckCheck size={17} /> : <Clock3 size={17} />}
            {v}
          </Link>
        ))}
      </nav>
      <div className="flex flex-wrap gap-2">
        {['', ...Object.keys(topics)].map((k) => (
          <Link
            key={k}
            href={href(answered, k)}
            className={'rounded-full border px-3 py-2 text-xs ' + (filter === k ? 'border-primary text-primary' : '')}
          >
            {k ? topics[k as keyof typeof topics][fr ? 1 : 0] : t('Tout', 'Tous')}
          </Link>
        ))}
      </div>
      {canReply && (
        <p className="text-sm">
          {t(
            'Chwazi youn oswa plizyè kesyon. Chak elèv resevwa repons lan an prive.',
            'Sélectionne une ou plusieurs questions. Chacun reçoit la réponse en privé.',
          )}
        </p>
      )}
      <form action={action} className="space-y-3">
        {canReply && items.length > 1 && (
          <button
            type="button"
            className="text-sm underline"
            onClick={() => choose(selected.length === items.length ? [] : items.map((i) => i.id))}
          >
            {selected.length === items.length
              ? t('Dezaktive tout', 'Tout désélectionner')
              : t('Chwazi tout sou paj sa a', 'Sélectionner cette page')}{' '}
            ({items.length})
          </button>
        )}
        {!items.length && (
          <p className="rounded-xl border border-dashed p-5 text-sm">
            {t('Pa gen mesaj nan lis sa a.', 'Aucun message dans cette liste.')}
          </p>
        )}
        {items.map((r) => (
          <article
            key={r.id}
            className={'space-y-2 rounded-2xl border bg-card p-4 ' + (chosen.includes(r.id) ? 'border-primary' : '')}
          >
            <label className="flex flex-wrap items-center gap-2 font-medium">
              {canReply && (
                <input
                  className="size-5 accent-primary"
                  name="ticket"
                  type="checkbox"
                  value={r.id}
                  checked={chosen.includes(r.id)}
                  onChange={(e) => choose(e.target.checked ? [...chosen, r.id] : chosen.filter((x) => x !== r.id))}
                />
              )}
              {admin && <span>{r.alias} ·</span>}
              {topics[r.topic][fr ? 1 : 0]} {r.level !== null && ' · ' + t('Nivo ', 'Niveau ') + r.level}
              <span className="ml-auto text-xs text-muted-foreground">{fmt.format(new Date(r.created_at))}</span>
            </label>
            <p className="whitespace-pre-wrap wrap-anywhere">{r.question}</p>
            {r.answer && (
              <div className="rounded-xl bg-primary/10 p-4">
                <p className="text-xs font-semibold text-primary">
                  Trading Academy · {fmt.format(new Date(r.answered_at!))}
                </p>
                <p className="mt-2 whitespace-pre-wrap wrap-anywhere">{r.answer}</p>
              </div>
            )}
            {r.level !== null && (
              <Link href={'/app/academy/' + r.level} className="text-sm text-primary underline">
                {t('Louvri leson an', 'Ouvrir la leçon')}
              </Link>
            )}
          </article>
        ))}
        {canReply && !!selected.length && (
          <section className="space-y-3 rounded-2xl border border-primary/50 bg-card p-4">
            <h2 className="font-semibold">
              {t('Reponn', 'Répondre')} · {selected.length}
            </h2>
            <p className="text-sm">{selected.map((r) => r.alias).join(' · ')}</p>
            {selected.length > 1 && (
              <p className="text-sm text-gold">
                {t(
                  'Menm tèks la pou tout moun ou chwazi yo. Pa site lòt elèv ni done pèsonèl.',
                  'Même texte pour chaque destinataire sélectionné. Ne cite aucun élève ni aucune donnée personnelle.',
                )}
              </p>
            )}
            <label className="block">
              {t('Repons ou', 'Ta réponse')} · {draft.length}/600
              <textarea
                disabled={pending}
                className={field}
                rows={4}
                name="body"
                minLength={3}
                maxLength={600}
                required
                value={draft}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <label className="flex gap-2 text-sm">
              <input key={selected.map((r) => r.id).join() + draft} type="checkbox" name="confirm" required />
              {t('Mwen verifye mesaj la ak moun k ap resevwa l yo.', 'J’ai vérifié le texte et les destinataires.')}
            </label>
            <Button disabled={pending || draft.trim().length < 3}>
              <Send />
              {t('Voye repons lan', 'Envoyer la réponse')}
            </Button>
          </section>
        )}
        <Notice value={state} />
      </form>
      <div className="flex justify-between text-sm text-primary">
        {page > 0 && <Link href={href(answered, filter, page - 1)}>← {t('Anvan', 'Précédent')}</Link>}
        {rows.length > 20 && (
          <Link className="ml-auto" href={href(answered, filter, page + 1)}>
            {t('Apre', 'Suivant')} →
          </Link>
        )}
      </div>
    </div>
  )
}
