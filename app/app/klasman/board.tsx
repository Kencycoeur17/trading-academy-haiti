'use client'
import {useLanguage} from '@/components/studio/language'
import {Button} from '@/components/ui/button'
import Link from 'next/link'
import {useFormStatus} from 'react-dom'
type Score={mine:boolean;points:number;name:string;joined:boolean;verified:boolean}
function Submit({label}:{label:string}){
 const {pending}=useFormStatus()
 return <Button disabled={pending}>{pending?'…':label}</Button>
}
export function Board({me,start,finish,entries,consent}:{me:Score;start:string;finish:string;entries:(Score&{rank:number})[];consent:(data:FormData)=>Promise<void>}){
 const {t}=useLanguage()
 return <div className="mx-auto w-full max-w-2xl space-y-5">
 <header className="studio-banner space-y-3"><p className="kicker">{start} → {finish} · Haïti</p>
 <h1 className="text-2xl font-bold">{t('Klasman semèn nan','Classement de la semaine')}</h1>
 <p className="text-3xl font-bold text-emerald-200">{me.points} pts</p>
 <p className="text-sm">{t('10 pwen pa jou ak quiz verifye, 20 pa etap defi, 100 pa nouvo nivo valide. Chak lendi nou rekòmanse. XP ou rete.','10 points par jour de quiz vérifié, 20 par étape du défi, 100 par nouveau niveau validé. Remise à zéro le lundi. Tes XP restent acquis.')}</p></header>
 <section className="space-y-3 rounded-2xl border bg-card p-4 text-sm">
 {me.verified?<form action={consent} className="space-y-3">
 <input name="mode" type="hidden" value={me.joined?'leave':'join'}/>
 <p>{me.joined?t('Ou patisipe','Tu participes'):t('Pwofil prive','Profil privé')} · {me.name}</p>
 {!me.joined&&<label className="flex items-start gap-2"><input name="adult" type="checkbox" required/>{t('Mwen gen 18 an oswa plis. Mwen dakò pou lòt elèv wè pwen mwen ak yon non ki chanje chak semèn.','J’ai 18 ans ou plus. J’accepte que les autres élèves voient mes points sous un pseudonyme renouvelé chaque semaine.')}</label>}
 <Submit label={me.joined?t('Kite klasman an','Quitter le classement'):t('Patisipe','Participer')}/></form>:<Link className="underline" href="/app/espace-eleve">{t('Verifye imel ou pou patisipe · 18 an oswa plis','Vérifie ton e-mail pour participer · 18 ans ou plus')}</Link>}
 </section>
 <section className="rounded-2xl border bg-card p-4"><h2 className="mb-3 font-semibold">Top 10 · {t('Aprantisaj','Apprentissage')}</h2>
 {!entries.length&&<p>{t('Poko gen patisipan ki fè pwen semèn sa a.','Aucun participant avec des points cette semaine.')}</p>}
 {entries.map(e=><div key={e.name} className={'flex flex-wrap items-center gap-3 border-t py-3 text-sm '+(e.mine?'font-bold text-primary':'')}><span>#{e.rank}</span><span>{e.name} {e.mine&&t('· Ou','· Toi')}</span><strong className="ml-auto">{e.points} pts</strong></div>)}</section>
 <Link className="block text-primary" href="/app/30-jou">{t('Kontinye defi a','Poursuivre le défi')} →</Link></div>
}
