import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {resolve,relative,dirname,extname} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {adaptM4,m4ScoringSource} from './m4-adapter.mjs';
import {adaptDynamicMaximum} from './dynamic-maximum-adapter.mjs';
import {maximumScoreAuthority} from '../practice/maximum-metadata.js';
const root=resolve(import.meta.dirname,'..');
const {version}=JSON.parse(await readFile(resolve(root,'package.json'),'utf8'));
const releaseQuery='practice='+version;
const versioned=p=>p+(p.includes('?')?'&':'?')+releaseQuery;
const base=process.env.PRACTICE_BASE||'/r4m-advanced-judge-practice/';
assert(/^\/[a-zA-Z0-9/_-]*\/$/.test(base)||base==='/');
const publicBuild=process.argv.includes('--public');
if(publicBuild){const approval=JSON.parse(await readFile(resolve(root,'publication-review.json'),'utf8'));assert(approval.publicationAuthorized===true&&approval.assetsAuthorized===true&&approval.privacyGatePassed===true&&approval.hold==='RELEASED','PUBLICATION_HOLD: publication privacy gates must pass');}
const output=resolve(root,publicBuild?'docs':'local-build');
const inventory=JSON.parse(await readFile(resolve(root,'source-inventory.json'),'utf8'));
assert.equal(inventory.length,85,'Unexpected accepted inventory change');
const fixture=JSON.parse(await readFile(resolve(root,'practice/synthetic-config.json'),'utf8'));
assert(fixture.synthetic===true&&fixture.teams.length===86&&fixture.judges.length===8,'Only the approved-shape synthetic fixture may be built');
assert(fixture.teams.every(t=>t.id.startsWith('practice-')&&t.name.startsWith('Fictional ')&&t.metadata.schoolName.startsWith('โรงเรียนสมมติ')&&t.teamNumber===''),'Real roster cannot enter this build; use private portless injection instead');
const sha=b=>createHash('sha256').update(b).digest('hex');
for(const f of inventory){assert(f.path.startsWith('vendor/accepted/')&&!f.path.includes('..'));assert.equal(sha(await readFile(resolve(root,f.path))),f.sha256,`Accepted source drift: ${f.path}`);}
await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
const changes=[];
const bridge=`import {practiceStorage,practiceRequest} from '${base}practice/bridge.js';\nconst localStorage=practiceStorage,sessionStorage=practiceStorage;\n`;
function between(s,start,end,replacement){const a=s.indexOf(start),b=s.indexOf(end,a);assert(a>=0&&b>a,`Missing adaptation boundary ${start}`);return s.slice(0,a)+replacement+s.slice(b);}
function adapt(path,text){
 const original=text;
 if(path==='vendor/accepted/r4m-advanced/scoring.js')text=m4ScoringSource;
 if(path==='vendor/accepted/r4m-advanced/judge/app.js'){
  text=adaptM4(adaptDynamicMaximum(text,base));
  text=between(text,'async function rawApi(', '// Only bootstrap reads', 'async function rawApi(path,options={}) { return practiceRequest(path,options); }\n\n');
  text=between(text,'function expireSessionCookie()', '\nfunction ', 'function expireSessionCookie() {}\n');
  text=text.replaceAll('Saved on this device','Saved in this practice tab').replaceAll('server sync','practice sync').replaceAll('Official Score:','Previous Practice Score:').replaceAll('Submitted successfully','Practice submitted — not official').replaceAll('Submitted already accepted','Practice submission already accepted — not official');
 }
 if(path==='vendor/accepted/login.js')text=between(text,'async function api(', '\nfunction setStatus', 'async function api(path,options={}) { return practiceRequest(path,options); }\n');
 if(extname(path)==='.js' && /\b(localStorage|sessionStorage)\b/.test(text)){
  text=text.replaceAll('globalThis.localStorage','practiceStorage');text=bridge+text;
 } else if(path==='vendor/accepted/login.js')text=bridge+text;
 // Existing root-relative assets/navigation become Pages project-relative; API paths stay in-process.
 if(path.startsWith('vendor/')&&['.js','.css','.html'].includes(extname(path)))text=text.replace(/(["'`])\/(?!api\/|\/)([^"'`\s]*)/g,(all,quote,tail)=>quote+base+'vendor/accepted/'+(tail.startsWith('?')?'index.html'+tail:tail||'index.html'));
 // The injected bridge is already base-aware and is not an accepted-web asset.
 text=text.replaceAll(base+'vendor/accepted/'+base.slice(1)+'practice/bridge.js',base+'practice/bridge.js');
 if(path==='vendor/accepted/index.html')text=text.replace('<h1>JUDGE ID</h1>','<h1>JUDGE ID</h1><p class="muted">Practice only. Use the practice password; never your competition password.</p>');
 if(extname(path)==='.js')text=text.replace(/(from\s*|import\(\s*)(["'])([^"']+\.m?js(?:\?[^"']*)?)\2/g,(all,start,q,url)=>start+q+versioned(url)+q);
 if(extname(path)==='.html')text=text.replace(/(<script\b[^>]*\bsrc=)(["'])([^"']+\.m?js(?:\?[^"']*)?)\2/g,(all,start,q,url)=>start+q+versioned(url)+q);
 if(path==='practice/host.js')text=text.replace("'vendor/accepted/index.html'",JSON.stringify(versioned('vendor/accepted/index.html')));
 if(path==='vendor/accepted/login.js')text=text.replace(/(["'])(\/[^"'\s]*\.html(?:\?[^"'\s]*)?)\1/g,(all,q,url)=>q+versioned(url)+q);
 if(text!==original)changes.push({path,purpose:'Practice transport/storage or base-path adaptation',originalSha256:sha(original),generatedSha256:sha(text)});
 return text;
}
assert.equal(sha(await readFile(resolve(root,'practice/maximum-score.js'))),maximumScoreAuthority.source.displayHelperSha256,'Desktop display helper drift');
const ownFiles=['practice/m4-authority/scoring.js','practice/m4-authority/correction.js','practice/m4-authority.json','practice/maximum-score.js','practice/maximum-metadata.js','practice/maximum-projection.js','practice/host.js','practice/host.css','practice/runtime.js','practice/hash.js','practice/bridge.js','practice/settings.js','practice/synthetic-config.json','THIRD-PARTY-NOTICES.txt','licenses/PDFJS-LICENSE.txt'];
// Explicit paths only: unexpected files, private loaders and tests cannot leak into a build.
for(const p of [...inventory.map(f=>f.path),...ownFiles]){await mkdir(dirname(resolve(output,p)),{recursive:true});let data=await readFile(resolve(root,p));if(['.js','.css','.html'].includes(extname(p)))data=Buffer.from(adapt(p,data.toString()));await writeFile(resolve(output,p),data);}
const entry=(await readFile(resolve(root,'index.html'),'utf8')).replace('./practice/host.js',versioned('./practice/host.js'));
await writeFile(resolve(output,'index.html'),entry);
await writeFile(resolve(output,'practice/build-contract.json'),JSON.stringify({version,maximumAuthorityCommit:maximumScoreAuthority.source.commit,m4AuthorityCommit:JSON.parse(await readFile(resolve(root,'practice/m4-authority.json'),'utf8')).desktopCommit,mode:publicBuild?'PUBLIC-PRACTICE':'LOCAL-ONLY-PRACTICE',base,realSnapshotIncluded:false,publicationApproved:publicBuild})+'\n');
// A non-application marker makes accidental use as an approved deployment explicit.
if(publicBuild)await writeFile(resolve(output,'.nojekyll'),'');
else await writeFile(resolve(output,'LOCAL-ONLY-NOT-APPROVED-FOR-PUBLICATION.txt'),'Synthetic configuration only. Local preview artifact; use the reviewed docs build for publication.\n');
await writeFile(resolve(root,'evidence/build-adaptations.json'),JSON.stringify({base,changes,acceptedFiles:inventory.length,realSnapshotIncluded:false,publicationApproved:publicBuild},null,2)+'\n');
console.log(`${publicBuild?'PUBLIC PRACTICE BUILD':'LOCAL BUILD ONLY'} ${output}; base ${base}; ${inventory.length} accepted sources verified`);
