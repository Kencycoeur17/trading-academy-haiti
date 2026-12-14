import {NextResponse} from 'next/server'
import {configured,sql} from '@/lib/cohort/server'
import {makeCatalog,type PublicCourseRow} from '@/lib/cohort/public-catalog'
import {withDeadline} from '@/lib/cohort/deadline'
export const dynamic='force-dynamic'
export const maxDuration=10
export async function GET(){
 if(!configured())return NextResponse.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})
 try{
  const rows=await withDeadline(sql()<PublicCourseRow[]>`SELECT id,source_key,version,published content FROM academy_private.lms_courses WHERE published IS NOT NULL AND archived_at IS NULL ORDER BY source_key NULLS LAST,id`,2500)
  if(!rows.length)throw Error('empty')
  return NextResponse.json(makeCatalog(rows),{headers:{'Cache-Control':'public, max-age=0, s-maxage=60, stale-while-revalidate=120'}})
 }catch{return NextResponse.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
