'use client'

import { useState, type ReactNode } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { passed, type Question } from '@/lib/content'
import { cn } from '@/lib/utils'

export type QuizResult = { score: number; total: number; wrong: string[] }

/** Runs a list of questions one by one, revealing the explanation after each answer. */
export function QuizRunner({ questions: suppliedQuestions, onFinish, thresholdPct = 80, nextStep }: { questions: Question[]; onFinish: (r: QuizResult) => void; thresholdPct?: number; nextStep?: ReactNode }) {
  const [snapshot,setSnapshot]=useState<Question[]|null>(null)
  const questions=snapshot??suppliedQuestions
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [wrong, setWrong] = useState<string[]>([])
  const [done, setDone] = useState<QuizResult | null>(null)

  if (questions.length === 0) return <p className="text-sm text-muted-foreground">Pa gen kesyon pou kounye a.</p>

  if (done) {
    const pct = Math.round((done.score / done.total) * 100)
    const ok = passed(done.score, done.total, thresholdPct)
    return (
      <div role="status" className={cn('flex flex-col gap-3 rounded-xl border p-5', ok ? 'border-gain/50 bg-gain/10' : 'border-loss/50 bg-loss/10')}>
        <p className="text-lg font-semibold">
          {done.score}/{done.total} · {pct}%
        </p>
        <p className="leading-relaxed">{ok ? 'Bravo! Ou rive nan sèy validasyon an.' : `Ou bezwen ${thresholdPct}% pou valide. Revize eksplikasyon yo epi eseye ankò.`}</p>
        {ok && nextStep}
        <Button
          variant="outline"
          className="w-fit"
          onClick={() => {
            setSnapshot(null)
            setI(0)
            setPicked(null)
            setWrong([])
            setDone(null)
          }}
        >
          Rekòmanse
        </Button>
      </div>
    )
  }

  const q = questions[i]
  const answered = picked !== null
  const next = () => {
    const w = picked === q.answer ? wrong : [...wrong, q.id]
    if (i + 1 >= questions.length) {
      const r = { score: questions.length - w.length, total: questions.length, wrong: w }
      setDone(r)
      onFinish(r)
    } else {
      setWrong(w)
      setI(i + 1)
      setPicked(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Progress value={(i / questions.length) * 100} className="h-2" aria-label="Pwogrè quiz la" />
        <span className="shrink-0 font-mono text-xs text-muted-foreground">
          {i + 1}/{questions.length}
        </span>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-pretty font-medium leading-relaxed">{q.prompt}</legend>
        {q.options.map((opt, k) => {
          const isAnswer = k === q.answer
          const isPicked = k === picked
          return (
            <button
              key={k}
              type="button"
              disabled={answered}
              onClick={() => {if(!snapshot)setSnapshot(questions);setPicked(k)}}
              aria-pressed={isPicked}
              className={cn(
                'flex min-h-12 items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm leading-relaxed transition-colors',
                !answered && 'border-border hover:border-primary',
                answered && isAnswer && 'border-gain bg-gain/10',
                answered && isPicked && !isAnswer && 'border-loss bg-loss/10',
                answered && !isAnswer && !isPicked && 'border-border opacity-60',
              )}
            >
              {answered && isAnswer && <CheckCircle2 className="size-4 shrink-0 text-gain" aria-label="Bon repons" />}
              {answered && isPicked && !isAnswer && <XCircle className="size-4 shrink-0 text-loss" aria-label="Move repons" />}
              {opt}
            </button>
          )
        })}
      </fieldset>
      {answered && (
        <div className="flex flex-col gap-3" aria-live="polite">
          <p className="rounded-lg bg-muted p-3 text-sm leading-relaxed">{q.explanation}</p>
          <Button onClick={next} className="w-fit">
            {i + 1 >= questions.length ? 'Wè rezilta a' : 'Pwochen kesyon'}
          </Button>
        </div>
      )}
    </div>
  )
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function newId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}
