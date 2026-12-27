import {GLOSSARY} from './content'
import {definitions} from './content/definitions'
import {guides} from './content/french'
import {COURSES} from './content'
export type Summary={level:number;last_percent:number;attempts:number}
export function focusLevel(rows:Summary[],done:number[]){
 const weak=rows.filter(r=>r.last_percent<80).sort((a,b)=>a.last_percent-b.last_percent)[0]
 return weak?.level??COURSES.find(c=>!done.includes(c.level))?.level??[...rows].sort((a,b)=>a.last_percent-b.last_percent)[0]?.level??0
}
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
export type Source={title:string;body:string;href:string;level?:number}
export function searchMentor(query:string,fr:boolean,extra:Source[]){
 const q=normalize(query).replace(/\b(stoploss|sl)\b/g,'stop loss').replace(/\b(takeprofit|tp)\b/g,'take profit')
 const words=q.split(' ').filter(w=>w.length>2&&!['kisa','kijan','yon','pou','mwen','eksplike','sou','est','que','les','une','des','comment','quoi','explique','dans','poukisa','definisyon','definition'].includes(w))
 if(!words.length)return []
 const terms=GLOSSARY.map(g=>({title:[g.ht,g.fr,g.en].join(' · '),body:fr?definitions[g.en]||g.definition:g.definition,href:'/app/dictionary',level:({'Finans pèsonèl':0,Mache:1,Lòd:1,Kripto:2,Grafik:3,Analiz:4,Risk:5,'Sikoloji ak sekirite':6,Pratik:7})[g.category]}))
 const courses=COURSES.map((c,i)=>({title:[c.title,c.fr,c.en].join(' · '),body:fr?guides[i].slice(0,4).join(' '):[c.goal,...c.theory,c.demo].join(' '),href:'/app/academy/'+i,level:i}))
 return ([...terms,...courses,...extra] as Source[]).map(item=>{
 const titles=item.title.split(' · ').map(normalize)
 const head=normalize(item.title).split(' '),body=normalize(item.body).split(' ')
 const precise=titles.some(t=>t&&(' '+q+' ').includes(' '+t+' '))
 const score=words.reduce((n,w)=>n+(head.includes(w)?6:body.includes(w)?1:0),0)
 return {item,score:precise?100+score:score}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,4).map(x=>x.item)
}
