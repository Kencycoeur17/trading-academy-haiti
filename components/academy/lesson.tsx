'use client'
import {useLanguage} from '@/components/studio/language'
import {guides} from '@/lib/content/french'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Bookmark, ChevronLeft, ChevronRight, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/page-header'
import { QuizRunner, newId } from '@/components/quiz/quiz-runner'
import { COURSES, passed, type Course } from '@/lib/content'
import { logActivity, update, useAppState } from '@/lib/store/store'

export function Lesson({ level, course }: { level: number; course?:Course }) {
  const original = course??COURSES[level]
  const {fr,t:tr}=useLanguage()
  const [goal,first,second,demo,exercise,correction]=guides[level]
  const c=fr?{...original,title:original.fr,goal,theory:[first,second],demo,exercise,correction}:original
  const s = useAppState()
  const [showCorrection, setShowCorrection] = useState(false)
  const [note, setNote] = useState('')
  const started = useRef(Date.now())
  const done = s.progress.done.includes(level)
  const bookmarked = s.progress.bookmarks.includes(level)
  const notes = s.notes.filter((n) => n.level === level)

  useEffect(() => {
    update((d) => {
      d.progress.lastLesson = level
    })
    started.current = Date.now()
    return () => {
      const minutes = Math.min(60, Math.round((Date.now() - started.current) / 60000))
      if (minutes > 0)
        update((d) => {
          d.progress.studyMinutes += minutes
          logActivity(d, { kind: 'lesson', label: `Leson nivo ${level}: ${c.title}`, minutes })
        })
    }
  }, [level, c.title])

  const summary = fr?[c.title,c.goal,...c.theory].join("\n\n"):`Trading Academy Haïti — Nivo ${c.level}: ${c.title}\n\nObjektif: ${c.goal}\n\n${c.theory.map((t) => `• ${t}`).join('\n')}\n\nAprann san riske kòb ou.`
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: c.title, text: summary })
      } catch {}
      return
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <article className="flex flex-col gap-6">
      <Link href="/app/academy" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> {tr("Tout nivo yo","Tous les niveaux")}
      </Link>
      <PageHeader
        eyebrow={`${tr('Nivo','Niveau')} ${c.level} · ~${10 + c.theory.length * 3} min`}
        title={c.title}
        description={c.goal}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              aria-pressed={bookmarked}
              onClick={() =>
                update((d) => {
                  d.progress.bookmarks = bookmarked ? d.progress.bookmarks.filter((b) => b !== level) : [...d.progress.bookmarks, level]
                })
              }
            >
              <Bookmark className={fr?(bookmarked?'Enregistré':'Enregistrer'):bookmarked ? 'size-4 fill-gold text-gold' : 'size-4'} /> {fr?(bookmarked?'Enregistré':'Enregistrer'):bookmarked ? 'Make' : 'Make leson an'}
            </Button>
            <Button variant="outline" size="sm" onClick={share}>
              <Share2 className="size-4" /> {tr("Pataje rezime a","Partager la fiche")}
            </Button>
          </>
        }
      />

      {!fr && level === 0 && (
        <section className="rounded-xl border border-primary/30 bg-primary/5 p-4" aria-labelledby="first-steps">
          <h2 id="first-steps" className="font-semibold">Premye pa w nan akademi an</h2>
          <ol className="mt-2 list-decimal space-y-1 ps-5 text-sm leading-relaxed">
            <li>Li leson an sou bidjè ak epay.</li>
            <li>Fè egzèsis la, epi gade koreksyon an.</li>
            <li>Reponn {c.questions.length} kesyon pou valide nivo a.</li>
          </ol>
        </section>
      )}

      <dl className="grid gap-3 rounded-xl border border-border bg-card p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">Français</dt>
          <dd className="font-medium">{c.fr}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">English</dt>
          <dd className="font-medium">{c.en}</dd>
        </div>
      </dl>

      <section className="flex flex-col gap-3" aria-labelledby="theory">
        <h2 id="theory" className="text-lg font-medium">
          {tr("Eksplikasyon","Explications")}
        </h2>
        <ul className="flex flex-col gap-3">
          {c.theory.map((t, i) => (
            <li key={i} className="flex gap-3 rounded-xl border border-border bg-card p-4 leading-relaxed">
              <span className="font-mono text-sm text-primary">{i + 1}.</span>
              <span className="text-pretty">{t}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2 rounded-xl border border-primary/40 bg-primary/10 p-4" aria-labelledby="demo">
        <h2 id="demo" className="font-medium">
          {tr("Egzanp pratik","Exemple")}
        </h2>
        <p className="text-pretty leading-relaxed">{c.demo}</p>
      </section>

      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4" aria-labelledby="ex">
        <h2 id="ex" className="font-medium">
          {tr("Egzèsis (ka fèt sou papye, san entènèt)","Exercice sur papier")}
        </h2>
        <p className="text-pretty leading-relaxed">{c.exercise}</p>
        <Button variant="outline" className="w-fit" onClick={() => setShowCorrection((v) => !v)} aria-expanded={showCorrection}>
          {fr?(showCorrection?'Masquer la correction':'Voir la correction'):showCorrection ? 'Kache koreksyon an' : 'Wè koreksyon an'}
        </Button>
        {showCorrection && <p className="rounded-lg bg-muted p-3 text-sm leading-relaxed">{c.correction}</p>}
      </section>

      <Link href={'/app/defi?level='+level} className="studio-banner font-semibold">{tr('Pratike ak 6 defi nan nivo sa a','Faire les 6 défis de ce niveau en français')} →</Link>
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4" aria-labelledby="quiz">
        <div className="flex items-center justify-between">
          <h2 id="quiz" className="font-medium">
            {tr("Quiz pratik (sou aparèy sa a)","Quiz local en créole")}
          </h2>
          {done && <span className="text-sm text-gain">Nivo valide</span>}
        </div>
        <p className="text-sm text-muted-foreground">{tr("Pou sove yon nivo ofisyèl sou kont ou, ","Pour valider ce niveau sur ton compte, ")}<Link className="underline" href={`/app/espace-eleve/${level}`}>{tr("pran quiz verifye a sou sèvè","passe le quiz vérifié en créole")}</Link>.</p>
        <QuizRunner
          questions={c.questions}
          thresholdPct={s.settings.passThresholdPct}
          nextStep={level < COURSES.length - 1 && (
            <Button asChild className="w-fit max-w-full whitespace-normal">
              <Link href={`/app/academy/${level + 1}`}>
                {tr('Kontinye ak Nivo','Continuer au niveau')} {level + 1} <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
          onFinish={(r) => {
            const ok = passed(r.score, r.total, s.settings.passThresholdPct)
            update((d) => {
              d.progress.attempts.push({ id: newId(), kind: 'level', level, score: r.score, total: r.total, wrong: r.wrong, date: new Date().toISOString() })
              if (ok && !d.progress.done.includes(level)) d.progress.done.push(level)
              logActivity(d, { kind: 'quiz', label: `Quiz nivo ${level}: ${r.score}/${r.total}` })
            })
            if (ok) toast.success(`Nivo ${level} valide!`)
          }}
        />
      </section>

      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4" aria-labelledby="notes">
        <h2 id="notes" className="font-medium">
          {tr("Nòt pèsonèl","Notes personnelles")}
        </h2>
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const text = note.trim().slice(0, 1000)
            if (!text) return
            update((d) => {
              d.notes.push({ id: newId(), level, text })
            })
            setNote('')
          }}
        >
          <label htmlFor="note" className="sr-only">
            Nouvo nòt
          </label>
          <Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder={tr("Ekri sa ou konprann ak pwòp mo pa w...","Reformule avec tes propres mots…")} />
          <Button type="submit" variant="outline" className="w-fit" disabled={!note.trim()}>
            {tr("Sove nòt la","Enregistrer")}
          </Button>
        </form>
        {notes.length > 0 && (
          <ul className="flex flex-col gap-2">
            {notes.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 rounded-lg bg-muted p-3 text-sm leading-relaxed">
                <span className="whitespace-pre-wrap">{n.text}</span>
                <button
                  type="button"
                  className="shrink-0 text-xs text-muted-foreground hover:text-loss"
                  onClick={() =>
                    update((d) => {
                      d.notes = d.notes.filter((x) => x.id !== n.id)
                    })
                  }
                >
                  {tr("Efase","Supprimer")}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <nav className="flex justify-between gap-3" aria-label="Navigasyon leson">
        {level > 0 ? (
          <Button asChild variant="ghost">
            <Link href={`/app/academy/${level - 1}`}>
              <ChevronLeft className="size-4" /> Nivo {level - 1}
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {level < COURSES.length - 1 && (
          <Button asChild variant="ghost">
            <Link href={`/app/academy/${level + 1}`}>
              Nivo {level + 1} <ChevronRight className="size-4" />
            </Link>
          </Button>
        )}
      </nav>
    </article>
  )
}
