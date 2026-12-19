export function streak(days:string[],today:string){
 const dates=new Set(days)
 let cursor=Date.parse(today),n=0
 if(!dates.has(today))cursor-=86400000
 while(dates.has(new Date(cursor).toISOString().slice(0,10))){n++;cursor-=86400000}
 return n
}
