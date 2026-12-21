import {randomInt} from 'node:crypto'
import {type LmsQuestion} from './lms-model'
import {COURSES} from '@/lib/content'
function shuffle<T>(input:T[]){const a=[...input];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export function makeExam(courses:typeof COURSES=COURSES):LmsQuestion[]{
 const fixed=courses.flatMap(c=>shuffle(c.questions).slice(0,2).map(q=>({prompt:q.prompt,options:[...q.options],answer:q.answer,explanation:q.explanation})))
 const numbers:LmsQuestion[]=[]
 const make=(prompt:string,n:number,wrong:number[],explanation:string)=>{const options=[n,...wrong];if(new Set(options).size!==4)throw Error('duplicate options');numbers.push({prompt,options:options.map(String),answer:0,explanation})}
 for(let i=0;i<4;i++){
 const capital=randomInt(10,31)*1000, pct=randomInt(1,6),risk=capital*pct/100
 make('Egzèsis '+(i+1)+': kapital fiktif '+capital+' G, risk '+pct+'%. Konbyen goud risk planifye?',risk,[risk*2,risk+capital/100,capital-risk].map((v,j)=>j===1&&v===risk*2?v+1:v),'Kapital × pousantaj / 100.')
 const buy=randomInt(100,301),margin=randomInt(15,51),fee=randomInt(1,10)
 make('Egzèsis '+(i+1)+': acha '+buy+' G, vant '+(buy+margin)+' G, frè total '+fee+' G. Benefis nèt (G)?',margin-fee,[margin,margin+fee,buy+margin-fee],'Vant − acha − frè.')
 const usd=randomInt(2,20),rate=randomInt(130,151)
 make('Egzèsis '+(i+1)+': to fiktif '+rate+' HTG/USD. Konbyen goud pou '+usd+' USD san frè?',usd*rate,[usd+rate,usd*rate+10,usd*rate-10],'USD × to.')
 const wins=randomInt(2,9)
 make('Egzèsis '+(i+1)+': '+wins+' rezilta pozitif sou 10 egzèsis. Pousantaj genyen?',wins*10,[wins,wins*10+5,wins*10-5],'Kantite pozitif / total × 100.')
 }
 return shuffle([...fixed,...numbers]).map(q=>{const order=shuffle(q.options.map((_,i)=>i));return {...q,options:order.map(i=>q.options[i]),answer:order.indexOf(q.answer)}})
}
