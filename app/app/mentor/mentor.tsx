'use client'
import {useState} from 'react'
import Link from 'next/link'
import {BookOpen,Search,Bot} from 'lucide-react'
import {focusLevel,searchMentor,type Summary,type Source} from '@/lib/mentor'
import {COURSES} from '@/lib/content'
import {scenarios,vocabulary} from '@/lib/content/studio'
import {guides} from '@/lib/content/french'
import {Button} from '@/components/ui/button'
import {useLanguage} from '@/components/studio/language'

export function Mentor({done,rows,extra}:{done:number[];rows:Summary[];extra:Source[]|null}){
 const {t,fr}=useLanguage()
 const suggested=focusLevel(rows,done)
 const [level,choose]=useState(suggested)
 const [input,type]=useState(''),[query,ask]=useState('')
 const results=query?searchMentor(query,fr,extra??[]):[]
 const summary=rows.find(r=>r.level===suggested)
 const c=COURSES[level],g=guides[level]
 function lookup(s:string){type(s);ask(s.trim())}
 return <div className="mx-auto w-full max-w-3xl space-y-5 break-words">
 <header className="studio-banner space-y-3">
 <h1 className="flex items-center gap-3 text-2xl font-bold"><Bot/>Trading Mentor</h1>
 <p>{t('Poze yon kesyon. M ap chèche nan diksyonè a ak kou akademi an.','Pose une question. Je cherche dans le dictionnaire et les cours de l’académie.')}</p>
 <form className="flex gap-2 rounded-xl bg-background p-2 text-foreground" onSubmit={e=>{e.preventDefault();lookup(input)}}>
 <input aria-label={t('Kesyon','Question')} value={input} onChange={e=>type(e.target.value)} required maxLength={180} className="min-w-0 flex-1 bg-transparent px-2 text-base" placeholder={t('Kisa Stop Loss ye?','Que signifie Stop Loss ?')}/>
 <Button aria-label={t('Chèche','Rechercher')} disabled={!input.trim()}><Search/></Button></form>
 <div className="flex flex-wrap gap-2">{['Stop Loss','Spread','FOMO','Budget','RSI'].map(s=><button key={s} onClick={()=>lookup(s)} className="rounded-full border border-white/40 px-3 py-2 text-sm">{s}</button>)}</div>
 <p className="text-xs">{t('Similasyon sèlman. Pa ekri PIN ou ni done prive.','Simulation uniquement. Ne saisis ni PIN ni données privées.')}</p></header>
 {!extra&&<p>{t('Kou siplemantè yo pa disponib kounye a.','Cours supplémentaires indisponibles actuellement.')}</p>}
 <div aria-live="polite" className="space-y-3">
 {query&&<div className="flex items-center justify-between gap-2"><strong className="min-w-0">{query}</strong><button onClick={()=>lookup('')} className="underline">{t('Efase','Effacer')}</button></div>}
 {results.map((r,i)=><details key={query+i} open={i===0} className="space-y-3 rounded-2xl border bg-card p-4"><summary className="cursor-pointer font-semibold">{r.title}</summary><p className="whitespace-pre-line">{r.body}</p>
 {r.href==='/app/dictionary'&&r.title.includes('Stop Loss')&&<p className="rounded-xl bg-muted p-3">{t('Egzanp fiktif. Ou pran 10 inite a 100 G. Si pri a sote anba limit 95 G epi vant lan fèt a 93 G, ou pèdi 70 G anvan frè, olye 50 G.','Exemple fictif. Pour 10 unités à 100 G, un seuil de 95 G et une exécution à 93 G, la perte atteint 70 G avant frais au lieu de 50 G.')}</p>}
 <Link className="text-primary underline" href={r.href}>{t('Louvri sous la','Ouvrir la source')}</Link>
 {r.level!==undefined&&<a href="#practice" onClick={()=>choose(r.level!)} className="ml-4 underline">Quiz</a>}</details>)}
 {query&&!results.length&&<p>{t('Mwen pa jwenn repons lan. Eseye yon mo kle oswa mande pwofesè a.','Aucune réponse trouvée. Essaie un mot-clé ou contacte le formateur.')}</p>}
 {query&&<Link className="block underline" href={'/app/mesaj?level='+level}>{t('Mande pwofesè a an prive','Question privée au formateur')} →</Link>}
 </div>
 <section className="space-y-4 rounded-2xl border bg-card p-5">
 <h2 className="flex items-center gap-2 text-xl font-bold"><BookOpen/>{t('Revizyon pou ou','Ta révision')}</h2>
 <p>{t('Nivo valide','Niveaux validés')} · {done.length}/8</p>
 <button className="w-full rounded-xl bg-primary/10 p-3 text-left text-primary" onClick={()=>choose(suggested)}>{t('Mwen konseye w revize nivo','Je te propose le niveau')} {suggested} · {summary?t('Dènye nòt','Dernière note')+' '+summary.last_percent+' %':t('Pwochen etap','Prochaine étape')}</button>
 <select aria-label="Niveau" className="w-full rounded-xl border bg-background p-3" value={level} onChange={e=>choose(Number(e.target.value))}>{COURSES.map(c=><option key={c.level} value={c.level}>{c.level} · {fr?c.fr:c.title}</option>)}</select>
 <h3 className="font-semibold">{fr?g[0]:c.goal}</h3><p>{fr?g[3]:c.demo}</p>
 <Link href={'/app/academy/'+level} className="block underline">{t('Li leson an','Relire la leçon')}</Link>
 <Practice key={level} level={level} offset={rows.find(r=>r.level===level)?.attempts??0}/>
 </section></div>
}
function Practice({level,offset}:{level:number;offset:number}){
 const {fr,t}=useLanguage()
 const [answers,set]=useState<number[]>([]),[round,next]=useState(0)
 const start=level*3
 const bank=scenarios(fr)
 const qs=[bank[start+(offset+round)%3],vocabulary(fr)[start+(offset+round+1)%3],bank[start+(offset+round+2)%3]]
 const end=answers.length===3
 return <div id="practice" className="scroll-mt-20 space-y-3 border-t pt-4">
 <h3 className="font-semibold">{t('Mini-quiz pratik · san XP','Mini-quiz d’entraînement · sans XP')}</h3>
 {qs.slice(0,answers.length+1).map((q,i)=><div key={q.id} className="space-y-2"><p>{i+1}. {q.prompt}</p>
 {answers[i]===undefined?q.options.map((o,j)=><button key={j} className="block w-full rounded-xl border p-3 text-left hover:border-primary" onClick={()=>set([...answers,j])}>{o}</button>):<div role="status" className="rounded-xl bg-muted p-3">{answers[i]!==q.answer&&<p>{t('Repons ou','Ta réponse')} · {q.options[answers[i]]}</p>}<strong>{answers[i]===q.answer?t('Bon repons','Correct'):t('Pou korije','À revoir')} · {q.options[q.answer]}</strong><p>{q.explanation}</p></div>}</div>)}
 {end&&<div className="space-y-3"><p className="text-xl font-bold">{answers.filter((a,i)=>a===qs[i].answer).length}/3</p><Button onClick={()=>{set([]);next(round+1)}}>{t('Pratike ankò','Recommencer')}</Button><Link className="block underline" href={'/app/espace-eleve/'+level}>{t('Pran quiz verifye a','Passer le quiz vérifié')} →</Link></div>}
 </div>
}
