import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

/** Accept strong conventional passwords and passphrases, not only generated tokens. */
export function validAdminPassword(value:string|undefined): value is string {
  return typeof value==='string' && value.length>=16 && value.length<=128 &&
    value===value.trim() && !/[\u0000-\u001f\u007f]/.test(value) &&
    !/^\d+$/.test(value) && new Set(value).size>=6
}

export function matchesAdminPassword(candidate:string,secret:string|undefined):boolean {
  if(!validAdminPassword(secret)||!validAdminPassword(candidate))return false
  const digest=(s:string)=>createHash('sha256').update(s,'utf8').digest()
  return timingSafeEqual(digest(candidate),digest(secret))
}

/** Changing the admin secret invalidates admin sessions on the new deployment. */
export function adminSessionHash(token:string,secret:string){
  return createHmac('sha256',secret).update('academy-admin-session:v1:'+token).digest('hex')
}
