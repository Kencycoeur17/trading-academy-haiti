import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
const {chromium}=createRequire(process.env.PLAYWRIGHT_ENTRY)('playwright')
const base='http://localhost:3000'
const db=(q)=>execFileSync('psql',['-h','127.0.0.1','-U','postgres','-d','academy_ci','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8',env:{...process.env,PGPASSWORD:'academy_ci_only'}}).trim()
const browser=await chromium.launch({headless:true})
const student=await browser.newContext(),admin=await browser.newContext(),anon=await browser.newContext()
const p=await student.newPage(),a=await admin.newPage(),g=await anon.newPage()
for(const page of [p,a,g])page.setDefaultTimeout(20000)
const nav=(page,path)=>page.goto(base+path,{waitUntil:'domcontentloaded'})
const check=(page,text)=>page.getByText(text,{exact:false}).first().waitFor({state:'visible'})
async function login(page,path,code){await nav(page,path);await page.locator('#academy-code').fill(code);await page.getByRole('button',{name:'Konekte',exact:true}).click();await page.locator('#academy-code').waitFor({state:'hidden'})}
async function submit(page,action,fields,label){const form=page.locator('form').filter({has:page.locator('input[name=action][value="'+action+'"]')}).first();for(const [name,value] of Object.entries(fields)){const el=form.locator('[name="'+name+'"]');if(typeof value==='boolean'){if(value)await el.check()}else if(await el.evaluate(e=>e.tagName==='SELECT'))await el.selectOption(value);else await el.fill(value)}await form.locator('input[name=confirm]').check();await form.getByRole('button',{name:label,exact:true}).click();await check(page,'Chanjman anrejistre.')}
try{
 await nav(g,'/academy-portal');await check(g,'Modpas administratè');assert.equal((await g.request.get(base+'/api/lms/notifications')).status(),401)
 await nav(p,'/app/enskripsyon');await p.locator('#student-alias').fill('CI Mango');await p.locator('[name=accept]').check();await p.getByRole('button',{name:'Kreye kont gratis mwen'}).click();await check(p,'Kont ou kreye!');const pin=(await p.locator('section[aria-label="Kont ou kreye"] code').innerText()).replace(/\s/g,'');assert.match(pin,/^\d{12}$/)
 await login(p,'/app/espace-eleve',pin);await check(p,'Sant aprantisaj')
 const sid=db("SELECT id FROM academy_private.academy_students WHERE alias='CI Mango'");assert.match(sid,/^[a-f0-9-]{36}$/)
 await login(a,'/academy-portal',process.env.ACADEMY_ADMIN_KEY);await check(a,'Bonjou, Administratè.')
 await nav(a,'/academy-portal?tab=groups');await submit(a,'group-create',{name:'CI Promotion',description:'Synthetic',start:'2026-01-01',end:'2027-12-31'},'Kreye pwomosyon')
 const gid=db("SELECT id FROM academy_private.lms_groups WHERE name='CI Promotion'");await a.getByText('CI Mango · San pwomosyon',{exact:true}).click();await submit(a,'assign',{group:gid},'Sove afektasyon')
 await nav(a,'/academy-portal?tab=calendar');await submit(a,'event-create',{title:'CI Workshop',description:'Synthetic workshop',kind:'workshop',group:gid,start:'2026-01-02T10:00',end:'2026-01-02T11:00'},'Ajoute nan kalandriye')
 await nav(p,'/app/lms?tab=calendar');await check(p,'CI Workshop')
 await nav(a,'/academy-portal?tab=notifications');await a.getByRole('button',{name:'Aktive sèvis push akademi an'}).click();await a.getByRole('button',{name:'Dezaktive push akademi an'}).waitFor();assert.equal((await a.request.get(base+'/api/lms/push')).status(),200);assert.equal((await g.request.get(base+'/api/lms/push')).status(),401);await submit(a,'message-send',{title:'CI private message',body:'Synthetic private notice',priority:'important',group:'',student:sid},'Voye notifikasyon')
 await nav(p,'/app/lms?tab=notifications');await check(p,'CI private message')
 const notices=await p.request.get(base+'/api/lms/notifications');assert.equal(notices.status(),200);assert.match(notices.headers()['cache-control'],/no-store/)
 for(let i=0;i<8;i++){await nav(p,'/app/espace-eleve/'+i);const answers=JSON.parse(db("SELECT jsonb_agg((q->>'answer')::int ORDER BY ord) FROM academy_private.lms_courses c CROSS JOIN LATERAL jsonb_array_elements(c.published->'questions') WITH ORDINALITY x(q,ord) WHERE source_key='level-"+i+"'"));await p.locator('fieldset').first().waitFor();for(let j=0;j<answers.length;j++)await p.locator('fieldset').nth(j).locator('input[type=radio]').nth(answers[j]).check();await p.getByRole('button',{name:'Verifye repons mwen'}).click();await check(p,'valide sou kont ou')}
 assert.equal(db("SELECT count(*) FROM academy_private.academy_progress WHERE student_id='"+sid+"'"),'8')
 await nav(p,'/app/lms?tab=exam');await p.getByRole('button',{name:'Kòmanse gwo egzamen'}).click();await p.locator('fieldset').first().waitFor();const answers=JSON.parse(db("SELECT jsonb_agg((q->>'answer')::int ORDER BY ord) FROM academy_private.lms_exams e CROSS JOIN LATERAL jsonb_array_elements(e.questions) WITH ORDINALITY x(q,ord) WHERE e.student_id='"+sid+"' AND e.status='started'"));assert.equal(answers.length,32)
 for(let i=0;i<answers.length;i++)await p.locator('fieldset').nth(i).locator('input[type=radio]').nth(answers[i]).check();await p.getByRole('button',{name:'Soumèt repons yo'}).click();await check(p,'An atant validasyon admin')
 await nav(a,'/academy-portal?tab=exams');await submit(a,'approve',{note:'Synthetic review confirmed',practical:'90',identity:true},'Valide epi bay sètifika')
 const cert=db("SELECT certificate_id FROM academy_private.lms_exams WHERE student_id='"+sid+"' AND status='approved'");assert.match(cert,/^[a-f0-9-]{36}$/)
 await nav(p,'/app/lms/certificate/'+cert);await check(p,'Sètifika reyisit');await check(p,'CI Mango');await nav(g,'/certificat/'+cert);await check(g,'Sètifika aktif');assert.ok(!(await g.locator('body').innerText()).includes('CI Mango'))
 const denied=await nav(g,'/app/lms/certificate/'+cert);assert.equal(denied.status(),404);assert.ok(!(await g.locator('body').innerText()).includes('CI Mango'))
 await nav(g,'/app/pin-bliye');await g.locator('#recover-alias').fill('CI Mango');await g.locator('[name=accept]').check();await g.getByRole('button',{name:'Voye demann bay administratè'}).click();await check(g,'Demann an anrejistre')
 await nav(a,'/academy-portal?tab=recovery');await a.locator('select[name=id]').selectOption(sid);const recovery=a.locator('form').filter({has:a.locator('input[name=request]')});await recovery.locator('[name=confirm]').check();await recovery.getByRole('button',{name:'Jenere PIN epi fèmen demann'}).click();await check(a,'ansyen PIN ak sesyon yo anile');const newPin=(await a.locator('[role=status] code').first().innerText()).replace(/\s/g,'');assert.match(newPin,/^\d{12}$/);assert.notEqual(newPin,pin)
 assert.equal((await p.request.get(base+'/api/lms/notifications')).status(),401)
 await login(p,'/app/espace-eleve',newPin);await check(p,'Sant aprantisaj');assert.equal(db("SELECT count(*) FROM academy_private.academy_progress WHERE student_id='"+sid+"'"),'8')
 await nav(a,'/academy-portal?tab=exams');await submit(a,'revoke',{note:'Synthetic revocation test'},'Retire sètifika');await nav(g,'/certificat/'+cert);await check(g,'Sètifika retire')
 await nav(p,'/app/academy/0');await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await student.setOffline(true);await nav(p,'/app/espace-eleve');await check(p,'Akademi an san entènèt');assert.ok(!(await p.locator('body').innerText()).includes('CI Mango'));await student.setOffline(false)
 console.log('E2E PASS: registration, login, promotion, calendar, private notification, eight levels, exam, certificate, privacy, recovery, revocation, offline.')
}finally{await browser.close()}
