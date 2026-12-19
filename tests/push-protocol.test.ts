import {describe,it,expect} from 'vitest'
import {createPublicKey,createPrivateKey,verify} from 'node:crypto'
import {safePushEndpoint,newPushKey,publicPushKey,vapidAuthorization} from '@/lib/cohort/push-protocol'
describe('Web Push privacy and VAPID',()=>{
 it('rejects private or non-provider endpoints',()=>{for(const v of ['http://fcm.googleapis.com/a','https://localhost/a','https://fcm.googleapis.com.evil.example/a','https://fcm.googleapis.com:444/a','https://user@fcm.googleapis.com/a'])expect(safePushEndpoint(v)).toBeNull();expect(safePushEndpoint('https://fcm.googleapis.com/fcm/send/test')).not.toBeNull()})
 it('signs an audience-limited ES256 JWT with the actual key',()=>{const key=newPushKey(),auth=vapidAuthorization('https://fcm.googleapis.com/fcm/send/test',key,'https://trading.braintechkensolutions.com/',1700000000000);const token=auth.match(/t=([^,]+)/)![1];const [head,body,sig]=token.split('.');expect(JSON.parse(Buffer.from(body,'base64url').toString())).toEqual({aud:'https://fcm.googleapis.com',exp:1700003600,sub:'https://trading.braintechkensolutions.com/'});expect(verify('sha256',Buffer.from(head+'.'+body),{key:createPublicKey(createPrivateKey({key,format:'jwk'})),dsaEncoding:'ieee-p1363'},Buffer.from(sig,'base64url'))).toBe(true);expect(Buffer.from(publicPushKey(key),'base64url')).toHaveLength(65)})
})
