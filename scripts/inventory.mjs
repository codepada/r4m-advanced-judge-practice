import {readFile,writeFile,readdir,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..'),sha=b=>createHash('sha256').update(b).digest('hex');
const accepted=JSON.parse(await readFile(resolve(root,'source-inventory.json'),'utf8'));
const sourceByPath=new Map(accepted.map(f=>[f.path,f]));
const generated=new Set(['application-source-inventory.json','proposed-deployment-inventory.json']);
const buildDirectory=process.argv.includes('--public')?'docs':'local-build';
const excluded=new Set(['local-build','evidence','private','node_modules','.git','docs']);
async function list(directory='',isBuild=false){
 const out=[];
 for(const name of await readdir(resolve(root,isBuild?buildDirectory:'',directory))){
  if(!isBuild&&(!directory&&excluded.has(name)||generated.has(name)))continue;
  const path=(directory?directory+'/':'')+name,absolute=resolve(root,isBuild?buildDirectory:'',path),s=await stat(absolute);
  if(s.isDirectory())out.push(...await list(path,isBuild));else{
   const asset=['.png','.jpg','.jpeg','.svg','.webp','.pdf'].includes(extname(path));
   const original=sourceByPath.get(path);
   const purpose=path.includes('pdfjs/')?'Third-party PDF.js lazy renderer / worker':path.endsWith('r4m.pdf')?'Existing optional R4M manual':path.includes('logo')?'Accepted branding':asset?'Accepted Judge mission / info visual':path.includes('synthetic-config')?'Fictional 86-team, eight-Judge fixture':path.startsWith('tests/')?'Isolated synthetic verification':path.startsWith('scripts/')?'Local development / portless preview tooling':'Static practice application';
   out.push({path,bytes:s.size,sha256:sha(await readFile(absolute)),source:original?.source||'Independent practice implementation',purpose,dataClass:'SYNTHETIC-OR-APPLICATION-SOURCE',publicationPermission:'OWNER APPROVED SYNTHETIC PUBLICATION (PRACTICE-05)',thirdPartyLicense:path.includes('pdfjs/')?'Apache-2.0 original headers and full license retained':null});
  }
 }
 return out.sort((a,b)=>a.path.localeCompare(b.path));
}
await writeFile(resolve(root,'application-source-inventory.json'),JSON.stringify({publicationAuthorized:true,privateRealDataIncluded:false,excludedDirectories:[...excluded],files:await list()},null,2)+'\n');
await writeFile(resolve(root,'proposed-deployment-inventory.json'),JSON.stringify({publicationAuthorized:true,packageCreated:buildDirectory==='docs',scope:buildDirectory==='docs'?'OWNER APPROVED PUBLIC SYNTHETIC BUILD':'LOCAL PREVIEW ONLY',privateRealDataIncluded:false,fields:['fictional School/Team Names','owner-approved Table Numbers','categories','countries','areas','Judge IDs rma-rmh','synthetic IDs and resolved roster shape','fixed lottery order','Mission Control OFF/OFF settings'],files:await list('',true)},null,2)+'\n');
console.log('Synthetic source and deployment hash inventories written; private real-data files remain excluded.');
