import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {setup} from '../scripts/browser-fixture.mjs';
const live=!!process.env.PRACTICE_LIVE_ORIGIN;
const output='evidence/dynamic-maximum';await mkdir(output,{recursive:true});
const cases=[['current',null,2380,{width:768,height:1024}],['current',null,2380,{width:1024,height:768}],
 ['full',Array.from({length:11},(_,i)=>'M'+(i+1)),3700,{width:1024,height:768}],['alternative',['M7','M11'],510,{width:768,height:1024}]];
for(const [label,missions,maximum,viewport]of cases)test(`Practice dynamic maximum ${label} ${viewport.width}x${viewport.height}: memory draft, Home, signature, simulated submit and reset`,{skip:live&&label!=='current',timeout:45000},async()=>{
 const h=await setup({viewport});try{
  if(missions)await h.page.evaluate(ids=>{practiceRuntime.config.competition.settings.enabledMissions=ids;},missions);
  assert.match(await h.page.title(),/V1\.0\.1/);
  await h.login('rma','1234');await h.next();await h.open();
  await h.frame().locator('.mission-m7').click();await h.frame().locator('[data-m7-tire-count="1"]').click();await h.frame().locator('#dashboardMissionBack').click();await h.frame().locator('[data-dashboard-view="summary"]').click();
  const total=h.frame().locator('#summaryScoreTotal'),expected=`50 / ${maximum} pts`;
  assert.equal(await total.innerText(),expected,'new Summary receives the projected configuration maximum');
  await h.frame().locator('[data-dashboard-view="main"]').click();await h.frame().locator('#dashboardHomeBtn').click();await h.frame().locator('#teamPage').waitFor({state:'visible'});
  const draft=await h.page.evaluate(()=>[...practiceRuntime.drafts.values()][0]);assert(draft);assert.equal(JSON.stringify(draft.payload).includes('summaryMaximumContext'),false);
  const marker=await h.page.evaluate(()=>{const s=practiceRuntime.storage;for(let i=0;i<s.length;i++){const key=s.key(i);if(key.startsWith('r4m-advanced:scoring-draft:'))return JSON.parse(s.getItem(key)).summaryMaximumContext;}return null;});assert.equal(marker.maximum,maximum);
  await h.open();await h.frame().locator('[data-dashboard-view="summary"]').click();assert.equal(await total.innerText(),expected,'new draft is not misclassified as unknown historical context');
  await h.frame().locator('#summarySignatureCanvas').click();const canvas=h.frame().locator('#largeSignatureDialog canvas');await canvas.waitFor({state:'visible'});const box=await canvas.boundingBox();await h.page.mouse.move(box.x+25,box.y+25);await h.page.mouse.down();await h.page.mouse.move(box.x+95,box.y+65,{steps:6});await h.page.mouse.up();await h.frame().locator('#largeSignatureDialog [data-ok]').click();assert.equal(await total.innerText(),expected,'signature does not discard display provenance');
  const geometry=await h.frame().evaluate(()=>{const e=document.querySelector('#summaryScoreBody');return{width:innerWidth,documentWidth:document.documentElement.scrollWidth,height:innerHeight,documentHeight:document.documentElement.scrollHeight,bodyHeight:e.clientHeight,bodyScroll:e.scrollHeight,rectangles:['summarySignatureBox','dashboardSubmitButton','dashboardNavigation'].map(id=>document.getElementById(id).getBoundingClientRect().toJSON())};});assert(geometry.documentWidth<=geometry.width&&geometry.documentHeight<=geometry.height);assert(geometry.bodyScroll<=geometry.bodyHeight+1,'Summary remains non-scrolling');for(const r of geometry.rectangles)assert(r.top>=-1&&r.bottom<=geometry.height+1&&r.right<=geometry.width+1);
  await h.page.screenshot({path:`${output}/${live?'live':'local'}-${label}-${viewport.width}x${viewport.height}.png`});
  await h.frame().locator('#dashboardSubmitButton').click();await h.frame().locator('#teamPage').waitFor({state:'visible'});
  const result=await h.page.evaluate(()=>({history:practiceRuntime.history,results:[...practiceRuntime.results.values()]}));assert.equal(result.history.length,1);assert.equal(result.results[0].payload.totalScore,50);assert.equal(result.results[0].payload.calculated.maxTotalScore,3700);assert.equal(JSON.stringify(result).includes('summaryMaximumContext'),false);assert.match(await h.frame().locator(`tr[data-r4m-team-id="${result.results[0].teamId}"]`).innerText(),/50/);
  await h.page.locator('#practiceTools').click();await h.page.locator('#confirmReset').click();await h.page.frameLocator('iframe').locator('#login-id').waitFor();assert.deepEqual(await h.page.evaluate(()=>({results:practiceRuntime.results.size,drafts:practiceRuntime.drafts.size,session:practiceRuntime.session,teams:practiceRuntime.config.teams.length,judges:practiceRuntime.config.judges.length})),{results:0,drafts:0,session:null,teams:86,judges:8});
  assert.deepEqual(h.errors,[]);assert.deepEqual(h.violations,[]);assert.deepEqual(await h.context.cookies(),[]);assert(h.requests.every(r=>r.method==='GET'&&!new URL(r.url).pathname.includes('/api/')),'no network writes or production API calls');
 }finally{await h.close();}
});
test('both generated Summary renderers call the accepted display helper; vendor source and display context stay separate',async()=>{
 const build=process.env.PRACTICE_BUILD_DIRECTORY||'local-build';const source=await readFile(new URL('../'+build+'/vendor/accepted/r4m-advanced/judge/app.js',import.meta.url),'utf8');
 assert.equal((source.match(/\$\('summaryScoreTotal'\)\.textContent = summaryScoreText\(/g)||[]).length,2);assert(!source.includes('${result.totalScore} / ${MAX_TOTAL_SCORE} pts'));assert(source.includes('const localStorage=practiceStorage,sessionStorage=practiceStorage'));
});

test('Practice denominator remains tab-local; refresh clears drafts and signatures without browser storage',{timeout:30000},async()=>{
 const a=await setup(),b=await a.newTab();try{
  await a.login('rma','1234');await a.next();await a.open();await a.frame().locator('.mission-m7').click();await a.frame().locator('[data-m7-tire-count="1"]').click();await a.frame().locator('#dashboardMissionBack').click();await a.frame().locator('[data-dashboard-view="summary"]').click();assert.equal(await a.frame().locator('#summaryScoreTotal').innerText(),'50 / 2380 pts');
  await b.login('rma','1234');await b.next();await b.open();await b.frame().locator('[data-dashboard-view="summary"]').click();assert.equal(await b.frame().locator('#summaryScoreTotal').innerText(),'0 / 2380 pts');
  await a.frame().locator('[data-dashboard-view="main"]').click();await a.frame().locator('#dashboardHomeBtn').click();await a.frame().locator('#teamPage').waitFor({state:'visible'});assert.equal(await a.page.evaluate(()=>practiceRuntime.drafts.size),1);
  await a.page.reload();await a.page.frameLocator('iframe').locator('#login-id').waitFor();assert.deepEqual(await a.page.evaluate(()=>({session:practiceRuntime.session,drafts:practiceRuntime.drafts.size,results:practiceRuntime.results.size,storage:practiceRuntime.storage.length})),{session:null,drafts:0,results:0,storage:0});
  assert.equal(await b.frame().locator('#summaryScoreTotal').innerText(),'0 / 2380 pts');assert.deepEqual(a.errors,[]);assert.deepEqual(a.violations,[]);assert.deepEqual(b.errors,[]);assert.deepEqual(b.violations,[]);assert.deepEqual(await a.context.cookies(),[]);
 }finally{await b.close();await a.close();}
});
