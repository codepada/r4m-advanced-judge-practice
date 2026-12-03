import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const contract=JSON.parse(readFileSync(new URL('./m4-adaptation-contract.json',import.meta.url)));
const authority=JSON.parse(readFileSync(new URL('../practice/m4-authority.json',import.meta.url)));
export const m4ScoringSource=readFileSync(new URL('../practice/m4-authority/scoring.js',import.meta.url),'utf8');
assert.equal(createHash('sha256').update(m4ScoringSource).digest('hex'),authority.scorerSha256);
assert.equal(authority.desktopCommit,contract.desktopCommit);
export function adaptM4(text){
 for(const {name,before,after} of contract.replacements){assert.equal(text.split(before).length-1,1,'Accepted M4 boundary changed: '+name);text=text.replace(before,after);}
 const at='function updateDashboardSubmitState() {';assert.equal(text.split(at).length-1,1);return text.replace(at,contract.additions+'\n\n'+at);
}
