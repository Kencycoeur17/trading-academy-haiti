import {z} from 'zod'
export function normalizePhone(raw:string){
 let n=raw.replace(/[\s().-]/g,'').replace(/^00(?=[1-9]\d{8,14}$)/,'+')
 if(/^\d{8}$/.test(n))n='+509'+n
 if(/^509\d{8}$/.test(n))n='+'+n
 return /^\+[1-9]\d{7,14}$/.test(n)&&(!n.startsWith('+509')||n.length===12)?n:null
}
export const issues={
 first:['Ekri prenon ou ak lèt, san chif.','Indique ton prénom en lettres, sans chiffres.'],
 last:['Ekri siyati ou ak lèt, san chif.','Indique ton nom de famille en lettres, sans chiffres.'],
 email:['Ekri yon imel ki valab, tankou non@egzanp.com.','Saisis une adresse valide, par exemple nom@exemple.com.'],
 phone:['Mete 8 chif pou Ayiti oswa + ak kòd peyi a pou lòt peyi.','Entre 8 chiffres pour Haïti ou + et l’indicatif pour un autre pays.'],
 pin:['PIN lan dwe gen 4 a 6 chif sèlman.','Le PIN doit contenir de 4 à 6 chiffres uniquement.'],
 repeat:['De PIN yo pa menm. Ekri menm PIN lan ankò.','Les deux PIN sont différents. Retape le même PIN.'],
 accept:['Aksepte kondisyon yo pou kreye kont ou.','Accepte les conditions pour créer ton compte.'],
 duplicate:['Nimewo sa a deja anrejistre. Konekte oswa mande yon nouvo PIN.','Ce numéro est déjà inscrit. Connecte-toi ou demande un nouveau PIN.'],
 closed:['Enskripsyon yo fèmen pou kounye a.','Les inscriptions sont actuellement fermées.'],
 limit:['Nou rive nan limit enskripsyon pou jodi a. Eseye demen.','La limite quotidienne est atteinte. Réessaie demain.'],
 session:['Ou deja konekte. Tounen nan espas ou.','Tu es déjà connecté. Retourne dans ton espace.'],
 saved:['Kont ou kreye. Konekte ak telefòn ou ak PIN ou.','Compte créé. Connecte-toi avec ton numéro et ton PIN.'],
 service:['Sèvis la pa disponib kounye a. Eseye ankò nan kèk minit.','Service indisponible. Réessaie dans quelques minutes.']
} as const
export type Issue=keyof typeof issues
export function signupIssues(f:FormData){
 const get=(k:string)=>String(f.get(k)??'').trim()
 const errors:Issue[]=[]
 for(const k of ['first','last'] as const)if(!/^\p{L}[\p{L}\p{M} ’'.-]{0,49}$/u.test(get(k)))errors.push(k)
 if(!z.email().max(254).safeParse(get('email').toLowerCase()).success)errors.push('email')
 if(!normalizePhone(get('phone')))errors.push('phone')
 if(!/^\d{4,6}$/.test(String(f.get('pin')??'')))errors.push('pin')
 if(!get('repeat')||f.get('pin')!==f.get('repeat'))errors.push('repeat')
 if(!f.has('accept'))errors.push('accept')
 return errors
}
