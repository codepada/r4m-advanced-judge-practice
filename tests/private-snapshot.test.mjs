import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {privatePracticeConfig} from '../scripts/private-config.mjs';
import {setup} from '../scripts/browser-fixture.mjs';
test('private snapshot local-only mapping: all 86 actual team/school records and eight resolved rosters, no result import',{skip:!process.env.PRACTICE_PRIVATE_SNAPSHOT,timeout:30000},async()=>{
 const snapshot=JSON.parse(await readFile(process.env.PRACTICE_PRIVATE_SNAPSHOT,'utf8')),config=privatePracticeConfig(snapshot);
 assert.equal(config.teams.length,86);assert.equal(config.judges.length,8);
 // Boolean assertions avoid printing actual names on a mismatch. Never take real-data screenshots.
 assert.ok(config.teams.every((t,i)=>t.name===snapshot.teams[i].name&&t.metadata.schoolName===snapshot.teams[i].metadata.schoolName&&t.metadata.tableNumber===snapshot.teams[i].metadata.tableNumber&&t.country===snapshot.teams[i].country));
 for(const j of config.judges){const h=await setup({realSnapshot:config});try{await h.login(j.judgeId);await h.next();assert.equal(await h.frame().locator('tbody tr').count(),j.teamIds.length);const state=await h.page.evaluate(()=>({results:practiceRuntime.results.size,drafts:practiceRuntime.drafts.size,ids:practiceRuntime.assignment().teamIds}));assert.equal(state.results,0);assert.equal(state.drafts,0);assert.ok(JSON.stringify(state.ids)===JSON.stringify(j.teamIds));assert.deepEqual(h.errors,[]);assert.deepEqual(h.violations,[]);}finally{await h.close();}}
});
