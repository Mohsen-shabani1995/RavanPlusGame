import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {browser,delay} from '../round-234/cdp.mjs';

const out=new URL('./',import.meta.url),source=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../src'),cache=new Map();
const ctx=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp,crypto:globalThis.crypto});
function mod(file){file=path.resolve(source,file);if(!/\.(ts|json)$/.test(file))file+='.ts';if(cache.has(file))return cache.get(file);const txt=readFileSync(file,'utf8');const m=file.endsWith('.json')?new vm.SyntheticModule(['default'],function(){this.setExport('default',JSON.parse(txt));},{identifier:file,context:ctx}):new vm.SourceTextModule(stripTypeScriptTypes(txt,{mode:'transform'}),{identifier:file,context:ctx});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
const sup=await load('phaseFourSupervision'),content=await load('phaseFourContent'),flow=await load('phaseFourFlow'),store=await load('phaseFourStorage');
const fixture=JSON.parse(await fs.readFile(new URL('before-first-review-fictional.json',out),'utf8'));
assert.equal(fixture.fixture,true);assert.equal(fixture.attempts.length,5);assert.equal(fixture.reviews.length,0);
fixture.activeView='calendar';
store.validateP4(fixture);
assert.equal(flow.p4Progress(fixture).next.kind,'supervision');
const key=`ravanplus-p4-r234:${fixture.runId}`,pages=sup.p4ReviewPages(fixture,1),groups=[];
const b=await browser(out),ev=b.evaluate;
try{
 await ev(`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(JSON.stringify(fixture))})`);
 await b.call('Page.navigate',{url:`http://127.0.0.1:5174/?review=phase-four-opening&saved=${encodeURIComponent(key)}`});
 await b.waitFor("Boolean(document.querySelector('.p4-root'))");
 await b.click('رفتن به قدم بعد');await b.waitFor("Boolean(document.querySelector('.p4-supervision'))");
 await b.shot('supervision-intro-desktop');
 const initialText=await ev('document.body.innerText');assert(!initialText.includes('درمانگر نمونه'));assert(initialText.includes('برای هر مراجع'));
 let questions=0,notes=0,decisions=0;
 for(let i=0;i<pages.length;i++){
  const page=pages[i],shown=await ev("document.querySelector('.p4-supervision-progress').innerText");
  assert(shown.includes((i+1).toLocaleString('fa-IR')));
  if(page.caseId){
   const name=content.p4Cases[page.caseId].name;
   assert.equal(await ev("document.querySelector('.p4-case-review-context strong').innerText"),name);
   groups.push(page.caseId);
  }
  if(page.kind==='decision'){
   assert.equal(await ev("document.querySelectorAll('.p4-frozen-evidence dt').length"),3);
   await ev("document.querySelector('input[type=checkbox]').click()");await delay(60);decisions++;
  }
  if(page.kind==='question'){
   const q=sup.p4ReviewQuestions(fixture,1).find(q=>q.id===page.id),choice=q.choices.find(c=>c.appropriate);
   assert.equal(await ev("document.querySelector('.p4-supervision-scroll h2').innerText"),q.question);
   await b.click(choice.text);await b.waitFor("Boolean(document.querySelector('.p4-supervisor-feedback[role=status]'))");
   assert((await ev("document.querySelector('.p4-supervisor-feedback[role=status]').innerText")).includes(choice.feedback));questions++;
   if(questions===1){
    await ev("document.querySelector('.p4-supervision-scroll').scrollTop=150");await b.shot('supervision-question-feedback-desktop');
    await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await b.shot('supervision-question-feedback-mobile');assert(await ev('document.documentElement.scrollWidth<=innerWidth'));
    const scroll=await ev("(()=>{const e=document.querySelector('.p4-supervision-scroll');e.scrollTop=e.scrollHeight;return {position:e.scrollTop,overflow:e.scrollHeight>e.clientHeight}})()");
    assert(!scroll.overflow||scroll.position>0);
    await b.call('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
   }
  }
  if(page.kind==='case'){
   const noteSelector=`textarea[aria-label="یادداشت سوپرویژن ${page.id}"]`,planSelector=`textarea[aria-label="برنامه پس از سوپرویژن ${page.id}"]`;
   assert.equal(await ev(`document.querySelector(${JSON.stringify(noteSelector)}).value`),'');
   assert.equal(await ev(`document.querySelector(${JSON.stringify(planSelector)}).value`),'');
   if(notes===0){await ev("document.querySelector('.p4-supervision-scroll').scrollTop=0");await b.shot('supervision-case-plan-desktop');}
   await b.input(noteSelector,`یادداشت فرضی مرور ${page.id}: گفته مراجع و دلیل انتخاب را بررسی کردم.`);
   await b.input(planSelector,`برنامه فرضی ${page.id}: موضوع باز همین پرونده را در دیدار بعد با خود مراجع روشن می‌کنم.`);notes++;
  }
  if(page.kind==='reflection')await b.input('textarea[aria-label="یادداشت رشد خودم"]','در این مرور یاد گرفتم برنامه هر مراجع را به شواهد همان پرونده وصل کنم.');
  if(i<pages.length-1)await b.click('بخش بعد');
 }
 const unique=[...new Set(groups)];for(const id of unique){const indices=groups.flatMap((x,i)=>x===id?[i]:[]);assert.equal(indices.at(-1)-indices[0]+1,indices.length);}
 await b.click('ثبت سوپرویژن و ادامه');await b.waitFor("Boolean(document.querySelector('.p4-root'))");
 let saved=await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`);store.validateP4(saved);
 assert.equal(saved.reviews.length,1);assert(saved.reviews[0].completedAt);assert.equal(Object.keys(saved.reviews[0].caseNotes).length,unique.length);
 for(const id of unique){assert.equal(saved.reviews[0].caseNotes[id],`یادداشت فرضی مرور ${id}: گفته مراجع و دلیل انتخاب را بررسی کردم.`);assert.equal(saved.reviews[0].casePlans[id],`برنامه فرضی ${id}: موضوع باز همین پرونده را در دیدار بعد با خود مراجع روشن می‌کنم.`);assert(sup.p4CaseSupervisionHistory(saved,id).some(n=>n.text===saved.reviews[0].caseNotes[id]));}
 assert.notEqual(flow.p4Progress(saved).next?.kind,'supervision');
 await b.call('Page.reload');await b.waitFor("Boolean(document.querySelector('.p4-root'))");
 await b.click('سوپرویژن');await b.click('مرور جلسه و یادداشت‌ها');await b.waitFor("Boolean(document.querySelector('.p4-supervision'))");
 await b.shot('supervision-completed-review');
 assert((await ev('document.body.innerText')).includes('سوپرویژن ثبت شد'));
 assert(await ev("document.querySelector('textarea[aria-label=\"یادداشت رشد خودم\"]').disabled"));
 assert.equal(b.errors.length,0);
 await fs.writeFile(new URL('browser-supervision-results.json',out),JSON.stringify({passed:true,builtPreview:true,isolatedSyntheticContext:true,fixtureVisits:fixture.attempts.length,pages:pages.length,questions,decisions,caseGroups:unique,blankNotesThenWritten:notes,allNotesAndPlansPersisted:true,reloadedReadOnly:true,nextProgresses:true,viewports:[1600,390],errors:b.errors},null,2));
 console.log('PASS supervision UI: contiguous patient groups, feedback, initially blank notes, persisted per-patient plans, next progress and desktop/mobile layout.');
}catch(e){await b.shot('supervision-browser-failure');throw e;}finally{await b.close();}
