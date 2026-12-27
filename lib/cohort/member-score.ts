export function streak(days:string[],today:string){
 const dates=new Set(days)
 let cursor=Date.parse(today),n=0
 if(!dates.has(today))cursor-=86400000
 while(dates.has(new Date(cursor).toISOString().slice(0,10))){n++;cursor-=86400000}
 return n
}

export function longestRun(days:string[]){
 const sorted=Array.from(new Set(days)).sort()
 let best=0,run=0,previous=NaN
 for(const day of sorted){
  const next=Date.parse(day)
  run=next-previous===86400000?run+1:1
  best=Math.max(run,best)
  previous=next
 }
 return best
}
export function weeklyPoints(quiz:number,challenge:number,levels:number){
 return quiz*10+challenge*20+levels*100
}
export function ranked<T extends {points:number;name:string}>(entries:T[]){
 let rank=0,previous=-1
 return entries.filter(e=>e.points>0).sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name)).map((e,i)=>{
  if(previous!==e.points)rank=i+1
  previous=e.points
  return {...e,rank}
 })
}
