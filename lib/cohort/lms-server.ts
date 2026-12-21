import {randomUUID} from 'node:crypto'
import {sql,currentSession} from './server'
import {grade,validCourse,validUuid,validDate,publicQuestions,type LmsCourse,type LmsQuestion} from './lms-model'
import {makeExam} from './lms-exam'
import {coreCourse} from './legacy-courses'
export type CourseRow={id:string;source_key:string|null;draft:LmsCourse;published:LmsCourse|null;version:number;updated_at:string;archived_at:string|null}
export type Group={id:string;name:string;description:string;starts_on:string;ends_on:string;status:string;members:number}
export type Event={id:string;group_id:string|null;group_name:string|null;title:string;description:string;kind:string;starts_at:string;ends_at:string;canceled_at:string|null}
export type Exam={id:string;student_id:string;alias:string;status:string;score:number|null;total:number;started_at:string;submitted_at:string|null;reviewed_at:string|null;review_note:string|null;certificate_id:string|null;certificate_alias:string|null}
export type Notice={item:string;title:string;body:string;at:string;unread:boolean;href:string}
const get=(f:FormData,k:string)=>String(f.get(k)??'').trim()
const id=(f:FormData,k='id')=>{const v=get(f,k);if(!validUuid(v))throw Error('invalid id');return v}
const requireAdmin=async()=>{if((await currentSession())?.role!=='admin')throw Error('forbidden')}
export async function adminCourses(){await requireAdmin();return sql()<CourseRow[]>`SELECT id,source_key,draft,published,version,updated_at::text,archived_at::text FROM academy_private.lms_courses ORDER BY updated_at DESC LIMIT 200`}
export async function publishedCourses(){return sql()<{id:string;content:LmsCourse;version:number}[]>`SELECT id,published AS content,version FROM academy_private.lms_courses WHERE source_key IS NULL AND published IS NOT NULL AND archived_at IS NULL ORDER BY published_at DESC LIMIT 200`}
export async function adminGroups(){await requireAdmin();return sql()<Group[]>`SELECT g.id,g.name,g.description,g.starts_on::text,g.ends_on::text,g.status,count(m.student_id)::int members FROM academy_private.lms_groups g LEFT JOIN academy_private.lms_members m ON m.group_id=g.id GROUP BY g.id ORDER BY starts_on DESC LIMIT 100`}
export async function members(){await requireAdmin();return sql()<{student_id:string;group_id:string}[]>`SELECT student_id,group_id FROM academy_private.lms_members`}
export async function calendar(student?:string){const s=await currentSession();if(s?.role!=='admin'&&(!student||s?.student_id!==student))throw Error('forbidden');return sql()<Event[]>`SELECT e.id,e.group_id,g.name group_name,e.title,e.description,e.kind,e.starts_at::text,e.ends_at::text,e.canceled_at::text FROM academy_private.lms_events e LEFT JOIN academy_private.lms_groups g ON g.id=e.group_id WHERE ${!student} OR (e.group_id IS NULL OR EXISTS(SELECT 1 FROM academy_private.lms_members m WHERE m.group_id=e.group_id AND m.student_id=${student??null})) ORDER BY e.starts_at DESC LIMIT 200`}
export async function examList(){await requireAdmin();return sql()<Exam[]>`SELECT e.id,e.student_id,COALESCE(s.first_name||' '||s.last_name,s.alias) AS alias,e.status,e.score,e.total,e.started_at::text,e.submitted_at::text,e.reviewed_at::text,e.review_note,e.certificate_id,e.certificate_alias FROM academy_private.lms_exams e JOIN academy_private.academy_students s ON s.id=e.student_id ORDER BY (e.status='pending') DESC,e.started_at DESC LIMIT 200`}
export async function myLms(){const s=await currentSession();if(s?.role!=='student'||!s.student_id)return null;const student=s.student_id
 const [group]=await sql()<{name:string;status:string;starts_on:string;ends_on:string}[]>`SELECT g.name,g.status,g.starts_on::text,g.ends_on::text FROM academy_private.lms_members m JOIN academy_private.lms_groups g ON g.id=m.group_id WHERE m.student_id=${student}`
 await sql()`UPDATE academy_private.lms_exams SET status='failed',review_note='Tan egzamen an fini.',reviewed_at=now() WHERE student_id=${student} AND status='started' AND expires_at<=now()`
 const exams=await sql()<Exam[]>`SELECT e.id,e.student_id,a.alias,e.status,e.score,e.total,e.started_at::text,e.submitted_at::text,e.reviewed_at::text,e.review_note,e.certificate_id,e.certificate_alias FROM academy_private.lms_exams e JOIN academy_private.academy_students a ON a.id=e.student_id WHERE e.student_id=${student} ORDER BY e.started_at DESC LIMIT 20`
 const [attempt]=await sql()<{id:string;questions:LmsQuestion[];expires_at:string|null}[]>`SELECT id,questions,expires_at::text FROM academy_private.lms_exams WHERE student_id=${student} AND status='started'`
 const practices=await sql()<{title:string;version:number;attempts:number;best_percent:number;last_percent:number}[]>`SELECT COALESCE(v.content->>'title',c.published->>'title',c.draft->>'title') AS title,p.version,p.attempts,p.best_percent,p.last_percent FROM academy_private.lms_practice p JOIN academy_private.lms_courses c ON c.id=p.course_id LEFT JOIN academy_private.lms_course_versions v ON v.course_id=p.course_id AND v.version=p.version WHERE p.student_id=${student} ORDER BY p.updated_at DESC LIMIT 100`
 const [levels]=await sql()<{n:number}[]>`SELECT count(*)::int n FROM academy_private.academy_progress WHERE student_id=${student}`
 const [account]=await sql()`SELECT phone IS NOT NULL AND verified_at IS NULL AS pending FROM academy_private.academy_students WHERE id=${student}`
 return {pendingMail:account.pending,group,exams,practices,attempt:attempt?{id:attempt.id,questions:publicQuestions(attempt.questions),expiresAt:attempt.expires_at}:null,eligible:levels?.n===8,events:await calendar(student)}
}
export async function adminMutation(f:FormData){
 await requireAdmin();if(get(f,'confirm')!=='on')throw Error('confirm')
 const action=get(f,'action')
 if(action==='course-save'){
  const raw=get(f,'content');if(raw.length>60000)throw Error('size')
  const content:unknown=JSON.parse(raw);if(!validCourse(content))throw Error('invalid course')
  const existing=get(f,'id');if(existing){if(!validUuid(existing))throw Error('id');const [previous]=await sql()<{source_key:string|null}[]>`SELECT source_key FROM academy_private.lms_courses WHERE id=${existing}`;if(!previous||previous.source_key?.startsWith('level-')&&content.questions.length<8)throw Error('core requires eight questions');await sql()`UPDATE academy_private.lms_courses SET draft=${sql().json(content)},updated_at=now() WHERE id=${existing}`}
  else {if(content.questions.length<3)throw Error('three questions');await sql()`INSERT INTO academy_private.lms_courses(id,draft) VALUES(${randomUUID()},${sql().json(content)})`}
 }else if(action==='course-publish'){
  const course=id(f)
  await sql().begin(async tx=>{const [r]=await tx<{draft:LmsCourse}[]>`SELECT draft FROM academy_private.lms_courses WHERE id=${course} FOR UPDATE`;if(!r||!validCourse(r.draft))throw Error('invalid course');await tx`UPDATE academy_private.lms_courses SET published=draft,version=version+1,published_at=now(),updated_at=now(),archived_at=NULL WHERE id=${course}`;await tx`INSERT INTO academy_private.lms_course_versions(course_id,version,content,published_at) SELECT id,version,published,published_at FROM academy_private.lms_courses WHERE id=${course}`})
 }else if(action==='course-restore'){const course=id(f),version=Number(get(f,'version'));if(!Number.isInteger(version)||version<1)throw Error('version');const rows=await sql()`UPDATE academy_private.lms_courses c SET draft=v.content,updated_at=now() FROM academy_private.lms_course_versions v WHERE c.id=${course} AND v.course_id=c.id AND v.version=${version} RETURNING c.id`;if(!rows.length)throw Error('version')
 }else if(action==='course-archive'){await sql()`UPDATE academy_private.lms_courses SET archived_at=now() WHERE id=${id(f)} AND source_key IS NULL`}
 else if(action==='group-create'||action==='group-edit'){
 const name=get(f,'name'),description=get(f,'description'),start=get(f,'start'),end=get(f,'end')
 if(name.length<3||name.length>80||description.length>500||!validDate(start)||!validDate(end)||end<start)throw Error('invalid group')
 if(action==='group-edit')await sql()`UPDATE academy_private.lms_groups SET name=${name},description=${description},starts_on=${start},ends_on=${end} WHERE id=${id(f)}`;else await sql()`INSERT INTO academy_private.lms_groups(id,name,description,starts_on,ends_on) VALUES(${randomUUID()},${name},${description},${start},${end})`
 }else if(action==='group-status'){
 const status=get(f,'status');if(!['planned','active','closed'].includes(status))throw Error('status');await sql()`UPDATE academy_private.lms_groups SET status=${status} WHERE id=${id(f)}`
 }else if(action==='assign'){
 const student=id(f,'student'),group=get(f,'group')
 if(!group){await sql()`DELETE FROM academy_private.lms_members WHERE student_id=${student}`}
 else{if(!validUuid(group))throw Error('group');const rows=await sql()`INSERT INTO academy_private.lms_members(student_id,group_id) SELECT s.id,g.id FROM academy_private.academy_students s CROSS JOIN academy_private.lms_groups g WHERE s.id=${student} AND s.active AND g.id=${group} AND g.status<>'closed' ON CONFLICT(student_id) DO UPDATE SET group_id=EXCLUDED.group_id,assigned_at=now() RETURNING student_id`;if(!rows.length)throw Error('inactive')}
 }else if(action==='event-create'||action==='event-edit'){
 const title=get(f,'title'),description=get(f,'description'),kind=get(f,'kind'),start=get(f,'start'),end=get(f,'end'),group=get(f,'group')
 if(title.length<3||title.length>100||description.length>600||!['lesson','workshop','exam','meeting'].includes(kind)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(end)||end<=start||(group&&!validUuid(group)))throw Error('event')
 if(action==='event-edit')await sql()`UPDATE academy_private.lms_events SET title=${title},description=${description},kind=${kind},starts_at=${start}::timestamp AT TIME ZONE 'America/Port-au-Prince',ends_at=${end}::timestamp AT TIME ZONE 'America/Port-au-Prince',updated_at=now() WHERE id=${id(f)} AND canceled_at IS NULL`;else await sql()`INSERT INTO academy_private.lms_events(id,group_id,title,description,kind,starts_at,ends_at) VALUES(${randomUUID()},${group||null},${title},${description},${kind},${start}::timestamp AT TIME ZONE 'America/Port-au-Prince',${end}::timestamp AT TIME ZONE 'America/Port-au-Prince')`
 }else if(action==='event-cancel'){await sql()`UPDATE academy_private.lms_events SET canceled_at=now() WHERE id=${id(f)} AND canceled_at IS NULL`}
 else if(action==='attendance'){
 const event=id(f),student=id(f,'student'),status=get(f,'status');if(!['present','absent','excused'].includes(status))throw Error('status')
 const rows=await sql()`INSERT INTO academy_private.lms_attendance(event_id,student_id,status) SELECT e.id,s.id,${status} FROM academy_private.lms_events e CROSS JOIN academy_private.academy_students s WHERE e.id=${event} AND s.id=${student} AND e.canceled_at IS NULL AND e.starts_at<=now() AND (e.group_id IS NULL OR EXISTS(SELECT 1 FROM academy_private.lms_members m WHERE m.student_id=s.id AND m.group_id=e.group_id)) ON CONFLICT(event_id,student_id) DO UPDATE SET status=EXCLUDED.status,updated_at=now() RETURNING student_id`;if(!rows.length)throw Error('attendance')
 }else if(action==='message-send'){
 const title=get(f,'title'),body=get(f,'body'),priority=get(f,'priority'),group=get(f,'group'),student=get(f,'student')
 if(title.length<3||title.length>100||body.length<3||body.length>600||!['normal','important'].includes(priority)||(group&&student)||(group&&!validUuid(group))||(student&&!validUuid(student)))throw Error('message')
 await sql()`INSERT INTO academy_private.lms_messages(id,title,body,priority,group_id,student_id) VALUES(${randomUUID()},${title},${body},${priority},${group||null},${student||null})`
 }else if(action==='message-archive'){await sql()`UPDATE academy_private.lms_messages SET archived_at=now() WHERE id=${id(f)}`}
 else if(action==='exam-reset'){const rows=await sql()`UPDATE academy_private.lms_exams SET status='failed',review_note='Tantativ fèmen pa admin.',reviewed_at=now() WHERE id=${id(f)} AND status='started' RETURNING id`;if(!rows.length)throw Error('exam')}
 else if(['approve','reject','revoke'].includes(action)){
 const exam=id(f),note=get(f,'note');if(note.length<10||note.length>600)throw Error('review note')
 const practical=Number(get(f,'practical'));if(action==='approve'&&(get(f,'identity')!=='on'||get(f,'practical')===''||!Number.isInteger(practical)||practical<80||practical>100))throw Error('practical')
 const rows=action==='approve'
 ?await sql()`UPDATE academy_private.lms_exams e SET status='approved',reviewed_at=now(),review_note=${note},practical_score=${practical}::smallint,identity_verified=true,certificate_id=${randomUUID()}::uuid,certificate_alias=COALESCE(s.first_name||' '||s.last_name,s.alias) FROM academy_private.academy_students s WHERE e.id=${exam} AND e.student_id=s.id AND e.status='pending' AND e.score*100>=80*e.total AND s.active AND (s.phone IS NULL OR s.verified_at IS NOT NULL) RETURNING e.id`
 :action==='reject'
 ?await sql()`UPDATE academy_private.lms_exams e SET status='rejected',reviewed_at=now(),review_note=${note} WHERE e.id=${exam} AND e.status='pending' RETURNING e.id`
 :await sql()`UPDATE academy_private.lms_exams SET status='revoked',reviewed_at=now(),review_note=${note} WHERE id=${exam} AND status='approved' RETURNING id`
 if(!rows.length)throw Error('not eligible')
 }else throw Error('action')
}
export async function startExam(){const s=await currentSession();if(s?.role!=='student'||!s.student_id)throw Error('forbidden');const student=s.student_id
 const [eligible]=await sql()`SELECT id FROM academy_private.academy_students WHERE id=${student} AND (phone IS NULL OR verified_at IS NOT NULL)`
 if(!eligible)throw Error('verify')
 const courses=await Promise.all(Array.from({length:8},(_,i)=>coreCourse(i).then(r=>r.course)))
 await sql().begin(async tx=>{const [active]=await tx`SELECT id FROM academy_private.academy_students WHERE id=${student} AND active FOR UPDATE`;if(!active)throw Error('inactive')
 const [p]=await tx<{n:number}[]>`SELECT count(*)::int n FROM academy_private.academy_progress WHERE student_id=${student}`;if(p?.n!==8)throw Error('levels')
 const [previous]=await tx`SELECT id FROM academy_private.lms_exams WHERE student_id=${student} AND (status IN ('started','pending','approved') OR started_at>now()-interval '24 hours') LIMIT 1`;if(previous)throw Error('attempt')
 const questions=makeExam(courses);await tx`INSERT INTO academy_private.lms_exams(id,student_id,questions,total,expires_at) VALUES(${randomUUID()},${student},${tx.json(questions)},${questions.length},now()+interval '90 minutes')`})
}
export async function submitExam(exam:string,answers:unknown){const s=await currentSession();if(s?.role!=='student'||!s.student_id||!validUuid(exam))throw Error('forbidden')
 return sql().begin(async tx=>{const [r]=await tx<{questions:LmsQuestion[];expired:boolean}[]>`SELECT questions,COALESCE(expires_at<=now(),false) expired FROM academy_private.lms_exams WHERE id=${exam} AND student_id=${s.student_id} AND status='started' FOR UPDATE`;if(!r)throw Error('exam');if(r.expired){await tx`UPDATE academy_private.lms_exams SET status='failed',review_note='Tan egzamen an fini.',reviewed_at=now() WHERE id=${exam}`;return null}const result=grade(r.questions,answers);if(!result)throw Error('answers')
 await tx`UPDATE academy_private.lms_exams SET answers=${tx.json(answers as number[])},score=${result.score},status=${result.passed?'pending':'failed'},submitted_at=now() WHERE id=${exam}`;return result})
}
export async function practice(course:string,version:number,answers:unknown){const s=await currentSession();if(s?.role!=='student'||!s.student_id||!validUuid(course)||!Number.isInteger(version))throw Error('forbidden')
 return sql().begin(async tx=>{const [r]=await tx<{content:LmsCourse}[]>`SELECT published content FROM academy_private.lms_courses WHERE id=${course} AND version=${version} AND archived_at IS NULL FOR SHARE`;if(!r||!validCourse(r.content))throw Error('course changed');const result=grade(r.content.questions,answers);if(!result)throw Error('answers')
 await tx`INSERT INTO academy_private.lms_practice AS p(student_id,course_id,version,best_percent,last_percent) VALUES(${s.student_id},${course},${version},${result.percent},${result.percent}) ON CONFLICT(student_id,course_id,version) DO UPDATE SET attempts=LEAST(p.attempts,2147483646)+1,best_percent=GREATEST(p.best_percent,EXCLUDED.best_percent),last_percent=EXCLUDED.last_percent,updated_at=now()`;return result})
}
export async function inbox(session?:Awaited<ReturnType<typeof currentSession>>){
 const s=session??await currentSession();if(!s)return []
 const owner=s.role==='admin'?'admin':s.student_id!;let rows:Omit<Notice,'unread'>[]
 if(s.role==='admin')rows=await sql()<Omit<Notice,'unread'>[]>`SELECT * FROM (
 SELECT 'pin:'||id item,'Demann PIN' title,'Yon elèv mande asistans.' body,created_at::text at,'/academy-portal?tab=recovery' href FROM academy_private.academy_recovery_requests WHERE status='pending'
 UNION ALL SELECT 'help:'||id,'Kesyon prive','Yon elèv bezwen yon repons.',created_at::text,'/academy-portal?tab=help' FROM academy_private.lms_help WHERE answered_at IS NULL
 UNION ALL SELECT 'exam:'||id,'Egzamen pou valide','Yon egzamen bezwen revizyon.',submitted_at::text,'/academy-portal?tab=exams' FROM academy_private.lms_exams WHERE status='pending'
 UNION ALL SELECT 'student:'||id,'Nouvo enskripsyon','Yon kont elèv anrejistre.',created_at::text,'/academy-portal?tab=students' FROM academy_private.academy_students
 ) n ORDER BY at DESC LIMIT 100`
 else rows=await sql()<Omit<Notice,'unread'>[]>`SELECT * FROM (
 SELECT 'announcement:'||id item,title,body,created_at::text at,'/app/espace-eleve' href FROM academy_private.academy_announcements WHERE archived_at IS NULL
 UNION ALL SELECT 'answer:'||id,'Repons akademi an','Ou gen yon nouvo repons prive.',answered_at::text,'/app/mesaj?status=done' FROM academy_private.lms_help WHERE student_id=${owner} AND answered_at IS NOT NULL
 UNION ALL SELECT 'message:'||id,CASE WHEN priority='important' THEN 'Enpòtan: '||title ELSE title END,body,created_at::text,'/app/lms?tab=notifications' FROM academy_private.lms_messages msg WHERE archived_at IS NULL AND (student_id=${owner} OR (student_id IS NULL AND (group_id IS NULL OR EXISTS(SELECT 1 FROM academy_private.lms_members m WHERE m.group_id=msg.group_id AND m.student_id=${owner}))))
 UNION ALL SELECT 'course:'||id||':'||version,published->>'title','Nouvo kou oswa vèsyon disponib.',published_at::text,'/app/kou-plus' FROM academy_private.lms_courses WHERE published IS NOT NULL AND archived_at IS NULL
 UNION ALL SELECT 'event:'||e.id||':'||extract(epoch from COALESCE(e.canceled_at,e.updated_at))::text,e.title,CASE WHEN e.canceled_at IS NULL THEN 'Nouvo aktivite nan kalandriye.' ELSE 'Aktivite anile.' END,COALESCE(e.canceled_at,e.updated_at)::text,'/app/lms?tab=calendar' FROM academy_private.lms_events e WHERE e.group_id IS NULL OR EXISTS(SELECT 1 FROM academy_private.lms_members m WHERE m.group_id=e.group_id AND m.student_id=${owner})
 UNION ALL SELECT 'level:'||level,'Nivo valide','Ou valide yon nivo prensipal. Kontinye ak pwochen leson an.',completed_at::text,'/app/espace-eleve' FROM academy_private.academy_progress WHERE student_id=${owner}
 UNION ALL SELECT 'group:'||m.group_id||':'||extract(epoch from m.assigned_at)::text,'Pwomosyon mwen','Ou afekte nan '||g.name,m.assigned_at::text,'/app/lms' FROM academy_private.lms_members m JOIN academy_private.lms_groups g ON g.id=m.group_id WHERE m.student_id=${owner}
 UNION ALL SELECT 'result:'||id||':'||status,'Rezilta egzamen',CASE status WHEN 'approved' THEN 'Sètifika w disponib.' WHEN 'pending' THEN 'An atant validasyon admin.' WHEN 'failed' THEN 'Revize epi eseye ankò.' WHEN 'revoked' THEN 'Sètifika retire.' ELSE 'Admin mande yon lòt evalyasyon.' END,COALESCE(reviewed_at,submitted_at)::text,'/app/lms?tab=exam' FROM academy_private.lms_exams WHERE student_id=${owner} AND status<>'started'
 ) n ORDER BY at DESC LIMIT 100`
 const reads=await sql()<{item:string}[]>`SELECT item FROM academy_private.lms_reads WHERE owner=${owner}`
 const seen=new Set(reads.map(r=>r.item));return rows.map(r=>({...r,unread:!seen.has(r.item)}))
}
export async function markInbox(item?:string){const s=await currentSession();if(!s)throw Error('forbidden');const owner=s.role==='admin'?'admin':s.student_id!;const items=(await inbox()).filter(r=>r.unread&&(!item||r.item===item)).map(r=>({owner,item:r.item}));if(items.length)await sql()`INSERT INTO academy_private.lms_reads ${sql()(items,'owner','item')} ON CONFLICT DO NOTHING`}

export async function adminMessages(){await requireAdmin();return sql()<{id:string;title:string;body:string;priority:string;group_id:string|null;student_id:string|null;created_at:string;archived_at:string|null}[]>`SELECT id,title,body,priority,group_id,student_id,created_at::text,archived_at::text FROM academy_private.lms_messages ORDER BY created_at DESC LIMIT 100`}
export async function attendance(){await requireAdmin();return sql()<{event_id:string;student_id:string;status:string}[]>`SELECT event_id,student_id,status FROM academy_private.lms_attendance`}
export async function examReview(exam:string){await requireAdmin();if(!validUuid(exam))return null;const [r]=await sql()<{questions:LmsQuestion[];answers:number[]|null;practical_score:number|null;identity_verified:boolean}[]>`SELECT questions,answers,practical_score,identity_verified FROM academy_private.lms_exams WHERE id=${exam}`;return r??null}
export async function myAttendance(){const s=await currentSession();if(s?.role!=='student')return [];return sql()<{title:string;starts_at:string;status:string}[]>`SELECT e.title,e.starts_at::text,a.status FROM academy_private.lms_attendance a JOIN academy_private.lms_events e ON e.id=a.event_id WHERE a.student_id=${s.student_id} ORDER BY e.starts_at DESC LIMIT 100`}

export async function revisionList(){await requireAdmin();return sql()<{course_id:string;version:number;published_at:string}[]>`SELECT course_id,version,published_at::text FROM academy_private.lms_course_versions ORDER BY version DESC LIMIT 500`}

export async function studentLmsReport(student:string){await requireAdmin();if(!validUuid(student))throw Error('id');const practice=await sql()<{title:string;version:number;attempts:number;best_percent:number;last_percent:number}[]>`SELECT COALESCE(v.content->>'title',c.published->>'title',c.draft->>'title') title,p.version,p.attempts,p.best_percent,p.last_percent FROM academy_private.lms_practice p JOIN academy_private.lms_courses c ON c.id=p.course_id LEFT JOIN academy_private.lms_course_versions v ON v.course_id=p.course_id AND v.version=p.version WHERE p.student_id=${student} ORDER BY p.updated_at DESC LIMIT 100`;const [group]=await sql()<{name:string;status:string}[]>`SELECT g.name,g.status FROM academy_private.lms_members m JOIN academy_private.lms_groups g ON g.id=m.group_id WHERE m.student_id=${student}`;const [presence]=await sql()<{present:number;absent:number;excused:number}[]>`SELECT count(*) FILTER(WHERE status='present')::int present,count(*) FILTER(WHERE status='absent')::int absent,count(*) FILTER(WHERE status='excused')::int excused FROM academy_private.lms_attendance WHERE student_id=${student}`;return {practice,group,presence}}
