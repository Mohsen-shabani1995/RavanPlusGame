import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {browser,delay} from '../round-234/cdp.mjs';
import vm from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../src'),cache=new Map();
const ctx=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp,crypto:globalThis.crypto});
function mod(file){file=path.resolve(source,file);if(!/\.(ts|json)$/.test(file))file+='.ts';if(cache.has(file))return cache.get(file);const txt=readFileSync(file,'utf8');const m=file.endsWith('.json')?new vm.SyntheticModule(['default'],function(){this.setExport('default',JSON.parse(txt));},{identifier:file,context:ctx}):new vm.SourceTextModule(stripTypeScriptTypes(txt,{mode:'transform'}),{identifier:file,context:ctx});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
const content=await load('phaseFourContent'),dialogue=await load('phaseFourDialogue'),store=await load('phaseFourStorage');
const out=new URL('./',import.meta.url),b=await browser(out),ev=b.evaluate;
const url='http://127.0.0.1:5174/?review=phase-four-opening';
try{
 await b.call('Page.navigate',{url});await b.waitFor("Boolean(document.querySelector('.p4-opening'))");

 await b.shot('chapter4-opening');
 const key=await ev("new URLSearchParams(location.search).get('saved')");assert(key);
 await b.click('مرور برنامه با دکتر شعبانی');await b.shot('chapter4-supervisor-opening');
 await b.click('آشنایی با مسیر این فصل');await b.click('رفتن به میز کار من');await b.shot('chapter4-dashboard');
 await b.click('پرونده‌ها');assert((await ev("document.body.innerText")).includes('ماه سوم'));
 await b.click('یادداشت سوپرویژن');assert(await ev("document.querySelectorAll('.p4-file details').length>3"));
 await b.shot('chapter4-inherited-supervision');
 await b.click('تقویم و برنامه');await b.click('مرور پرونده و ادامه');await b.waitFor("Boolean(document.querySelector('.p4-panel'))");await b.shot('chapter4-preread');
 await b.click('نوشتن برنامه امروز');await ev("document.querySelector('input[type=checkbox]').click()");await b.input('textarea[aria-label="هدف جلسه"]','مرور تجربه هفته قبل و توافق درباره هدف امروز با توجه به پرونده');await b.click('ورود به اتاق درمان');
 await b.waitFor("Boolean(document.querySelector('.p4-session'))");await b.shot('chapter4-session-first');
 const opening=await ev('document.body.innerText');assert(opening.includes('از آخرین جلسه‌مان تا امروز'));assert(!opening.includes('دلتنگی پدرتان چه اثری'));

 let clicked=0;
 for(let i=0;i<150;i++){
  const kind=await ev("document.querySelector('.p4-options')?'choice':[...document.querySelectorAll('button')].some(b=>b.textContent==='پاسخ را خواندم؛ ادامه')?'reply':[...document.querySelectorAll('button')].some(b=>b.textContent==='گفت‌وگو را خواندم؛ ادامه')?'exchange':[...document.querySelectorAll('button')].some(b=>b.textContent==='نوشتن یادداشت جلسه')?'finished':'unknown'");
  if(kind==='finished')break;
  if(kind==='choice'){
   const s=await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`),d=Object.values(s.drafts)[0],e=content.p4EncounterById[d.encounterId],f=dialogue.p4Frames(e,dialogue.p4Context(s,d)).find(f=>!d.answers.some(a=>a.frameId===f.id));
   const selected=(f.choices.find(c=>c.quality==='appropriate')??f.choices[0]).id;
   await ev(`document.querySelector('button[data-choice-id="'+${JSON.stringify(selected)}+'"]').click()`);await delay(50);
  }else if(kind==='reply')await b.click('پاسخ را خواندم؛ ادامه');else if(kind==='exchange'){
   const save=await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`),draft=Object.values(save.drafts)[0],encounter=content.p4EncounterById[draft.encounterId],current=dialogue.p4Frames(encounter,dialogue.p4Context(save,draft)).find(f=>!draft.answers.some(a=>a.frameId===f.id));
   if(current.phase==='continuation-agreement'){assert.equal(current.kind,'exchange');assert.equal(await ev('document.querySelectorAll(".p4-options button").length'),0);await b.shot('chapter4-arash-appointment');}
   await b.click('گفت‌وگو را خواندم؛ ادامه');
  }else throw Error('Unknown session UI');
  clicked++;
  if(clicked===6){await b.click('توقف و ادامه بعداً');const counts=await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(key)})).drafts`);assert(Object.values(counts)[0].answers.length>0);await b.call('Page.reload');await b.waitFor("Boolean(document.querySelector('.p4-root'))");await b.click('مرور پرونده و ادامه');await b.waitFor("Boolean(document.querySelector('.p4-session'))");}
 }
 assert(clicked>15);await b.click('نوشتن یادداشت جلسه');assert.equal(await ev("document.querySelector('textarea').value"),'');await b.shot('chapter4-note-empty');
 await b.input('textarea','در این دیدار گزارش واقعی مراجع و مانع اجرای برنامه را جدا ثبت می‌کنم.');
 for(let i=0;i<4;i++){await b.click('بخش بعد');await b.input('textarea',`یادداشت شخصی بخش ${i+1}: تجربه و توافق واقعی همین جلسه ثبت شد.`);}
 await b.click('بخش بعد');await ev("document.querySelector('input[type=checkbox]').click()");await b.click('ثبت جلسه و بازگشت به میز کار');await b.waitFor("Boolean(document.querySelector('.p4-root'))");
 const state=await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`);assert.equal(state.attempts.length,1);
 const appointment=state.attempts[0].answers.find(a=>a.phase==='continuation-agreement');assert(appointment&&!appointment.choiceId&&appointment.effects.appointmentAgreed===true);assert.equal(state.caseStates.ARA.appointmentAgreed,true);
 assert(!state.attempts[0].answers.some(a=>a.patientText.includes('برنامه‌ام را نگاه می‌کنم')));
assert.equal(Object.keys(state.drafts).length,0);
 store.validateP4(state);
 await b.call('Page.reload');await b.waitFor("Boolean(document.querySelector('.p4-root'))");
 await b.call('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});await b.waitFor("Boolean(document.querySelector('.p4-nav'))");await b.shot('chapter4-dashboard-laptop');assert(await ev('document.documentElement.scrollWidth<=innerWidth'));
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await b.waitFor("Boolean(document.querySelector('.p4-nav'))");await b.shot('chapter4-dashboard-small');assert(await ev('document.documentElement.scrollWidth<=innerWidth'));
 assert.equal(b.errors.length,0);
 await fs.writeFile(new URL('browser-review-results.json',out),JSON.stringify({passed:true,builtPreview:true,isolatedSyntheticContext:true,opening:true,broadIntervalOpening:true,appointmentNotChosenByTherapist:true,arashNextVisitRetained:true,inheritedNotes:true,firstSessionChoicesAndReplies:clicked,pauseReload:true,initialNotesBlank:true,completeAndReload:true,viewports:[1600,1366,390],errors:b.errors},null,2));
 console.log('PASS chapter-four browser opening, inherited records, complete first visit, pause/reload, blank notes and 3 viewport checks');
}catch(e){await b.shot('browser-review-failure');throw e;}finally{await b.close();}
