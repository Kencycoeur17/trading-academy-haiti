import {createHmac,scrypt} from 'node:crypto'
export function normalizePhone(raw:string){
 let n=raw.replace(/[ ()-]/g,'')
 if(/^\d{8}$/.test(n))n='+509'+n
 if(/^509\d{8}$/.test(n))n='+'+n
 return /^\+[1-9]\d{7,14}$/.test(n)&&(!n.startsWith('+509')||n.length===12)?n:null
}
export function digest(value:string){
 const key=process.env.ACADEMY_PIN_PEPPER
 if(!key||key.length<43)throw Error('config')
 return createHmac('sha256',key).update('member:'+value).digest('hex')
}
export async function credential(phone:string,pin:string){
 if(!/^\d{4,6}$/.test(pin))throw Error('invalid')
 return new Promise<string>((resolve,reject)=>scrypt(digest('pin:'+phone+':'+pin),phone,32,{N:32768,maxmem:67108864},(e,k)=>e?reject(e):resolve(k.toString('hex'))))
}
