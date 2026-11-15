import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const key='ravanplus-p3-r226:review-fictional-r223',seed=JSON.parse(await fs.readFile(new URL('before-sam1.json',out),'utf8'));
const read=()=>ev(`JSON.parse(localStorage.getItem('${key}'))`);
try{
 await ev(`(async()=>{window.rt=await import('/src/phaseThreeRuntime.ts');window.data=await import('/src/phaseThreeData.ts');window.legacy=await import('/src/phaseThreeSafetyContent.ts');const s=${JSON.stringify(seed)};const e=data.phaseThreeEncounters.find(x=>x.key==='SAM1');const prior=rt.p3PriorAgreement(e,s),answers=[];for(const base of e.turns.slice(0,7)){const t=rt.resolveP3Turn(base,prior,answers);answers.push(rt.p3Answer(t,t.choices.find(c=>c.preferred)));}const work={step:3,choices:legacy.supportContentFor('SAM1-07').turns.slice(0,3).map(t=>t.options.find(o=>o.acceptable).id),route:'supervisor',received:true};s.drafts.SAM1={encounter:'SAM1',answers,goal:'مرور حال امروز و نیاز حمایتی سامان و ادامه ارزیابی خلق',note:rt.blankP3Note(),personalNote:'',priorAgreement:prior,reviewed:true,view:'session',node:6,safetyWork:{'SAM1-07':work}};rt.validateP3(s);localStorage.setItem('${key}',JSON.stringify(s));})()`);
 const original=await read(),oldWork=structuredClone(original.drafts.SAM1.safetyWork['SAM1-07']);
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-header'))");await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p3-current-support'))");
 assert.deepEqual((await read()).drafts.SAM1.safetyWork['SAM1-07'],oldWork);
 assert(await ev("document.querySelector('[data-support-choice=\"SAM1-SUPPORT-04-a\"]')!==null"));
 await b.shot('legacy-saman-step3-resume');
 for(let guard=0;guard<25;guard++){
  if(await ev("Boolean(document.querySelector('[data-support-complete]'))")){assert(!await ev("document.querySelector('[data-support-complete]').disabled"));await ev("document.querySelector('[data-support-complete]').click()");await delay(80);break;}
  if(await ev("Boolean(document.querySelector('.p3-support-response button'))")){await click('پاسخ را خواندم');continue;}
  if(await ev("Boolean(document.querySelector('[data-support-receipt]'))")){await ev("document.querySelector('[data-support-receipt]').click()");await delay(80);continue;}
  const id=await ev("[...document.querySelectorAll('[data-support-choice]')].map(e=>e.dataset.supportChoice).find(id=>id.endsWith('-a'))");assert(id);await ev(`document.querySelector('[data-support-choice="${id}"]').click()`);await delay(80);
 }
 assert.equal(await ev("document.querySelectorAll('.p3-current-support').length"),0);await click('پاسخ را خواندم؛ ادامه');
 const count=await ev("(async()=>{window.rt=await import('/src/phaseThreeRuntime.ts');window.data=await import('/src/phaseThreeData.ts');return data.phaseThreeEncounters.find(e=>e.key==='SAM1').turns.length;})()");
 for(let i=7;i<count;i++){
  const id=await ev(`(()=>{const s=JSON.parse(localStorage.getItem('${key}')),d=s.drafts.SAM1,e=data.phaseThreeEncounters.find(e=>e.key==='SAM1'),t=rt.resolveP3Turn(e.turns[${i}],d.priorAgreement,d.answers);return t.choices.find(c=>['SAM1-08','SAM1-12'].includes(t.id)?!c.preferred:c.preferred).id;})()`);
  await ev(`document.querySelector('[data-choice-id="${id}"]').click()`);await delay(75);assert.equal(await ev("document.querySelectorAll('.p3-current-support').length"),0,'Completed assessment is not repeated for poor communication');await click(i+1===count?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');
 }
 await click('ثبت یادداشت جلسه');await input('[aria-label="یادداشت شخصی"]','ارزیابی و مشورت آغازشده قبلی ادامه یافت؛ ثبت اقدام‌های واقعی و موارد باز لازم است.');
 for(const label of ['گفته‌های مراجع و اتفاق‌های جلسه','برداشت من و دلیل آن','موضوع‌های باقی و سؤال‌های باز','توافق و برنامه جلسه بعد']){await click('بخش بعد');await input(`textarea[aria-label="${label}"]`,'ثبت آزمایشی همین بخش بر اساس ادامه واقعی مسیر قبلی و مرور پاسخ‌های سامان.');}
 await click('بخش بعد');await ev("document.querySelector('.p3-panel-scroll>label input[type=checkbox]').click()");await click('ثبت جلسه و بازگشت به میز کار');await waitFor("Boolean(document.querySelector('.p3-header'))");
 const saved=await read(),attempt=saved.attempts.at(-1);assert.equal(attempt.encounter,'SAM1');assert.equal(saved.attempts.length,11);assert.deepEqual(saved.attempts.slice(0,10),original.attempts);assert.deepEqual(attempt.safetyWork['SAM1-07'].choices.slice(0,3),oldWork.choices);assert.equal(attempt.safetyWork['SAM1-07'].mode,undefined);assert.equal(attempt.safetyWork['SAM1-07'].received,true);assert.equal(attempt.safetyWork['SAM1-07'].coordinated,true);assert.equal(Object.keys(attempt.safetyWork).length,1);
 await ev("(async()=>{window.rt=await import('/src/phaseThreeRuntime.ts')})()");assert(await ev(`Boolean(rt.validateP3(JSON.parse(localStorage.getItem('${key}'))))`));
 const invalidCases=await ev(`(()=>{const current=JSON.parse(localStorage.getItem('${key}'));const cases=[s=>s.attempts.at(-1).safetyWork['SAM1-07'].mode='routine-r228',s=>s.attempts.at(-1).safetyWork['SAM1-07'].received=false,s=>s.attempts.at(-1).safetyActions={},s=>s.attempts.at(-1).safetyWork['SAM1-07'].step=3];return cases.map(change=>{const s=structuredClone(current);change(s);try{rt.validateP3(s);return false;}catch{return true;}});})()`);assert(invalidCases.every(Boolean));
 await ev('window.__legacyBeforeReload=true');await b.call('Page.reload');await waitFor("window.__legacyBeforeReload!==true&&Boolean(document.querySelector('.p3-header'))");assert.deepEqual((await read()).attempts,saved.attempts);await b.shot('legacy-saman-complete-ready-for-supervision');
 assert.equal(b.errors.length,0);const result={passed:true,resumedAtLegacyStep:3,priorAttemptsPreserved:10,samanCompleted:true,weak08And12Preserved:true,noRepeatedSupport:true,receiptsPreserved:true,reload:true,invalidSaveCases:invalidCases.length,errors:b.errors};await fs.writeFile(new URL('legacy-draft-resume-results.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}catch(e){await b.shot('legacy-resume-failure').catch(()=>{});await fs.writeFile(new URL('legacy-draft-resume-failure.json',out),JSON.stringify({error:e.stack,save:await read()},null,2));throw e;}finally{await b.close();}
