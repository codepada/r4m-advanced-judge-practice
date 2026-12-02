// Read a committed Desktop release only; never read runtime configuration or a database.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..'),bundle=process.env.DESKTOP_RELEASE_BUNDLE;
assert(bundle,'Set DESKTOP_RELEASE_BUNDLE to the verified Desktop V1.0.3 release bundle');
const resources=resolve(bundle,'Contents/Resources');
const build=JSON.parse(await readFile(resolve(resources,'BUILD.json'),'utf8'));
assert.equal(build.releaseCommit,'452b800c3554d8c1a10db3ad4a6d4541710e3feb');
assert.equal(build.version,'1.0.3');assert.equal(build.developmentCandidate,false);
const {maximumScoreMetadata}=await import(pathToFileURL(resolve(resources,'app/dist/src/modules/r4m-advanced/maximumScore.js')));
const config=JSON.parse(await readFile(resolve(root,'practice/synthetic-config.json'),'utf8'));
const metadata=maximumScoreMetadata({...config.competition,settings:{}});
const shared=await readFile(resolve(resources,'app/web/r4m-advanced/maximum-score.js'));
const helperSha256=createHash('sha256').update(shared).digest('hex');assert.equal(helperSha256,build.sourceHashes['web/r4m-advanced/maximum-score.js']);
const authority={version:metadata.version,ruleVersion:metadata.ruleVersion,fullRuleMaximum:metadata.fullRuleMaximum,missionMaximums:metadata.missionMaximums,
 source:{repository:'codepada/gm-competition-server-desktop',version:build.version,commit:build.releaseCommit,tag:'desktop-v1.0.3-dynamic-max-score-accepted-20261202',generator:'src/modules/r4m-advanced/maximumScore.ts',displayHelperSha256:helperSha256}};
await writeFile(resolve(root,'practice/maximum-metadata.js'),'// Generated from the verified committed Desktop release; do not hand-edit score values.\nexport const maximumScoreAuthority = '+JSON.stringify(authority,null,2)+';\n');
await writeFile(resolve(root,'practice/maximum-score.js'),shared);
console.log('Desktop release metadata generated; shared display helper copied with exact SHA-256 parity');
