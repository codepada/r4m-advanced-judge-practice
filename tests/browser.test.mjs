import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {setup} from '../scripts/browser-fixture.mjs';
import {calculateScore} from '../vendor/accepted/r4m-advanced/scoring.js';
import {practicePassword} from '../practice/settings.js';
const out='evidence/browser';await mkdir(out,{recursive:true});const measurements=[];
const state=h=>h.frame().evaluate(()=>window.__practiceInspect());
const inspectRuntime=h=>h.page.evaluate(()=>({results:[...practiceRuntime.results.values()],history:practiceRuntime.history,drafts:[...practiceRuntime.drafts.values()],storageLength:practiceRuntime.storage.length,calls:practiceRuntime.calls,session:practiceRuntime.session,generation:practiceRuntime.generation}));
async function shot(h,name){await h.page.screenshot({path:`${out}/${name}.png`});}
function clean(h){assert.deepEqual(h.errors,[],'No browser exceptions');assert.deepEqual(h.violations,[],'No missing assets, network API or foreign-origin requests');}
async function allPass(h){await h.frame().locator('[data-dashboard-view="lottery"]').click();for(let i=0;i<9;i++)await h.frame().locator(`[data-car-index="${i}"][data-car-check="PASS"]`).click();}
async function main(h){await h.frame().locator('[data-dashboard-view="main"]').click();}
let signatureSequence=0;
async function sign(h){
 await h.frame().locator('#summarySignatureCanvas').click();const canvas=h.frame().locator('#largeSignatureDialog canvas');await canvas.waitFor({state:'visible'});const b=await canvas.boundingBox(),offset=++signatureSequence%12;assert(b.width>44&&b.height>44);await h.page.mouse.move(b.x+30,b.y+30+offset);await h.page.mouse.down();await h.page.mouse.move(b.x+90+offset,b.y+60,{steps:6});await h.page.mouse.up();return canvas;
}
async function finishSign(h){await h.frame().locator('#largeSignatureDialog [data-ok]').click();}
async function measure(h,name,selectors){
 const m=await h.frame().evaluate(({name,selectors})=>({name,width:innerWidth,height:innerHeight,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,clientHeight:document.documentElement.clientHeight,scrollHeight:document.documentElement.scrollHeight,elements:selectors.map(s=>{const el=document.querySelector(s);if(!el)return{s,missing:true};const b=el.getBoundingClientRect(),c=getComputedStyle(el);return{s,x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom,right:b.right,overflowY:c.overflowY,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,centerHit:el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))};})}),{name,selectors});
 assert(m.scrollWidth<=m.clientWidth,`${name}: no horizontal overflow`);assert(m.scrollHeight<=m.clientHeight,`${name}: viewport locked`);
 for(const e of m.elements){assert(!e.missing,`${name}: ${e.s}`);assert(e.x>=-1&&e.y>=-1&&e.right<=m.width+1&&e.bottom<=m.height+1,`${name}: ${e.s} in viewport`);assert(e.centerHit,`${name}: ${e.s} center hit`);}
 measurements.push(m);return m;
}
for(const [i,id] of ['rma','rmb','rmc','rmd','rme','rmf','rmg','rmh'].entries())test(`practice login ${id}: exact area/roster; no credential flash`,{timeout:20000},async()=>{
 const h=await setup({inspect:true});try{
  await h.context.addInitScript(()=>{window.flash=false;new MutationObserver(()=>{const e=document.getElementById('loginPage');if(e&&!e.hidden&&e.getClientRects().length)window.flash=true;}).observe(document,{subtree:true,attributes:true,childList:true});});
  assert.equal(practicePassword,'1234');
  for(const wrong of ['PRACTICE','WRONG']){await h.frame().locator('#login-id').fill(id);await h.frame().locator('#login-pin').fill(wrong);await h.frame().locator('#login').click();await h.frame().locator('#login-error').filter({hasText:'INVALID_CREDENTIALS'}).waitFor();}
  await h.login(id,'1234');assert.equal(await h.frame().evaluate(()=>window.flash),false);assert.equal(await h.frame().locator('.judge-assignment-panel img[alt="R4M"]').count(),1);await h.next();
  const rows=h.frame().locator('tbody tr');assert.equal(await rows.count(),i<6?11:10);assert.match(await h.frame().locator('#competitionArea').innerText(),new RegExp('Assigned Area: '+String.fromCharCode(65+i)));assert.equal(await h.frame().locator('thead').innerText().then(s=>s.includes('Team Number')),false);
  clean(h);
 }finally{await h.close();}
});

for(const [width,height] of [[768,1024],[1024,768],[820,1180],[1180,820],[834,1194],[1194,834]])test(`accepted UI scoring/submission ${width}x${height}`,{timeout:45000},async()=>{
 const tag=`${width}x${height}`,h=await setup({viewport:{width,height},inspect:true});try{
  await shot(h,tag+'-login');await h.login();await shot(h,tag+'-assignment');await h.next();await shot(h,tag+'-teams');await h.open();
  assert.equal(await h.frame().locator('#missionGrid .mission-card').count(),5);for(const m of ['m2','m4','m7','m9','m11'])assert.equal(await h.frame().locator('#missionGrid .mission-'+m).count(),1);
  assert.equal(await h.frame().locator('[data-dashboard-view="inspection"]').isVisible(),false);assert.equal(await h.frame().locator('#backBtn').isVisible(),false);
  await measure(h,tag+'-main',['#dashboardHomeBtn','#dashboardSubmitButton','[data-dashboard-view="summary"]']);await shot(h,tag+'-main');
  await allPass(h);assert.deepEqual((await state(h)).checks,Array(9).fill('PASS'));await measure(h,tag+'-lottery',['[data-dashboard-view="main"]','#dashboardSubmitButton']);await shot(h,tag+'-lottery');
  await main(h);await h.frame().locator('.mission-m2').click();await h.frame().locator('[data-m2-choice="red2FCount"][data-m2-value="3"]').click();await h.frame().locator('[data-m2-choice="green3FCount"][data-m2-value="3"]').click();await h.frame().locator('[data-m2-choice="blue4FCount"][data-m2-value="3"]').click();assert.equal((await state(h)).total,1500);await h.frame().locator('#dashboardMissionBack').click();
  await h.frame().locator('.mission-m4').click();for(const [key,v] of [['vehicleCount',2],['vehicle1BlackPassengers',4],['vehicle1WhitePassengers',0],['vehicle2BlackPassengers',0],['vehicle2WhitePassengers',4]])await h.frame().locator(`[data-m4-choice="${key}"][data-m4-value="${v}"]`).click();await h.frame().locator('#dashboardMissionBack').click();
  for(const [mission,attr,value] of [['m7','m7-tire-count',5],['m9','m9-paper-count',5],['m11','m11-bike-count',6]]){await h.frame().locator('.mission-'+mission).click();await h.frame().locator(`[data-${attr}="${value}"]`).click();await h.frame().locator('#dashboardMissionBack').click();}
  const scored=await state(h);assert.equal(scored.total,calculateScore(scored.raw).totalScore);for(const m of ['M2','M4','M7','M9','M11'])assert(Number(await h.frame().locator('.mission-'+m.toLowerCase()).getAttribute('data-score'))>0);
  await h.frame().locator('[data-dashboard-view="summary"]').click();const summary=await measure(h,tag+'-summary',['#summarySignatureCanvas','#dashboardSubmitButton','#summaryTimeMinutes','#summaryScoreBody']);const grid=summary.elements.find(e=>e.s==='#summaryScoreBody');assert(grid.scrollHeight<=grid.clientHeight,'Summary score grid has no internal scrolling');
  assert.equal(await h.frame().locator('#dashboardSubmitButton').isDisabled(),true);assert.equal(await h.frame().locator('#dashboardSummaryView').innerText().then(t=>t.includes('Not measured')),true);await shot(h,tag+'-summary');
  await sign(h);await shot(h,tag+'-signature');await finishSign(h);assert.equal(await h.frame().locator('#dashboardSubmitButton').isDisabled(),false);
  const saved=await state(h);await h.frame().locator('#dashboardSubmitButton').click();await h.frame().locator('#teamPage').waitFor({state:'visible'});await shot(h,tag+'-completion');
  const r=await inspectRuntime(h);assert.equal(r.results.length,1);assert.equal(r.history.length,1);assert.equal(r.results[0].payload.totalScore,calculateScore(saved.raw).totalScore);assert.equal(r.results[0].payload.rawInput.totalRobotWeight,null);assert.match(await h.frame().locator('#teamCounts').innerText(),/Submitted 1/);
  assert.equal(await h.page.locator('#practiceTools').isVisible(),true);clean(h);
 }finally{await h.close();await writeFile('evidence/browser-measurements.json',JSON.stringify(measurements,null,2));}
});

test('Option B explicit zero, Home/re-entry persistence, review navigation and fresh-signature correction',{timeout:45000},async()=>{
 const h=await setup({inspect:true});try{await h.login();await h.next();await h.open();await allPass(h);await main(h);await h.frame().locator('.mission-m2').click();await h.frame().locator('[data-m2-choice="red2FCount"][data-m2-value="1"]').click();await h.frame().locator('#dashboardMissionBack').click();await h.frame().locator('[data-dashboard-view="summary"]').click();await sign(h);await finishSign(h);await h.frame().locator('#dashboardSubmitButton').click();await h.frame().locator('#teamPage').waitFor({state:'visible'});
  const before=await inspectRuntime(h);await h.frame().getByRole('button',{name:'Edit',exact:true}).click();await h.frame().locator('#scoringPage').waitFor({state:'visible'});assert.equal((await state(h)).raw.studentSignature,null);
  await h.frame().locator('[data-dashboard-view="lottery"]').click();await h.frame().locator('[data-car-index="0"][data-car-check="FAIL"]').click();assert.equal((await state(h)).total,100);assert.deepEqual((await state(h)).review,['red2FCount']);assert.equal(await h.frame().locator('#dashboardSubmitButton').isDisabled(),true);
  await h.frame().locator('#dashboardHomeBtn').click();await h.frame().locator('#teamPage').waitFor({state:'visible'});await h.frame().getByRole('button',{name:'Edit',exact:true}).click();await h.frame().locator('#scoringPage').waitFor({state:'visible'});assert.deepEqual((await state(h)).review,['red2FCount']);
  await h.frame().locator('#reviewM2Button').click();assert.equal((await state(h)).total,100);assert.equal((await state(h)).view,'m2');await h.frame().locator('[data-m2-choice="red2FCount"][data-m2-value="0"]').click();assert.equal((await state(h)).total,0);assert.deepEqual((await state(h)).review,[]);
  await h.frame().locator('#dashboardMissionBack').click();await h.frame().locator('[data-dashboard-view="summary"]').click();await sign(h);await finishSign(h);await h.frame().locator('#dashboardSubmitButton').click();await h.frame().locator('#teamPage').waitFor({state:'visible'});
  const after=await inspectRuntime(h);assert.equal(after.history.length,2);assert.equal(after.results[0].payload.totalScore,0);assert.deepEqual(after.history[0],before.history[0]);clean(h);
 }finally{await h.close();}
});

test('independent tabs, internal navigation, reload and confirmed Reset Practice',{timeout:30000},async()=>{
 const a=await setup({inspect:true}),b=await a.newTab();try{await a.login();await a.next();await a.open();await allPass(a);await main(a);await a.frame().locator('.mission-m7').click();await a.frame().locator('[data-m7-tire-count="2"]').click();await a.frame().locator('#dashboardMissionBack').click();assert.equal((await state(a)).total,100);await a.frame().locator('#dashboardHomeBtn').click();await a.open();assert.equal((await state(a)).total,100);
  await b.login();await b.next();await b.open();assert.equal((await state(b)).total,0);
  await a.page.locator('#practiceTools').click();await a.page.locator('#cancelReset').click();assert.equal((await state(a)).total,100);
  const generation=(await inspectRuntime(a)).generation;await a.page.locator('#practiceTools').click();await a.page.locator('#confirmReset').click();await a.page.frameLocator('iframe').locator('#login-id').waitFor();assert.equal((await inspectRuntime(a)).generation,generation+1);assert.equal((await state(b)).total,0);
  await a.login();await a.next();await a.open();assert.equal((await state(a)).total,0);await a.page.reload();await a.page.frameLocator('iframe').locator('#login-id').waitFor();assert.equal((await inspectRuntime(a)).session,null);assert.equal((await inspectRuntime(a)).results.length,0);assert.equal((await inspectRuntime(a)).drafts.length,0);assert.deepEqual(await a.context.cookies(),[]);assert.deepEqual(await b.context.cookies(),[]);clean(a);clean(b);
 }finally{await b.close();await a.close();}
});

test('lost COMMIT response replays exact identity without duplicate practice results',{timeout:20000},async()=>{
 const h=await setup({inspect:true});try{await h.login();await h.next();await h.open();await h.frame().locator('[data-dashboard-view="summary"]').click();await sign(h);await finishSign(h);
  await h.page.evaluate(()=>{const runtime=practiceRuntime,request=runtime.request.bind(runtime);let lost=false;runtime.request=async(path,options)=>{const result=await request(path,options);if(path==='/api/submissions'&&options?.method==='POST'&&!lost){lost=true;throw new Error('SIMULATED_LOST_COMMIT_RESPONSE');}return result;};});
  await h.frame().locator('#dashboardSubmitButton').click();await h.frame().locator('#teamPage').waitFor({state:'visible'});const r=await inspectRuntime(h);assert.equal(r.history.length,1);assert.equal(r.results.length,1);assert.equal(r.calls.filter(c=>c.path==='/api/submissions'&&c.method==='POST').length,2);clean(h);
 }finally{await h.close();}
});

test('assignment loading failure uses Retry and retains session; no second login form',{timeout:20000},async()=>{
 const h=await setup({inspect:true});try{
  await h.page.evaluate(()=>{const runtime=practiceRuntime,request=runtime.request.bind(runtime);let reads=0;runtime.request=async(path,options)=>{if(path==='/api/assignments'&&++reads===2){await new Promise(r=>setTimeout(r,150));throw new Error('SIMULATED_ASSIGNMENT_UNAVAILABLE');}return request(path,options);};});
  await h.frame().locator('#login-id').fill('rma');await h.frame().locator('#login-pin').fill(practicePassword);await h.frame().locator('#login').click();await h.page.frameLocator('iframe').locator('#initializationRetry').waitFor({state:'visible'});assert.equal(await h.frame().locator('#loginPage').isVisible(),false);await h.frame().locator('#initializationRetry').click();await h.frame().locator('.judge-assignment-next').waitFor();const r=await inspectRuntime(h);assert.equal(r.calls.filter(c=>c.path==='/api/auth/login').length,1);clean(h);
 }finally{await h.close();}
});

test('project-subpath PDF.js lazy module and worker load only on existing optional manual hook',{timeout:30000},async()=>{
 const h=await setup({inspect:true});try{await h.login();await h.next();await h.open();assert.equal(h.requests.filter(r=>r.url.includes('/pdfjs/')).length,0);await h.frame().evaluate(()=>window.__practiceOpenInfo());await h.frame().locator('#ruleInfoPages canvas').first().waitFor({state:'visible'});assert(h.requests.some(r=>r.url.includes('pdf.worker.mjs')));assert(h.requests.some(r=>r.url.includes('/info/r4m.pdf')));await h.frame().evaluate(()=>window.__practiceCloseInfo());clean(h);
 }finally{await h.close();}
});

test('portrait/landscape transitions retain scoring and signature controls without viewport overflow',{timeout:20000},async()=>{
 const h=await setup({inspect:true});try{await h.login();await h.next();await h.open();for(const [width,height] of [[1024,768],[820,1180],[1180,820],[768,1024]]){await h.page.setViewportSize({width,height});await h.frame().locator('[data-dashboard-view="summary"]').click();await measure(h,`rotation-${width}x${height}`,['#summarySignatureCanvas','#dashboardSubmitButton','#summaryTimeMinutes']);await main(h);}clean(h);
 }finally{await h.close();}
});

for(const viewport of [{width:768,height:1024},{width:1024,height:768}])test(`long School/Team names retain two-line wrap and touch disclosure ${viewport.width}x${viewport.height}`,{timeout:15000},async()=>{
 const h=await setup({viewport,inspect:true});try{
  await h.page.evaluate(()=>{const t=practiceRuntime.config.teams[0];t.name='Fictional training team with an intentionally very long name '.repeat(8);t.metadata.schoolName='โรงเรียนสมมติสำหรับตรวจสอบการแสดงชื่อเต็มด้วยการแตะ '.repeat(10);});
  await h.login();await h.next();await h.open();const cell=h.frame().locator('.team-name-cell[role="button"]');await cell.waitFor();const full=await h.frame().locator('#teamName').innerText();const geometry=await h.frame().locator('#teamName').evaluate(el=>({height:el.clientHeight,lineHeight:parseFloat(getComputedStyle(el).lineHeight)}));assert(geometry.height<=geometry.lineHeight*2+2);
  await cell.tap();await h.frame().locator('.team-name-disclosure').waitFor({state:'visible'});assert((await h.frame().locator('.team-name-disclosure').innerText()).includes(full));await shot(h,`${viewport.width}x${viewport.height}-full-name`);clean(h);
 }finally{await h.close();}
});

test('Logout returns directly to usable GreenMech Login; another Judge can practice',{timeout:15000},async()=>{const h=await setup({inspect:true});try{await h.login();await h.next();await h.frame().locator('#logoutBtn').click();await h.page.frameLocator('iframe').locator('#login-id').waitFor();assert.equal(await h.frame().locator('#login').innerText(),'SIGN IN');assert.equal(await h.frame().locator('#login-error').innerText(),'');await h.login('rmb');await h.next();assert.match(await h.frame().locator('#competitionArea').innerText(),/Assigned Area: B/);clean(h);}finally{await h.close();}});

test('touch drawing signs the displayed practice score; no real student signature imported',{timeout:15000},async()=>{
 const h=await setup({inspect:true});try{await h.login();await h.next();await h.open();await h.frame().locator('[data-dashboard-view="summary"]').click();await h.frame().locator('#summarySignatureCanvas').tap();const canvas=h.frame().locator('#largeSignatureDialog canvas');await canvas.waitFor({state:'visible'});const b=await canvas.boundingBox(),cdp=await h.context.newCDPSession(h.page);const point=(x,y)=>({x:b.x+x,y:b.y+y,radiusX:2,radiusY:2,force:1,id:0});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(30,30)]});for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(30+i*8,30+i*4)]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await finishSign(h);assert.match((await state(h)).raw.studentSignature,/^data:image\/png;base64,/);assert.equal(await h.frame().locator('#dashboardSubmitButton').isDisabled(),false);clean(h);
 }finally{await h.close();}
});

test('Team List keeps its single internal scroller/sticky header and last team remains selectable',{timeout:15000},async()=>{
 const h=await setup({inspect:true});try{await h.login();await h.next();const metrics=await h.frame().evaluate(()=>{
  const table=document.querySelector('.r4m-advanced-team-table');let scroller=table.parentElement;
  while(scroller&&!(getComputedStyle(scroller).overflowY.match(/auto|scroll/)&&scroller.scrollHeight>scroller.clientHeight))scroller=scroller.parentElement;
  // Accepted CSS owns sticky positioning on TH cells, not the THEAD group.
  if(!scroller)return null;scroller.scrollTop=scroller.scrollHeight;const heads=[...table.querySelectorAll('thead th')],box=scroller.getBoundingClientRect();
  return{docWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,docHeight:document.documentElement.scrollHeight,viewportHeight:innerHeight,headTop:Math.min(...heads.map(h=>h.getBoundingClientRect().top)),headsSticky:heads.every(h=>getComputedStyle(h).position==='sticky'),boxTop:box.top,scrollTop:scroller.scrollTop};
 });assert(metrics,'Existing Team List scroller available');assert(metrics.docWidth<=metrics.viewportWidth&&metrics.docHeight<=metrics.viewportHeight);assert(metrics.scrollTop>0);assert(metrics.headsSticky);assert(metrics.headTop>=metrics.boxTop-1,'sticky header stays within its table');await h.open(10);assert.equal(await h.frame().locator('#seatNumber').innerText(),'RA334');clean(h);
 }finally{await h.close();}
});
