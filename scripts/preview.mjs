import {setup} from './browser-fixture.mjs';
import {readFile} from 'node:fs/promises';
import {privatePracticeConfig} from './private-config.mjs';
import {practicePassword} from '../practice/settings.js';
// Local-only configuration injection: the private snapshot is never written into a build.
const realPath=process.env.PRACTICE_PRIVATE_SNAPSHOT;
let realSnapshot=null;
if(realPath){
 const s=JSON.parse(await readFile(realPath,'utf8'));
 realSnapshot=privatePracticeConfig(s);
}
const h=await setup({headless:false,viewport:{width:1180,height:820},realSnapshot});
console.log('PORTLESS LOCAL PREVIEW ONLY — no listener, no production API. Close the browser to end.');
console.log(realSnapshot?'Private real roster supplied in memory only; screenshots/exports remain private.':`Synthetic public-safe roster. Practice password: ${practicePassword}`);
await new Promise(resolve=>h.browser.on('disconnected',resolve));
