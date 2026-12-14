'use server'
import {queuePush,queueAdminMutationPush} from './push-server'
import {revalidatePath} from 'next/cache'
import {adminMutation,startExam,submitExam,practice,markInbox} from './lms-server'
type State={error?:string;success?:string;score?:number;total?:number;percent?:number;passed?:boolean}
const error={error:'Aksyon pa fèt. Verifye kondisyon yo epi eseye ankò.'}
function refresh(){for(const p of ['/academy-portal','/app/lms','/app/espace-eleve','/app/kou-plus','/app/academy/[level]','/app/konesans','/app/espace-eleve/[level]'])revalidatePath(p,p.includes('[')?'page':undefined)}
export async function lmsAdmin(_:State,f:FormData):Promise<State>{try{await adminMutation(f);try{await queueAdminMutationPush(f)}catch{}refresh();return {success:'Chanjman anrejistre.'}}catch{return error}}
export async function lmsStart(_:State):Promise<State>{try{await startExam();refresh();return {success:'Egzamen pare.'}}catch{return {error:'Ou bezwen 8 nivo valide, pa gen egzamen an atant ni yon tantativ nan 24 dènye èdtan yo.'}}}
export async function lmsSubmit(_:State,f:FormData):Promise<State>{try{const result=await submitExam(String(f.get('id')??''),JSON.parse(String(f.get('answers')??'[]')));refresh();if(!result)return {error:'Tan egzamen an fini. Retounen nan sant aprantisaj la.'};if(result.passed)queuePush({role:'admin'});return {...result,success:result.passed?'Egzamen soumèt pou validasyon.':'Revize epi eseye ankò apre 24 èdtan.'}}catch{return error}}
export async function lmsPractice(_:State,f:FormData):Promise<State>{try{const result=await practice(String(f.get('id')??''),Number(f.get('version')),JSON.parse(String(f.get('answers')??'[]')));refresh();return {...result,success:'Rezilta anrejistre.'}}catch{return error}}
export async function lmsRead(_:State,f:FormData):Promise<State>{try{const item=String(f.get('item')??'');await markInbox(item||undefined);refresh();return {success:'Notifikasyon make kòm li.'}}catch{return error}}
