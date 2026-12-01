import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {setup} from '../scripts/browser-fixture.mjs';
const config=JSON.parse(await readFile(new URL('../practice/synthetic-config.json',import.meta.url)));
test('public roster has fictional names, approved table numbers and exact assignment memberships',()=>{
 assert(config.synthetic);assert.equal(config.teams.length,86);assert.equal(config.judges.length,8);
 for(const t of config.teams){assert(t.name.startsWith('Fictional '));assert(t.metadata.schoolName.startsWith('โรงเรียนสมมติ'));assert.equal(t.teamNumber,'');assert(t.id.startsWith('practice-'));}
 assert.equal(new Set(config.judges.flatMap(j=>j.teamIds)).size,86);
 assert.equal(config.teams.find(t=>t.id===config.judges.find(j=>j.judgeId==='rma').teamIds.at(-1)).metadata.tableNumber,'RA334');
});
test('unmodified published response shows actual roster, fixed lottery, no storage or foreign traffic',{skip:!process.env.PRACTICE_LIVE_ORIGIN,timeout:60000},async()=>{
 for(const j of config.judges){const h=await setup();try{
  await h.login(j.judgeId,'1234');await h.next();
  const actual=await h.page.evaluate(()=>{const r=practiceRuntime,j=r.config.judges.find(j=>j.id===r.user.id);return r.config.teams.filter(t=>j.teamIds.includes(t.id));});
  assert.deepEqual(actual,config.teams.filter(t=>j.teamIds.includes(t.id)));
  assert.equal(await h.frame().locator('tbody tr').count(),j.teamIds.length);
  await h.open();await h.frame().locator('[data-dashboard-view="lottery"]').click();
  assert.deepEqual(await h.page.evaluate(()=>practiceRuntime.config.lottery.order),['RED','GREEN','BLUE','RED','GREEN','BLUE','RED','GREEN','BLUE']);
  assert.deepEqual(h.errors,[]);assert.deepEqual(h.violations,[]);assert.deepEqual(await h.context.cookies(),[]);
  assert(h.requests.every(r=>r.url.startsWith('https://codepada.github.io/r4m-advanced-judge-practice/')&&r.method==='GET'));
 }finally{await h.close();}}
});
