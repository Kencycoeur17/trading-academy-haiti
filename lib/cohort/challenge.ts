import {scenarios,vocabulary} from '@/lib/content/studio'
export function lesson(day:number,fr:boolean){
 if(!Number.isInteger(day)||day<1||day>30)throw Error('day')
 const cases=scenarios(fr),words=vocabulary(fr)
 const index=day<=24?day-1:[0,4,8,12,16,23][day-25]
 const level=Math.floor(index/3)
 const questions=day===30?[0,1,2,3,4,5,6,7].map(i=>cases[i*3+1]):
 day>24?[cases[index],words[index+1],cases[index+2]]:[cases[index],words[index]]
 return {level,index,questions}
}
export function challengeXp(days:number){return days*20+(days===30?100:0)}
