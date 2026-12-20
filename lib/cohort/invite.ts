export const reward=25
export const limit=10
export function inviteCode(value:unknown){
 return typeof value==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(value)?value.toLowerCase():null
}
export function inviteXp(qualified:number,welcome:boolean){
 return reward*(Math.min(limit,qualified)+Number(welcome))
}
export function inviteLink(code:string){
 return 'https://trading.braintechkensolutions.com/app/enskripsyon?ref='+code
}
