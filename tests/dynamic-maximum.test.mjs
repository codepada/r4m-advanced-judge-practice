import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {maximumScoreAuthority as authority} from '../practice/maximum-metadata.js';
import {practiceCompetitionProjection} from '../practice/maximum-projection.js';
import {activeMaximumScoreContext,resumedMaximumScoreContext,summaryMaximumScoreText} from '../practice/maximum-score.js';
import {MISSION_MAX} from '../vendor/accepted/r4m-advanced/scoring.js';
import {PracticeRuntime} from '../practice/runtime.js';
const config=JSON.parse(readFileSync(new URL('../practice/synthetic-config.json',import.meta.url)));
test('Practice uses generated Desktop release authority and exact shared display helper, with accepted scorer parity',()=>{
 assert.equal(authority.source.commit,'452b800c3554d8c1a10db3ad4a6d4541710e3feb');assert.equal(authority.fullRuleMaximum,3700);assert.deepEqual(authority.missionMaximums,MISSION_MAX);
 assert.equal(createHash('sha256').update(readFileSync(new URL('../practice/maximum-score.js',import.meta.url))).digest('hex'),authority.source.displayHelperSha256);
});
test('Practice current/full/alternative configuration uses authoritative IDs, duplicate normalization and unchanged fallback',()=>{
 const c=config.competition,project=ids=>practiceCompetitionProjection({...c,settings:{...c.settings,enabledMissions:ids}}).scoreMaximum;
 assert.equal(project(c.settings.enabledMissions).enabledMissionMaximum,2380);assert.equal(project(Object.keys(MISSION_MAX)).enabledMissionMaximum,3700);assert.equal(project(['M7','M11']).enabledMissionMaximum,510);assert.equal(project(['M7','M7']).enabledMissionMaximum,300);
 for(const value of [undefined,[],['INVALID']])assert.equal(project(value).enabledMissionMaximum,3700);
 assert.equal(project(['M7','INVALID']).enabledMissionMaximum,300);
});
test('Practice new and resumed display context is tab/session/reset bound without entering scoring payloads',()=>{
 const c=practiceCompetitionProjection(config.competition),actor={userId:'practice-j',sessionId:'practice-s',resetGeneration:'1'},context=activeMaximumScoreContext(c,'practice-t',actor);
 assert.equal(summaryMaximumScoreText(50,{competition:c,teamId:'practice-t',context}),'50 / 2380 pts');
 const record={competitionId:c.id,teamId:'practice-t',judgeUserId:actor.userId,summaryMaximumContext:context};
 assert.deepEqual(resumedMaximumScoreContext(c,'practice-t',record,'synced',actor),context);
 assert.equal(resumedMaximumScoreContext(c,'practice-t',record,'conflict',actor),null);assert.equal(resumedMaximumScoreContext(c,'practice-t',record,'synced',{...actor,resetGeneration:'2'}),null);
 assert.equal(summaryMaximumScoreText(50,{competition:c,teamId:'practice-t',context,historical:true}),'50 pts');
});
test('all eight Judge IDs use 1234 and retain 86 synthetic teams, exact areas and maximum metadata on both read paths',async()=>{
 const before=JSON.stringify(config);let teams=0;
 for(const [i,j]of config.judges.entries()){
  const r=new PracticeRuntime(config);await assert.rejects(r.request('/api/auth/login',{method:'POST',body:{judgeId:j.judgeId,pin:'PRACTICE'}}),/INVALID_CREDENTIALS/);
  await r.request('/api/auth/login',{method:'POST',body:{judgeId:j.judgeId,pin:'1234'}});
  const competition=(await r.request('/api/competitions'))[0];assert.equal(competition.scoreMaximum.enabledMissionMaximum,2380);
  const roster=await r.request('/api/judge/roster?assignmentId='+r.assignment().id);assert.deepEqual(roster.competition.scoreMaximum,competition.scoreMaximum);assert.equal(roster.teams.length,i<6?11:10);teams+=roster.teams.length;assert(roster.teams.every(t=>t.name.startsWith('Fictional ')&&t.metadata.schoolName.startsWith('โรงเรียนสมมติ')));assert.equal(r.drafts.size,0);assert.equal(r.results.size,0);
 }
 assert.equal(teams,86);assert.equal(JSON.stringify(config),before);
});
