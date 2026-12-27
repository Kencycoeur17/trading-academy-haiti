import Link from 'next/link'
import {publishedCourses} from '@/lib/cohort/lms-server'
import {currentSession} from '@/lib/cohort/server'
import {Assessment} from '@/components/cohort/lms-forms'
import {publicQuestions} from '@/lib/cohort/lms-model'
import {GuestCourseQuiz} from '@/components/cohort/guest-course-quiz'
export const dynamic='force-dynamic'
export const metadata={title:'Bibliyotèk kou'}
export default async function Page(){const courses=await publishedCourses().catch(()=>null),user=await currentSession().catch(()=>null)
 return <div className="mx-auto max-w-4xl space-y-5"><h1 className="text-3xl font-semibold">Bibliyotèk kou & quiz</h1><p className="text-muted-foreground">Nouvo kou akademi an. Pratik san lajan reyèl. Vizitè ka pratike gratis; elèv konekte ka anrejistre nòt yo.</p><Link className="text-primary underline" href="/app/konesans">Kou konplemantè orijinal</Link>{!courses?<p>Bibliyotèk pa disponib kounye a.</p>:courses.length?courses.map(c=><details key={c.id} className="space-y-4 rounded-2xl border bg-card p-5"><summary className="cursor-pointer font-semibold">{c.content.title} · {c.content.questions.length} kesyon</summary><p className="text-sm text-primary">{c.content.goal}</p><p className="whitespace-pre-wrap leading-relaxed">{c.content.theory}</p><div className="rounded-xl border p-4"><h2 className="font-semibold">Egzèsis</h2><p className="whitespace-pre-wrap">{c.content.exercise}</p><details className="mt-2"><summary className="cursor-pointer underline">Koreksyon</summary><p className="whitespace-pre-wrap">{c.content.correction}</p></details></div>{user?.role==='student'?<Assessment id={c.id} version={c.version} questions={publicQuestions(c.content.questions)}/>:<GuestCourseQuiz id={c.id} questions={c.content.questions}/>}</details>):<p>Pa gen kou pibliye ankò.</p>}</div>
}
