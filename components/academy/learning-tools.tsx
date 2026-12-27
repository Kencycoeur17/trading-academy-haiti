'use client'
import {useState} from 'react'
import {Input} from '@/components/ui/input'
import {PageHeader} from '@/components/page-header'
import {netResult,exchangeRoundTrip,expectedOutcome} from '@/lib/engine/learning-tools'
const fmt=(n:number)=>new Intl.NumberFormat('fr-HT',{maximumFractionDigits:2}).format(n)
function Fields({labels,values,change}:{labels:string[];values:string[];change:(v:string[])=>void}){
  return <div className="grid gap-3 sm:grid-cols-2">{labels.map((label,i)=><label key={label} className="space-y-1 text-sm"><span>{label}</span><Input type="number" inputMode="decimal" step="any" value={values[i]} onChange={e=>change(values.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>
}
const nums=(v:string[])=>v.map(x=>x.trim()===''?NaN:Number(x))
export function LearningTools(){
  const [a,setA]=useState(['10','100','110','1']),[b,setB]=useState(['20','146','143','0']),[c,setC]=useState(['40','200','100','10'])
  const [qty,buy,sell,fee]=nums(a),[usd,br,sr,fxFee]=nums(b),[win,gain,loss,avgFee]=nums(c)
  const n=netResult(qty,buy,sell,fee),fx=exchangeRoundTrip(usd,br,sr,fxFee),ex=expectedOutcome(win,gain,loss,avgFee)
  return <div className="space-y-5"><PageHeader eyebrow="Trading Tools · Simulation" title="Kalkilatris pratik" description="Tout pri ak lajan isit la se egzanp fiktif. Pa gen lòd, depo oswa siyal."/>
    <section className="space-y-3 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Benefis / pèt nèt</h2><Fields labels={['Kantite inite','Pri acha (G)','Pri vant (G)','Frè chak bò (%)']} values={a} change={setA}/>{n?<div className="rounded-xl bg-muted p-4" aria-live="polite">Depans anvan frè: {fmt(n.cost)} G · Revni anvan frè: {fmt(n.proceeds)} G<br/>Frè total: {fmt(n.fees)} G<br/><strong>Rezilta nèt: {fmt(n.net)} G</strong></div>:<p role="alert">Antre valè valab.</p>}<p className="text-sm text-muted-foreground">Rezilta = vant − acha − frè de bò yo. Spread ak slippage pa enkli; pri egzekisyon yo sipoze deja fikse.</p></section>
    <section className="space-y-3 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Echanj USD/HTG fiktif</h2><Fields labels={['USD','To acha HTG/USD','To vant HTG/USD','Frè fiks chak bò (G)']} values={b} change={setB}/>{fx?<div className="rounded-xl bg-muted p-4" aria-live="polite">Peye: {fmt(fx.spent)} G · Resevwa: {fmt(fx.received)} G<br/><strong>Rezilta ale-retou: {fmt(fx.net)} G</strong></div>:<p role="alert">Antre valè valab; frè pa dwe depase revni vant.</p>}<p className="text-sm text-muted-foreground">Sa montre efè spread ak frè; se pa to aktyèl.</p></section>
    <section className="space-y-3 rounded-2xl border bg-card p-5"><h2 className="text-xl font-semibold">Esperans estatistik</h2><Fields labels={['Pwobabilite genyen (%)','Benefis mwayèn (G)','Pèt mwayèn (G)','Frè mwayèn pa tranzaksyon (G)']} values={c} change={setC}/>{ex?<div className="rounded-xl bg-muted p-4" aria-live="polite">Esperans teyorik pa egzèsis: <strong>{fmt(ex.net)} G</strong><br/>Sèy ekilib: {fmt(ex.breakEven)}%{ex.breakEven>100?' (enposib ak ipotèz sa yo)':''}</div>:<p role="alert">Antre valè valab.</p>}<p className="text-sm text-muted-foreground">p × benefis − (1−p) × pèt − frè. Ipotèz fiks; pa yon prediksyon ni garanti pwofi.</p></section>
  </div>
}
