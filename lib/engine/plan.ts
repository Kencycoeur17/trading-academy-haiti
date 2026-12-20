import {quote,markPrice,type LabState,type Costs} from './lab'
export function plan(lab:LabState,costs:Costs,amount:number,stop:number,target:number,budget:number){
 const {ask,fee}=quote(lab,costs)
 const price=markPrice(lab)
 if(![amount,stop,target,budget].every(n=>Number.isFinite(n)&&n>0)||stop>=price||target<=price||amount*(1+fee)>lab.cash||budget>lab.cash)return null
 const net=(ref:number)=>amount/ask*quote(lab,costs,ref).bid*(1-fee)-amount*(1+fee)
 const risk=-net(stop),reward=net(target)
 if(!Number.isFinite(reward)||!Number.isFinite(risk))return null
 return {risk,reward,within:risk<=budget,viable:reward>0,fees:amount*fee}
}
