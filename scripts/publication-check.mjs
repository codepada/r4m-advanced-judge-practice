import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..');
const config=JSON.parse(await readFile(resolve(root,'practice/synthetic-config.json')));
assert.equal(config.synthetic,true);assert.equal(config.teams.length,86);assert.equal(config.judges.length,8);
assert.deepEqual(config.competition.settings.enabledMissions,['M2','M4','M7','M9','M11']);
assert.equal(config.competition.settings.inspectionEnabled,false);assert.equal(config.competition.settings.judgeXEnabled,false);
assert.deepEqual(config.lottery.order,['RED','GREEN','BLUE','RED','GREEN','BLUE','RED','GREEN','BLUE']);
const all=[];
for(const [i,j] of [...config.judges].sort((a,b)=>a.judgeId.localeCompare(b.judgeId)).entries()){
 assert.equal(j.judgeId,'rm'+String.fromCharCode(97+i));assert.equal(j.teamIds.length,i<6?11:10);
 for(const id of j.teamIds){const t=config.teams.find(t=>t.id===id);assert(t);assert.equal(t.metadata.competitionField,String.fromCharCode(65+i));all.push(id);}
}
assert.equal(new Set(all).size,86);
for(const t of config.teams){assert(t.id.startsWith('practice-'));assert.equal(t.teamNumber,'');assert(t.name.startsWith('Fictional '));assert(t.metadata.schoolName.startsWith('โรงเรียนสมมติ'));assert.equal(t.status,'NOT_STARTED');assert(/^[A-Z]+\d+$/.test(t.metadata.tableNumber));}
assert.equal(new Set(config.teams.map(t=>t.metadata.tableNumber)).size,86);
const source=JSON.parse(await readFile(resolve(root,'source-inventory.json')));
for(const f of source)assert.equal(createHash('sha256').update(await readFile(resolve(root,f.path))).digest('hex'),f.sha256,f.path);
const dirs=process.argv.includes('--public')?['docs']:['local-build'];
let count=0;
async function scan(dir){for(const name of await readdir(resolve(root,dir),{withFileTypes:true})){const p=dir+'/'+name.name;if(name.isDirectory())await scan(p);else{
 assert(!/\.(sqlite|db|log)(-|$)|\.env|private|snapshot|evidence/i.test(p),'Disallowed artifact '+p);
 if(['.js','.json','.html','.css','.txt','.md','.mjs'].includes(extname(p))){const s=await readFile(resolve(root,p),'utf8');assert(!/(?:cmp_|evt_|usr_|ses_|asg_)[0-9a-f]{8}-[0-9a-f-]{27,}|gh[pousr]_[A-Za-z0-9]{20,}|-----BEGIN .*PRIVATE KEY-----/.test(s),'Production identity or secret '+p);}
 count++;
}}}
for(const d of dirs)await scan(d);
if(process.argv.includes('--public')){const c=JSON.parse(await readFile(resolve(root,'docs/practice/build-contract.json')));assert.equal(c.mode,'PUBLIC-PRACTICE');assert.equal(c.publicationApproved,true);assert.equal(c.realSnapshotIncluded,false);}
console.log(JSON.stringify({artifactFiles:count,syntheticTeams:86,judges:8,acceptedHashes:source.length,configuration:'PASS',publicBuild:process.argv.includes('--public')}));
