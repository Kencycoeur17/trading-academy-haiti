import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { VerifiedQuiz } from '@/components/cohort/verified-quiz'
import { currentSession } from '@/lib/cohort/server'
import {coreCourse} from '@/lib/cohort/legacy-courses'

export const dynamic = 'force-dynamic'
export const metadata = { robots:{index:false,follow:false,nocache:true} }

export default async function VerifiedLevel({params}:{params:Promise<{level:string}>}) {
  const user = await currentSession().catch(()=>null)
  if (user?.role !== 'student') redirect('/app/espace-eleve')
  const {level} = await params
  if (!/^[0-7]$/.test(level)) notFound()
  const published=await coreCourse(Number(level)).catch(()=>null)
  if(!published)return <p role="alert">Quiz pa disponib. Eseye ankò.</p>
  const {course,version}=published
  return <div className="space-y-4">
    <Link className="underline" href="/app/espace-eleve">Retounen nan espas elèv</Link>
    <h1 className="text-3xl font-semibold">Nivo {level}: {course.title}</h1>
    <p>Ou bezwen 80% pou valide nivo a sou kont ou. <Link className="underline" href={`/app/academy/${level}`}>Revize leson an</Link>.</p>
    <VerifiedQuiz version={version} level={course.level} questions={course.questions.map(({id,prompt,options})=>({id,prompt,options}))}/>
  </div>
}
