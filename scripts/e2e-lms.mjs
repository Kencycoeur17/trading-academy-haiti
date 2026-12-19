import {createHmac} from 'node:crypto'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
const {chromium}=createRequire(process.env.PLAYWRIGHT_ENTRY)('playwright')
const base='http://localhost:3000'
const db=(q)=>execFileSync('psql',['-h','127.0.0.1','-U','postgres','-d','academy_ci','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8',env:{...process.env,PGPASSWORD:'academy_ci_only'}}).trim()
const browser=await chromium.launch({headless:true})
const student=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),admin=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true}),anon=await browser.newContext()
const p=await student.newPage(),a=await admin.newPage(),g=await anon.newPage()
for(const page of [p,a,g])page.setDefaultTimeout(20000)
const nav=(page,path)=>page.goto(base+path,{waitUntil:'domcontentloaded'})
const check=(page,text)=>page.getByText(text,{exact:false}).filter({visible:true}).first().waitFor({state:'visible'})
async function viewportCheck(page,label){await page.waitForTimeout(150);const size=await page.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}));assert.ok(size.scroll<=page.viewportSize().width+2&&size.w<=page.viewportSize().width+2,label+' overflow: '+JSON.stringify(size));}
async function alertCheck(page){await page.getByRole('button',{name:'Paramèt alèt'}).click();const dialog=page.getByTestId('alert-settings');await dialog.waitFor({state:'visible'});await page.waitForTimeout(250);const r=await dialog.boundingBox(),v=page.viewportSize();assert.ok(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=v.width+1&&r.y+r.height<=v.height+1,'Alert dialog outside viewport: '+JSON.stringify({r,v}));await dialog.getByRole('button',{name:'Fèmen',exact:true}).click();await dialog.waitFor({state:'hidden'});}
async function responsive(page,paths,widths){for(const width of widths){await page.setViewportSize({width,height:width>700?900:800});for(const path of paths){await nav(page,path);await viewportCheck(page,path+' '+width);if(path.includes('tab=editor')){await page.getByText('+ Nouvo kou',{exact:true}).click();await viewportCheck(page,path+' editor expanded '+width)}if(path.includes('tab=overview')||path==='/app/espace-eleve')await alertCheck(page);}}}
async function login(page,path,code){await nav(page,path);if(path!='/academy-portal')await page.locator('summary').first().click();await page.locator('#academy-code').fill(code);await page.locator('form:has(#academy-code)').getByRole('button',{name:'Konekte',exact:true}).click();await page.locator('#academy-code').waitFor({state:'hidden'})}
async function submit(page,action,fields,label){const form=page.locator('form').filter({has:page.locator('input[name=action][value="'+action+'"]')}).first();for(const [name,value] of Object.entries(fields)){const el=form.locator('[name="'+name+'"]');if(typeof value==='boolean'){if(value)await el.check()}else if(await el.evaluate(e=>e.tagName==='SELECT'))await el.selectOption(value);else await el.fill(value)}await form.locator('input[name=confirm]').check();await form.getByRole('button',{name:label,exact:true}).click();if(action==='approve'){await page.getByRole('link',{name:'Wè sètifika',exact:true}).first().waitFor({state:'visible'})}else if(action==='revoke'){await page.getByText('Retire',{exact:true}).first().waitFor({state:'visible'})}else await check(page,'Chanjman anrejistre.')}
try{
 await nav(g,'/academy-portal');await check(g,'Modpas administratè');assert.equal((await g.request.get(base+'/api/lms/notifications')).status(),401)
 for(const path of ['/api/market','/api/change','/api/lms/catalog','/kaye'])assert.equal((await g.request.get(base+path)).status(),401)
 const pin='082914'
 async function join(page,last,phone){
  await nav(page,'/app/enskripsyon')
  for(const [key,value] of Object.entries({first:'CI',last,phone,email:last.toLowerCase()+'@example.test',pin,repeat:pin}))await page.locator('[name='+key+']').fill(value)
  await page.locator('[name=accept]').check()
  await page.locator('[name=whatsapp]').check()
  await page.getByRole('button',{name:'Kreye kont gratis mwen'}).click()
  await check(page,'Sant aprantisaj')
  db("UPDATE academy_private.academy_students SET alias='CI "+last+"' WHERE phone='+509"+phone+"'")
 }
 await join(p,'Mango','34000001')
 await p.getByRole('button',{name:'Dekonekte',exact:true}).first().click()
 await p.waitForURL(base+'/')
 await nav(p,'/connexion')
 await p.locator('[name=phone]').fill('+509 3400 0001')
 await p.locator('[name=pin]').fill(pin)
 await p.getByRole('button',{name:'Konekte',exact:true}).click()
 await check(p,'Sant aprantisaj')
 await nav(p,'/app/market');const mobile=p.getByRole('navigation',{name:'Navigasyon mobil'});await mobile.getByRole('link',{name:'Kou',exact:true}).click();await check(p,'Akademi an');await viewportCheck(p,'mobile Kou');await p.getByRole('link',{name:/NIVO 0/}).first().click();await check(p,'Eksplikasyon');await mobile.getByRole('link',{name:'Quiz',exact:true}).click();await check(p,'Kesyonè');await p.getByRole('button',{name:'Kòmanse',exact:true}).click();await check(p,'Pratik o aza');await viewportCheck(p,'mobile Quiz');
 await p.route('**/api/lms/catalog',route=>route.abort());await nav(p,'/app/market');await mobile.getByRole('link',{name:'Kou',exact:true}).click();await check(p,'Akademi an');await check(p,'Vèsyon lokal disponib');await mobile.getByRole('link',{name:'Quiz',exact:true}).click();await check(p,'Kesyonè');await check(p,'Vèsyon lokal disponib');await p.unroute('**/api/lms/catalog');await nav(p,'/app/espace-eleve');await check(p,'Sant aprantisaj');
 const sid=db("SELECT id FROM academy_private.academy_students WHERE alias='CI Mango'");assert.match(sid,/^[a-f0-9-]{36}$/)
 const otp=createHmac('sha256',process.env.ACADEMY_PIN_PEPPER).update('member:otp:'+sid+':123456').digest('hex')
 db("UPDATE academy_private.academy_students SET otp_hash='"+otp+"',otp_sent=now() WHERE id='"+sid+"'")
 await p.locator('[name=otp]').fill('123456')
 await p.getByRole('button',{name:'Verifye',exact:true}).click()
 await check(p,'✓ mango@example.test')
 await login(a,'/academy-portal',process.env.ACADEMY_ADMIN_KEY);await check(a,'Bonjou, Administratè.');await alertCheck(a);await alertCheck(p)
 await nav(a,'/academy-portal?tab=students&student='+sid)
 await a.locator('a[href="https://wa.me/50934000001"]').waitFor()
 await p.locator('[name=whatsapp]').uncheck()
 await p.locator('form:has([name=consent]) button').click()
 await check(p,'Anrejistre · Enregistré')
 await a.reload()
 await check(a,'mango@example.test')
 assert.equal(await a.locator('a[href^="https://wa.me/"]').count(),0)
 // Use independent sessions to check message isolation and a shared private response.
 const second=await browser.newContext({viewport:{width:320,height:740}})
 const other=await second.newPage()
 await join(other,'Papay','34000002')
 for(const [page,name] of [[p,'mango'],[other,'papay']]){
   await nav(page,'/app/mesaj?level=1')
   await page.locator('textarea[name=body]').fill('private example '+name)
   await page.getByRole('button',{name:'Voye kesyon an'}).click()
   await check(page,'Mesaj voye.')
   await check(page,'private example '+name)
   await viewportCheck(page,'questions')
 }
 await nav(a,'/academy-portal?tab=help')
 await check(a,'private example papay')
 await check(a,'private example mango')
 await a.getByRole('button',{name:/Chwazi tout sou paj/}).click()
 await a.locator('textarea[name=body]').fill('Shared explanation of market spread')
 await a.locator('[name=confirm]').check()
 await a.getByRole('button',{name:'Voye repons lan'}).click()
 await check(a,'Mesaj voye.')
 await viewportCheck(a,'admin replies')
 for(const [page,hidden] of [[p,'papay'],[other,'mango']]){
   await nav(page,'/app/mesaj?status=done')
   await check(page,'Shared explanation of market spread')
   assert.ok(!(await page.locator('body').innerText()).includes('private example '+hidden))
 }
 await second.close()
 await nav(g,'/app/mesaj')
 await g.waitForURL('**/connexion')
 await nav(p,'/app/espace-eleve')
 console.log('Private support PASS')
 await nav(a,'/academy-portal?tab=groups');await submit(a,'group-create',{name:'CI Promotion',description:'Synthetic',start:'2026-01-01',end:'2027-12-31'},'Kreye pwomosyon')
 const gid=db("SELECT id FROM academy_private.lms_groups WHERE name='CI Promotion'");await a.getByText('CI Mango · San pwomosyon',{exact:true}).click();await submit(a,'assign',{group:gid},'Sove afektasyon')
 await nav(a,'/academy-portal?tab=calendar');await submit(a,'event-create',{title:'CI Workshop',description:'Synthetic workshop',kind:'workshop',group:gid,start:'2026-01-02T10:00',end:'2026-01-02T11:00'},'Ajoute nan kalandriye')
 await nav(p,'/app/lms?tab=calendar');await check(p,'CI Workshop')
 await nav(a,'/academy-portal?tab=notifications');await a.getByRole('button',{name:'Aktive sèvis push akademi an'}).click();await a.getByRole('button',{name:'Dezaktive push akademi an'}).waitFor();assert.equal((await a.request.get(base+'/api/lms/push')).status(),200);assert.equal((await g.request.get(base+'/api/lms/push')).status(),401);await submit(a,'message-send',{title:'CI private message',body:'Synthetic private notice',priority:'important',group:'',student:sid},'Voye notifikasyon')
 await nav(p,'/app/lms?tab=notifications');await check(p,'CI private message')
 const notices=await p.request.get(base+'/api/lms/notifications');assert.equal(notices.status(),200);assert.match(notices.headers()['cache-control'],/no-store/)
 for(let i=0;i<8;i++){await nav(p,'/app/espace-eleve/'+i);const answers=JSON.parse(db("SELECT jsonb_agg((q->>'answer')::int ORDER BY ord) FROM academy_private.lms_courses c CROSS JOIN LATERAL jsonb_array_elements(c.published->'questions') WITH ORDINALITY x(q,ord) WHERE source_key='level-"+i+"'"));await p.locator('fieldset').first().waitFor();for(let j=0;j<answers.length;j++)await p.locator('fieldset').nth(j).locator('input[type=radio]').nth(answers[j]).check();await p.getByRole('button',{name:'Verifye repons mwen'}).click();await check(p,'valide sou kont ou')}
 assert.equal(db("SELECT count(*) FROM academy_private.academy_progress WHERE student_id='"+sid+"'"),'8')
 await nav(p,'/app/espace-eleve')
 await check(p,'1130 XP')
 await nav(p,'/app/lms?tab=exam');await p.getByRole('button',{name:'Kòmanse gwo egzamen'}).click();await p.locator('fieldset').first().waitFor();const answers=JSON.parse(db("SELECT jsonb_agg((q->>'answer')::int ORDER BY ord) FROM academy_private.lms_exams e CROSS JOIN LATERAL jsonb_array_elements(e.questions) WITH ORDINALITY x(q,ord) WHERE e.student_id='"+sid+"' AND e.status='started'"));assert.equal(answers.length,32)
 for(let i=0;i<answers.length;i++)await p.locator('fieldset').nth(i).locator('input[type=radio]').nth(answers[i]).check();await p.getByRole('button',{name:'Soumèt repons yo'}).click();await check(p,'An atant validasyon admin')
 await nav(a,'/academy-portal?tab=exams');await submit(a,'approve',{note:'Synthetic review confirmed',practical:'90',identity:true},'Valide epi bay sètifika')
 const cert=db("SELECT certificate_id FROM academy_private.lms_exams WHERE student_id='"+sid+"' AND status='approved'");assert.match(cert,/^[a-f0-9-]{36}$/)
 await nav(p,'/app/lms/certificate/'+cert);await check(p,'Sètifika reyisit');await check(p,'CI Mango');await nav(g,'/certificat/'+cert);await check(g,'Sètifika aktif');assert.ok(!(await g.locator('body').innerText()).includes('CI Mango'))
 const denied=await nav(g,'/app/lms/certificate/'+cert);assert.ok([200,404].includes(denied.status()));assert.equal(await g.locator('#academy-certificate').count(),0);assert.ok(!(await g.locator('body').innerText()).includes('CI Mango'))
 await nav(g,'/app/pin-bliye');await g.locator('#recover-alias').fill('34000001');await g.locator('[name=accept]').check();await g.getByRole('button',{name:'Voye demann bay administratè'}).click();await check(g,'Demann an anrejistre')
 await nav(a,'/academy-portal?tab=recovery');await a.locator('select[name=id]').selectOption(sid);const recovery=a.locator('form').filter({has:a.locator('input[name=request]')});await recovery.locator('[name=confirm]').check();await recovery.getByRole('button',{name:'Jenere PIN epi fèmen demann'}).click();await check(a,'ansyen PIN ak sesyon yo anile');const newPin=(await a.locator('[role=status] code').first().innerText()).replace(/\s/g,'');assert.match(newPin,/^\d{12}$/);assert.notEqual(newPin,pin)
 assert.equal((await p.request.get(base+'/api/lms/notifications')).status(),401)
 await login(p,'/app/espace-eleve',newPin);await check(p,'Sant aprantisaj');assert.equal(db("SELECT count(*) FROM academy_private.academy_progress WHERE student_id='"+sid+"'"),'8')
 await responsive(a,['overview','students','recovery','learning','editor','groups','calendar','exams','notifications','reports','announcements','settings','audit'].map(tab=>'/academy-portal?tab='+tab),[320,390,768,1280]);await responsive(p,['/app/espace-eleve','/app/lms?tab=overview','/app/lms?tab=calendar','/app/lms?tab=exam','/app/lms?tab=notifications','/app/lms/certificate/'+cert],[320,390,768,1280]);await nav(a,'/academy-portal?tab=exams');await submit(a,'revoke',{note:'Synthetic revocation test'},'Retire sètifika');await nav(g,'/certificat/'+cert);await check(g,'Sètifika retire')
 await nav(p,'/app/academy/0');await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await student.setOffline(true);await nav(p,'/app/espace-eleve');await check(p,'Akademi an san entènèt');assert.ok(!(await p.locator('body').innerText()).includes('CI Mango'));await student.setOffline(false)
 await nav(p,'/kaye')
 await student.setOffline(true)
 await p.locator('#levels').waitFor()
 assert.equal(await p.locator('#levels option').count(),8)
 await p.locator('#language').click()
 await p.locator('#levels').selectOption('5')
 await check(p,'Gestion du risque')
 for(let i=0;i<6;i++){
   await p.locator('#quiz .answer').first().click()
   await p.locator('#quiz .primary').click()
 }
 await check(p,'Résultat ·')
 assert.ok(!(await p.locator('body').innerText()).includes('CI Mango'))
 await student.setOffline(false)
 console.log('Offline notebook PASS')
 console.log('E2E PASS: registration, login, promotion, calendar, private notification, eight levels, exam, certificate, privacy, recovery, revocation, offline.')
}catch(err){console.error('Acceptance check failed at',a.url(),p.url(),g.url());for(const [name,page] of [['admin',a],['student',p],['guest',g]]){console.error(name+' visible alerts:',await page.getByRole('alert').allTextContents().catch(()=>[]));}throw err}finally{await browser.close()}
