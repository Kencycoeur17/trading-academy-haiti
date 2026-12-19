'use client'
import { useLanguage } from '@/components/studio/language'
import { useEffect, useState } from 'react'
import { FALLBACK_CATALOG, type Catalog } from '@/lib/cohort/public-catalog'
import { AcademyList } from './academy-list'
import { Lesson } from './lesson'
import { QuizHub } from '@/components/quiz/quiz-hub'
function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog>(FALLBACK_CATALOG)
  const [status, setStatus] = useState<'loading' | 'live' | 'local'>('loading')
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const t = setTimeout(() => controller.abort(), 3500)
    fetch('/api/lms/catalog', { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error('catalog')
        const data = (await r.json()) as Catalog
        if (!Array.isArray(data.courses) || data.courses.length !== 8 || !Array.isArray(data.bank) || !data.bank.length)
          throw Error('catalog')
        if (active) {
          setCatalog(data)
          setStatus('live')
        }
      })
      .catch(() => {
        if (active) setStatus('local')
      })
      .finally(() => clearTimeout(t))
    return () => {
      active = false
      clearTimeout(t)
      controller.abort()
    }
  }, [])
  return { catalog, status }
}
function Notice({ status }: { status: 'loading' | 'live' | 'local' }) {
  const { fr } = useLanguage()
  return status === 'live' ? null : (
    <p role="status" className="rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
      {fr
        ? status === 'loading'
          ? 'Vérification du catalogue…'
          : 'Version locale. Les résultats de pratique ne constituent pas une validation officielle.'
        : status === 'loading'
          ? 'Kou yo disponib. N ap verifye dènye vèsyon yo…'
          : 'Vèsyon lokal disponib. Dènye mizajou yo pa disponib kounye a. Rezilta pratik yo pa validasyon ofisyèl.'}
    </p>
  )
}
export function PublicAcademy() {
  const { catalog, status } = useCatalog()
  return (
    <>
      <Notice status={status} />
      <AcademyList courses={catalog.courses} />
    </>
  )
}
export function PublicLesson({ level }: { level: number }) {
  const { catalog, status } = useCatalog()
  return (
    <>
      <Notice status={status} />
      <Lesson level={level} course={catalog.courses[level]} />
    </>
  )
}
export function PublicQuiz() {
  const { catalog, status } = useCatalog()
  return (
    <>
      <Notice status={status} />
      <QuizHub bank={catalog.bank} />
    </>
  )
}
