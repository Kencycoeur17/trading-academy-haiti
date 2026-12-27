'use client'
import {useState} from 'react'
import Link from 'next/link'
import {useLanguage} from '@/components/studio/language'
import {Button} from '@/components/ui/button'
import {money,signed} from '@/lib/format'
import {update,logActivity} from '@/lib/store/store'
import {marketBuy,setProtection,markPrice,lastTick,type LabState,type Costs} from '@/lib/engine/lab'
import {plan} from '@/lib/engine/plan'
import {SCENARIOS} from '@/lib/engine/scenarios'
import {dailyPractice} from '@/lib/daily'

export function Coach({lab,costs,pause}:{lab:LabState;costs:Costs;pause:()=>void}){
 const {t}=useLanguage()
 const price=markPrice(lab)
 const [values,set]=useState(['1000',String(+(price*.97).toFixed(4)),String(+(price*1.06).toFixed(4)),'50'])
 const [reason,write]=useState('')
 const [amount,stop,target,budget]=values.map(Number)
 const result=plan(lab,costs,amount,stop,target,budget)
 const free=!lab.units&&!lab.orders.some(o=>o.status==='pending')&&lab.tick<lastTick(lab)
 const ready=free&&result?.within&&result.viable&&reason.trim().length>=10
 const [saved,save]=useState('')
 const last=lab.ledger.at(-1)
 function enter(){
  if(!ready||!result)return
  const buy=marketBuy(lab,amount,costs)
  if(!buy.ok)return
  const protectedOrder=setProtection(buy.lab,stop,target)
  if(!protectedOrder.ok)return
  const trade=protectedOrder.lab.ledger.at(-1)!
  pause()
  update(d=>{
   d.lab=protectedOrder.lab
   d.journal.unshift({id:trade.id,date:dailyPractice(new Date()).local,asset:SCENARIOS[lab.scenario].label,timeframe:'1H',context:'Trading Lab Pro',side:'buy',entry:trade.price,exit:null,risk:result.risk,result:null,emotions:[],discipline:'Wi',reasoning:reason.trim(),mistakes:'',lessons:'SL '+stop+' · TP '+target+' · '+money(budget)})
   logActivity(d,{kind:'journal',label:'Trading Lab Pro · Plan'})
  })
  write('')
  save(trade.id)
 }
 return <details onToggle={e=>{if(e.currentTarget.open)pause()}} className="studio-banner space-y-4">
 <summary className="cursor-pointer font-semibold">{t('Atelye gide · Planifye risk ou','Atelier guidé · Prévoir le risque')} →</summary>
 <p className="text-sm">{t('Chif sa yo se yon egzanp fiktif. Mete limit ou an goud. Yon so nan pri ka fè pèt la pi gwo.','Exemple fictif. Fixe ton budget de perte en gourdes. Un saut de prix peut entraîner une perte supérieure.')}</p>
 <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[t('Montan','Montant'),'Stop Loss','Take Profit',t('Pèt akseptab','Budget de perte')].map((label,i)=><label className="min-w-0 text-sm" key={i}>{label}<input type="number" step="any" inputMode="decimal" className="mt-1 w-full rounded-xl bg-background p-3 text-base text-foreground" value={values[i]} onChange={e=>set(values.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>
 <p>{t('Pri','Prix')} · {money(price)}</p>
 {result?<><div className="grid gap-2 sm:grid-cols-2"><p>{t('Pèt estime','Perte estimée')} · {money(result.risk)}</p><p>{t('Rezilta nèt nan objektif la','Résultat net à la cible')} · {signed(result.reward)}</p></div>
 <p className="text-sm">{t('Frè, spread ak glisman ladan l.','Frais, spread et glissement inclus.')} {!result.within?t('Ou depase limit ou. Diminye montan an.','Budget dépassé. Réduis le montant.'):!result.viable?t('Objektif la pa kouvri depans yo.','La cible ne couvre pas les coûts.'):t('Plan an respekte limit ou.','Plan dans ton budget.')}</p></>:<p>{t('Verifye montan, balans ak limit yo.','Vérifie les montants et le solde.')} SL &lt; {money(price)} &lt; TP</p>}
 <label className="block text-sm">{t('Eksplike plan ou an omwen 10 karaktè','Explique ton plan en 10 caractères minimum')}<textarea className="mt-1 w-full rounded-xl bg-background p-3 text-foreground" maxLength={400} value={reason} onChange={e=>write(e.target.value)}/></label>
 <Button onClick={enter} disabled={!ready}>{t('Simile epi ekri nan jounal','Simuler et consigner')}</Button>
 {!free&&<p>{t('Pou yon nouvo plan, fini pozisyon an, retire lòd annatant yo oswa rekòmanse senaryo a.','Pour un nouveau plan, termine la position, annule les ordres en attente ou relance le scénario.')}</p>}
 {saved&&last?.id===saved&&<p role="status">{t('Plan an nan jounal ou. Avanse yon chandèl alafwa pou w obsève rezilta a.','Plan enregistré. Avance bougie par bougie pour observer le résultat.')}</p>}
 <Link className="block underline" href="/app/journal">{t('Revize desizyon mwen','Revoir mes décisions')} →</Link></details>
}
