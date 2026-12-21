'use client'
import {Flame,Trophy,Star,CheckCircle2,LockKeyhole} from 'lucide-react'
import Link from 'next/link'
import {useLanguage} from '@/components/studio/language'
import {challengeXp} from '@/lib/cohort/challenge'
import {longestRun,streak} from '@/lib/cohort/member-score'
export function Missions({bonus,completed,days,today,levels,perfect,attempted}:{bonus:number;completed:number;days:string[];today:string;levels:number[];perfect:number;attempted:number}){
const {t}=useLanguage()
const chain=streak(days,today),record=longestRun(days)
const points=bonus+challengeXp(completed)+levels.length*100+days.length*10+perfect*25+attempted*15
const next=Array.from({length:8},(_,i)=>i).find(i=>!levels.includes(i))??0
const ranks=[t('Debitan','Débutant'),t('Obsèvatè','Observateur'),t('Analis','Analyste'),t('Mentò an fòmasyon','Mentor en formation'),t('Ekspè nan simulation','Expert en simulation')]
const missions=[
 [t('Premye quiz','Premier quiz'),attempted,1],
 [t('3 jou youn apre lòt','3 jours de suite'),record,3],
 [t('Premye 100 %','Premier sans-faute'),perfect,1],
 [t('8 nivo valide','8 niveaux validés'),levels.length,8],
 [t('7 jou youn apre lòt','7 jours de suite'),record,7],
 [t('30 jou youn apre lòt','30 jours de suite'),record,30],
 [t('4 nòt pafè','4 niveaux sans faute'),perfect,4],
 [t('Defi 30 jou','Défi de 30 jours'),completed,30],
] as const
return <section className="studio-banner space-y-5">
<div className="flex flex-wrap items-center justify-between gap-3"><div><p className="kicker text-emerald-200">{t('Nivo metriz','Maîtrise')} · {levels.length}/8</p><h2 className="mt-1 text-2xl font-bold">{ranks[Math.floor(levels.length/2)]}</h2></div><div className="flex gap-3 font-mono"><span className="flex items-center gap-1"><Star className="text-amber-300"/>{points} XP</span><span className="flex items-center gap-1"><Flame className="text-orange-300"/>{chain} {t('jou','j')}</span></div></div>
<div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{t('Badj mwen','Mes badges')} · {missions.filter(([,n,target])=>n>=target).length}/{missions.length}</h3><Link className="underline" href="/app/klasman">{t('Klasman semèn nan','Classement de la semaine')} →</Link></div>
<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{missions.map(([label,n,target])=><div key={label} className="rounded-xl border border-white/20 bg-white/5 p-3 text-sm">{n>=target?<Trophy className="mb-2 text-amber-300"/>:<LockKeyhole className="mb-2 size-5"/>}{label}<div className="my-2 h-1 rounded bg-white/20"><div className="h-full rounded bg-emerald-300" style={{width:Math.min(100,n*100/target)+'%'}}/></div>{Math.min(n,target)}/{target}</div>)}</div>
{days.includes(today)?<p className="flex items-center gap-2 text-emerald-200"><CheckCircle2/>{t('Misyon jodi a fini · +10 XP','Mission du jour terminée · +10 XP')}</p>:<Link className="block rounded-xl bg-emerald-300 p-3 font-semibold text-slate-950" href={'/app/espace-eleve/'+next}>{t('Misyon jodi a · Fè yon quiz verifye','Mission du jour · Passer un quiz vérifié')} +10 XP →</Link>}
<Link className="block rounded-xl border border-white/30 p-4 font-semibold" href="/app/30-jou">{completed===30?'🏆 ':''}{t('Defi 30 jou','Défi 30 jours')} · {completed}/30 · {challengeXp(completed)} XP →</Link>
<details className="text-sm"><summary>XP · {bonus} XP {t("envitasyon","parrainage")} · {t('Règ yo','Barème')}</summary>{t('Chak nivo eseye +15, valide +100, nòt pafè +25. Yon sèl fwa pa nivo. Chak jou ak quiz verifye +10 dapre lè Ayiti.','Par niveau, premier essai +15, validation +100, sans-faute +25. Chaque jour avec un quiz vérifié +10, heure d’Haïti.')}</details>
</section>
}
