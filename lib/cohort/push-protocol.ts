import {createPrivateKey,createPublicKey,generateKeyPairSync,sign} from 'node:crypto'
const allowed=new Set(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'])
export function safePushEndpoint(value:unknown):string|null{
 if(typeof value!=='string'||value.length>2048)return null
 try{const u=new URL(value);if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||!allowed.has(u.hostname)||u.pathname.length<2)return null;return u.href}catch{return null}
}
export function newPushKey(){return generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey.export({format:'jwk'})}
export type VapidJwk=ReturnType<typeof newPushKey>
export function publicPushKey(jwk:VapidJwk){const k=createPublicKey(createPrivateKey({key:jwk,format:'jwk'})).export({format:'jwk'});return Buffer.concat([Buffer.from([4]),Buffer.from(k.x!,'base64url'),Buffer.from(k.y!,'base64url')]).toString('base64url')}
export function vapidAuthorization(endpoint:string,jwk:VapidJwk,subject:string,now=Date.now()){
 const safe=safePushEndpoint(endpoint);if(!safe)throw Error('endpoint')
 const enc=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString('base64url')
 const input=enc({typ:'JWT',alg:'ES256'})+'.'+enc({aud:new URL(safe).origin,exp:Math.floor(now/1000)+3600,sub:subject})
 const signature=sign('sha256',Buffer.from(input),{key:createPrivateKey({key:jwk,format:'jwk'}),dsaEncoding:'ieee-p1363'}).toString('base64url')
 return 'vapid t='+input+'.'+signature+', k='+publicPushKey(jwk)
}
