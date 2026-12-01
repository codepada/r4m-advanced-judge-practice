import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {practicePassword} from '../practice/settings.js';
const root=resolve(import.meta.dirname,'..');
export const BASE='/r4m-advanced-judge-practice/';
export const ORIGIN=process.env.PRACTICE_LIVE_ORIGIN||'https://practice.test';
const live=!!process.env.PRACTICE_LIVE_ORIGIN;
const buildDirectory=process.env.PRACTICE_BUILD_DIRECTORY||'local-build';
if(!['local-build','docs'].includes(buildDirectory))throw new Error('Unexpected build directory');
if(live&&ORIGIN!=='https://codepada.github.io')throw new Error('Unexpected live origin');
export async function setup({viewport={width:768,height:1024},headless=true,realSnapshot=null,inspect=false}={}){
 const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
 const browser=await chromium.launch({headless});
 const context=await browser.newContext({viewport,hasTouch:true,serviceWorkers:'block'}),requests=[],violations=[],errors=[],dialogs=[];
 // Throw on every persistent storage operation, including reads. Never clear a user's storage.
 await context.addInitScript(()=>{
  for(const k of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(window,k,{get(){throw new Error('PERSISTENT_STORAGE_FORBIDDEN:'+k);},configurable:false});
  Object.defineProperty(document,'cookie',{get(){throw new Error('COOKIE_FORBIDDEN');},set(){throw new Error('COOKIE_FORBIDDEN');}});
 });
 await context.routeWebSocket('**/*',socket=>{violations.push('WEBSOCKET:'+socket.url());socket.close();});
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url());requests.push({url:u.href,method:route.request().method()});
  if(u.origin!==ORIGIN||!u.pathname.startsWith(BASE)||u.pathname.includes('/api/')){violations.push(u.href);return route.abort('blockedbyclient');}
  const path=decodeURIComponent(u.pathname.slice(BASE.length))||'index.html';
  if(path.includes('..')){violations.push(u.href);return route.abort('blockedbyclient');}
  if(path==='practice/synthetic-config.json'&&realSnapshot)return route.fulfill({json:realSnapshot});
  try{let body;if(live){const response=await route.fetch();if(!response.ok()){violations.push('HTTP:'+response.status()+':'+path);return route.fulfill({response});}body=await response.body();}else body=await readFile(resolve(root,buildDirectory,path));if(inspect&&path==='vendor/accepted/r4m-advanced/judge/app.js')body=Buffer.from(body.toString()+'\nwindow.__practiceInspect=()=>structuredClone({raw:state.rawInput,total:currentResult().totalScore,review:state.carLotteryRecord?.reviewKeys,checks:state.carLotteryChecks,view:state.dashboardView});window.__practiceOpenInfo=openRuleInfo;window.__practiceCloseInfo=closeRuleInfo;\n');return route.fulfill({body,contentType:{'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.pdf':'application/pdf'}[extname(path)]||'application/octet-stream'});}
  catch{violations.push('MISSING:'+path);return route.fulfill({status:404,body:'Not found'});}
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',async d=>{dialogs.push(d.message());await d.accept();});
 await page.goto(ORIGIN+BASE);
 try { await page.frameLocator('iframe').locator('#login-id').waitFor({timeout:10000}); }
 catch(e) { console.error('SETUP DIAGNOSTIC',JSON.stringify({errors,violations,requests}));await browser.close();throw e; }
 const frame=()=>page.frames().find(f=>f!==page.mainFrame());
 async function login(id='rma',pin=practicePassword){
  await frame().locator('#login-id').fill(id);await frame().locator('#login-pin').fill(pin);await frame().locator('#login').click();
  await page.frameLocator('iframe').locator('.judge-assignment-next').waitFor();
 }
 async function next(){await frame().locator('.judge-assignment-next').click();await frame().locator('#teamPage').waitFor({state:'visible'});}
 async function open(index=0){await frame().locator('button.scoring-action').nth(index).click();await frame().locator('#scoringPage').waitFor({state:'visible'});}
 const h={browser,context,page,frame,login,next,open,requests,violations,errors,dialogs,async close(){await browser.close();}};
 h.newTab=async()=>{
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{dialogs.push(d.message());await d.accept();});await p.goto(ORIGIN+BASE);await p.frameLocator('iframe').locator('#login-id').waitFor();const f=()=>p.frames().find(f=>f!==p.mainFrame());
  return{...h,page:p,frame:f,async login(id='rma',pin=practicePassword){await f().locator('#login-id').fill(id);await f().locator('#login-pin').fill(pin);await f().locator('#login').click();await p.frameLocator('iframe').locator('.judge-assignment-next').waitFor();},async next(){await f().locator('.judge-assignment-next').click();await f().locator('#teamPage').waitFor({state:'visible'});},async open(index=0){await f().locator('button.scoring-action').nth(index).click();await f().locator('#scoringPage').waitFor({state:'visible'});},async close(){await p.close();}};
 };
 return h;
}
