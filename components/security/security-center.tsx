'use client'

import { useState } from 'react'
import { ShieldCheck, ShieldX } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Checkbox } from '@/components/ui/checkbox'
import { Disclaimer, PageHeader } from '@/components/page-header'
import { logActivity, update } from '@/lib/store/store'
import { cn } from '@/lib/utils'

const SCAMS = [
  { t: 'Phishing', d: 'Fo mesaj, imèl oswa sit ki imite yon sèvis reyèl pou vòlè modpas oswa kòd ou.', s: 'Lyen ki prèske menm jan ak sit ofisyèl la, ijans, demann kòd OTP.' },
  { t: 'Sistèm Ponzi', d: 'Yo peye ansyen manm yo ak lajan nouvo manm yo. Li tonbe lè pa gen nouvo moun.', s: 'Rannman fiks e wo chak semèn, bonis pou chak moun ou fè antre.' },
  { t: 'Pump and Dump', d: 'Yon gwoup fè pri yon ti jeton monte ak pwomosyon, epi yo vann sou do moun ki rive an reta.', s: 'Gwoup Telegram ki di «achte kounye a anvan li pati», jeton moun pa konnen.' },
  { t: 'Fo mentò', d: 'Moun ki montre «gen» sou rezo sosyal pou vann fòmasyon, siyal oswa jere kont ou.', s: 'Foto machin ak lajan, pa gen istorik verifye, mande aksè kont ou.' },
  { t: 'Fo exchange ak fo aplikasyon', d: 'Platfòm ki montre gen sou ekran men ki pa janm kite ou retire lajan.', s: 'Yo mande plis frè oswa «taks» pou debloke retrè ou.' },
  { t: 'Robo mirak', d: 'Lojisyèl ki pwomèt gen otomatik garanti.', s: '«100% garanti», «pa gen risk», revni pa jou fiks.' },
  { t: 'Arnak WhatsApp ak Telegram', d: 'Moun ou pa konnen ajoute w nan gwoup «envestisman».', s: 'Temwayaj ki twò bon, presyon pou aji vit, peman pa MonCash bay yon moun.' },
]

const SCENARIOS = [
  { msg: 'Bonjou! Mwen se ajan Binance. Kont ou bloke. Voye kòd 6 chif ou resevwa pa SMS la pou nou debloke l.', scam: true, why: 'Okenn sèvis serye pa janm mande kòd OTP ou. Se phishing.' },
  { msg: 'Mete 5 000 G jodi a, w ap resevwa 15 000 G nan 7 jou. Garanti 100%. Envite 3 zanmi pou bonis.', scam: true, why: 'Rannman garanti ak bonis pou rekrite: siy Ponzi.' },
  { msg: 'Aplikasyon bank ou voye yon notifikasyon nan aplikasyon ofisyèl la pou konfime yon koneksyon ou fèk fè.', scam: false, why: 'Si se ou ki te konekte, epi notifikasyon an nan aplikasyon ofisyèl la, sa nòmal. Pa klike lyen nan SMS.' },
  { msg: 'Yon «mentò» Instagram ofri jere kont trading ou si ou ba li modpas ou. Li pran sèlman 20% pwofi.', scam: true, why: 'Pa janm bay modpas ou. Okenn mentò serye pa mande aksè kont ou.' },
  { msg: 'Yon zanmi voye yon lyen bit-ly pou «telechaje Binance Pro APK» paske li pa sou Play Store.', scam: true, why: 'Telechaje aplikasyon sèlman nan Play Store oswa App Store ofisyèl. APK ki pa ofisyèl ka vòlè done ou.' },
  { msg: 'Ou li sou sit ofisyèl Binance Academy yon atik sou kisa yon blockchain ye.', scam: false, why: 'Aprann sou yon sit edikatif ofisyèl pa yon risk, depi ou pa bay okenn enfòmasyon prive.' },
]

const CHECKLIST = [
  'Sèvis la gen yon lisans nan yon otorite finansye mwen ka verifye',
  'Li aksepte rezidan Ayiti nan kondisyon itilizasyon li',
  'Pa gen pwomès rannman garanti',
  'Mwen telechaje aplikasyon an nan magazen ofisyèl la',
  'Mwen aktive 2FA ak yon aplikasyon otantifikasyon (pa SMS sèlman)',
  'Modpas mwen inik e mwen pa itilize l lòt kote',
  'Mwen konprann tout frè yo (depo, retrè, trading)',
  'Mwen pa janm pataje fraz rekiperasyon (seed phrase) mwen',
  'Lajan mwen mete a se lajan mwen ka pèdi san sa pa chanje lavi m',
]

export function SecurityCenter() {
  const [answers, setAnswers] = useState<(boolean | null)[]>(SCENARIOS.map(() => null))
  const [checks, setChecks] = useState<boolean[]>(CHECKLIST.map(() => false))
  const done = answers.filter((a) => a !== null).length
  const correct = answers.filter((a, i) => a === SCENARIOS[i].scam).length

  const answer = (i: number, v: boolean) => {
    if (answers[i] !== null) return
    const next = answers.map((a, k) => (k === i ? v : a))
    setAnswers(next)
    if (next.every((a) => a !== null)) {
      const score = next.filter((a, k) => a === SCENARIOS[k].scam).length
      update((d) => logActivity(d, { kind: 'tool', label: `Tès anti-arnak: ${score}/${SCENARIOS.length}` }))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Security Center" title="Sant sekirite" description="Aprann rekonèt arnak yo anvan yo rive sou ou." />
      <Disclaimer>Aplikasyon sa a pa janm mande w modpas, kòd OTP, fraz rekiperasyon oswa enfòmasyon kont bank. Pa antre yo isit la.</Disclaimer>

      <section className="flex flex-col gap-3" aria-labelledby="types">
        <h2 id="types" className="font-medium">
          Tip arnak yo
        </h2>
        <Accordion type="single" collapsible className="rounded-xl border border-border bg-card px-4">
          {SCAMS.map((s) => (
            <AccordionItem key={s.t} value={s.t}>
              <AccordionTrigger>{s.t}</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-2 leading-relaxed">
                <p>{s.d}</p>
                <p className="text-loss">Siy: {s.s}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="scen">
        <div className="flex items-center justify-between">
          <h2 id="scen" className="font-medium">
            Senaryo: arnak oswa pa?
          </h2>
          <span className="font-mono text-sm text-muted-foreground" aria-live="polite">
            {correct}/{done}
          </span>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {SCENARIOS.map((s, i) => {
            const a = answers[i]
            const right = a === s.scam
            return (
              <li key={i} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
                <p className="rounded-lg bg-muted p-3 text-sm leading-relaxed">{s.msg}</p>
                <div className="flex gap-2">
                  <button type="button" disabled={a !== null} onClick={() => answer(i, true)} className={cn('flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border text-sm', a === true ? (right ? 'border-gain bg-gain/10' : 'border-loss bg-loss/10') : 'border-border')}>
                    <ShieldX className="size-4" /> Arnak
                  </button>
                  <button type="button" disabled={a !== null} onClick={() => answer(i, false)} className={cn('flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border text-sm', a === false ? (right ? 'border-gain bg-gain/10' : 'border-loss bg-loss/10') : 'border-border')}>
                    <ShieldCheck className="size-4" /> Pa arnak
                  </button>
                </div>
                {a !== null && <p className={cn('text-sm leading-relaxed', right ? 'text-gain' : 'text-loss')}>{(right ? 'Kòrèk. ' : 'Pa kòrèk. ') + s.why}</p>}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5" aria-labelledby="check">
        <h2 id="check" className="font-medium">
          Lis verifikasyon anvan ou itilize yon sèvis finansye
        </h2>
        <ul className="flex flex-col gap-3">
          {CHECKLIST.map((c, i) => (
            <li key={c} className="flex items-start gap-3">
              <Checkbox id={`c${i}`} checked={checks[i]} onCheckedChange={(v: boolean | "indeterminate") => setChecks((p) => p.map((x, k) => (k === i ? v === true : x)))} className="mt-0.5" />
              <label htmlFor={`c${i}`} className="text-sm leading-relaxed">
                {c}
              </label>
            </li>
          ))}
        </ul>
        <p className={cn('text-sm font-medium', checks.every(Boolean) ? 'text-gain' : 'text-gold')} aria-live="polite">
          {checks.every(Boolean) ? 'Tout pwen yo verifye. Rete vijilan kanmenm.' : `${checks.filter((x) => !x).length} pwen poko verifye: pa kontinye toutotan yo pa klè.`}
        </p>
      </section>
    </div>
  )
}
