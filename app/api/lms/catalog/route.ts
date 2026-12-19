import {currentSession as sessionGuard} from '@/lib/cohort/server'
import {NextResponse} from 'next/server'
import {configured,sql} from '@/lib/cohort/server'
import {makeCatalog,type PublicCourseRow} from '@/lib/cohort/public-catalog'
import {withDeadline} from '@/lib/cohort/deadline'
export const dynamic='force-dynamic'
export const maxDuration=10
export async function GET(){
 if(!await sessionGuard())return new Response('Connexion requise',{status:401,headers:{'Cache-Control':'private,no-store'}})

 if(!configured())return NextResponse.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})
 try{
  const rows=await withDeadline(sql()<PublicCourseRow[]>`SELECT id,source_key,version,published content FROM academy_private.lms_courses WHERE published IS NOT NULL AND archived_at IS NULL ORDER BY source_key NULLS LAST,id`,2500)
  if(!rows.length)throw Error('empty')
  return NextResponse.json(makeCatalog(rows),{headers:{'Cache-Control':'private, no-store'}})
 }catch{return NextResponse.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
