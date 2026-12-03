import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..'),sha=b=>createHash('sha256').update(b).digest('hex');
const inv=JSON.parse(await readFile(resolve(root,'source-inventory.json'),'utf8'));
for(const f of inv)assert.equal(sha(await readFile(resolve(root,f.path))),f.sha256);
const m4=JSON.parse(await readFile(resolve(root,'practice/m4-authority.json')));
assert.equal(m4.scorerSha256,sha(await readFile(resolve(root,'practice/m4-authority/scoring.js'))));
assert.equal(m4.scorerSha256,sha(await readFile(resolve(root,'local-build/vendor/accepted/r4m-advanced/scoring.js'))));
const config=JSON.parse(await readFile(resolve(root,'local-build/practice/synthetic-config.json'),'utf8'));assert.equal(config.synthetic,true);assert(config.teams.every(t=>t.name.startsWith('Fictional ')&&t.metadata.schoolName.startsWith('โรงเรียนสมมติ')));
const build=JSON.parse(await readFile(resolve(root,'local-build/practice/build-contract.json'),'utf8'));assert.equal(build.realSnapshotIncluded,false);
for(const p of ['local-build/vendor/accepted/login.js','local-build/vendor/accepted/r4m-advanced/judge/app.js'])assert(!/\bfetch\s*\(/.test(await readFile(resolve(root,p),'utf8')),p+' has no network transport');
let syntax=0;
async function check(directory){for(const name of await readdir(resolve(root,directory))){if(['evidence','.git','node_modules'].includes(name))continue;const p=directory+'/'+name,s=await stat(resolve(root,p));if(s.isDirectory())await check(p);else{
 assert(!/\.(sqlite|db)(-|$)/.test(name),'No database file');assert(!/^\.env/.test(name),'No environment secret');
 if(['.js','.mjs'].includes(extname(p))){const r=spawnSync(process.execPath,['--check',resolve(root,p)],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);syntax++;}
}}}
await check('practice');await check('scripts');await check('tests');await check('local-build');
const approval=JSON.parse(await readFile(resolve(root,'publication-review.json'),'utf8'));
assert.equal(approval.publicationAuthorized,true);
console.log(JSON.stringify({acceptedSourceHashes:inv.length,calculatorByteParity:true,syntheticBuildOnly:true,apiNetworkTransports:0,syntaxFiles:syntax,publicationGate:approval.hold}));
