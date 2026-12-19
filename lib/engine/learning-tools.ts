/** Fictional examples only. No order routing or trade recommendation. */
const ok=(...n:number[])=>n.every(Number.isFinite)
export function netResult(quantity:number,buy:number,sell:number,feePct:number){
  if(!ok(quantity,buy,sell,feePct)||quantity<=0||buy<=0||sell<=0||feePct<0||feePct>100)return null
  const cost=quantity*buy,proceeds=quantity*sell,fees=(cost+proceeds)*feePct/100
  const net=proceeds-cost-fees
  return ok(cost,proceeds,fees,net)?{cost,proceeds,fees,net}:null
}
export function exchangeRoundTrip(usd:number,buyRate:number,sellRate:number,fee:number){
  if(!ok(usd,buyRate,sellRate,fee)||usd<=0||buyRate<=0||sellRate<=0||fee<0)return null
  const spent=usd*buyRate+fee,received=usd*sellRate-fee
  return ok(spent,received)&&received>=0?{spent,received,net:received-spent}:null
}
export function expectedOutcome(winPct:number,gain:number,loss:number,fee:number){
  if(!ok(winPct,gain,loss,fee)||winPct<0||winPct>100||gain<=0||loss<=0||fee<0)return null
  const p=winPct/100,net=p*gain-(1-p)*loss-fee
  const breakEven=(loss+fee)/(gain+loss)*100
  return ok(net,breakEven)?{net,breakEven}:null
}
