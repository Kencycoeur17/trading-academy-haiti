import {NextResponse} from 'next/server'
import {currentSession} from '@/lib/cohort/server'
import {inbox} from '@/lib/cohort/lms-server'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'private, no-store, max-age=0','Vary':'Cookie'}
export async function GET(){try{const s=await currentSession();if(!s)return NextResponse.json({error:'unauthorized'},{status:401,headers});const items=(await inbox(s)).filter(n=>n.unread).map(n=>n.item);return NextResponse.json({count:items.length,items},{headers})}catch{return NextResponse.json({error:'unavailable'},{status:503,headers})}}
