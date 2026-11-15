import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const key='ravanplus-p3-r226:review-fictional-r223',results={sessions:[],reviews:[],support:[],weakChoices:0,isolated:true};
const read=()=>ev(`JSON.parse(localStorage.getItem('${key}'))`);
const modules=()=>ev("(async()=>{window.rt=await import('/src/phaseThreeRuntime.ts');window.cv=await import('/src/phaseThreeClinicalVersions.ts');window.data=await import('/src/phaseThreeData.ts');window.brief=await import('/src/phaseThreeBriefAssessment.ts');})()");
const reload=async(selector='.p3-header')=>{await ev('window.__r230BeforeReload=true');await b.call('Page.reload');await waitFor(`window.__r230BeforeReload!==true&&Boolean(document.querySelector(${JSON.stringify(selector)}))`);await modules();};
async function notices(){const label=await ev("[...document.querySelectorAll('.p3-nav button')].find(b=>b.textContent.startsWith('پیام‌ها')).textContent");await click(label);const n=await ev("[...document.querySelectorAll('button')].filter(b=>b.textContent==='پیام و قدم بعد را خواندم').length");for(let i=0;i<n;i++)await click('پیام و قدم بعد را خواندم');await click('تقویم');}
async function support(encounter,turn){
 if(!await ev("Boolean(document.querySelector('.p3-brief-assessment'))"))return;
 let weak=false,count=0;results.support.push(turn);
 while(await ev("Boolean(document.querySelector('.p3-brief-assessment'))")){
  if(await ev("Boolean(document.querySelector('[data-assessment-read]'))")){await click('پاسخ را خواندم');continue;}
  const ids=await ev("[...document.querySelectorAll('[data-assessment-choice]')].map(e=>e.dataset.assessmentChoice)");assert(ids.length,'Brief assessment has a step');
  const id=await ev(`(()=>{const options=brief.briefAssessmentFor(${JSON.stringify(turn)}).turns.flatMap(t=>t.options),ids=${JSON.stringify(ids)};return options.find(o=>ids.includes(o.id)&&o.acceptable===${!(!weak&&encounter==='SAM1')}).id;})()`);
  await ev(`document.querySelector('[data-assessment-choice="${id}"]').click()`);await delay(55);weak=true;count++;assert(count<10);
 }
}
async function review(week){
 const before=await read();await click(week===4?'گفت‌وگوی پایان ماه':'جلسه سوپرویژن این هفته');await waitFor("Boolean(document.querySelector('.p3-guided-supervision'))");const expected=await ev(`rt.p3ReviewEvidence(JSON.parse(localStorage.getItem('${key}')),${week}).length`);let shown=0;
 for(let page=0;page<350;page++){
  const checked=await ev("(()=>{const c=document.querySelector('.p3-supervision input[type=checkbox]');if(c&&!c.checked)c.click();return !!c;})()");if(checked)shown++;
  const labels=await ev("[...document.querySelectorAll('.p3-supervision textarea')].map(e=>e.getAttribute('aria-label'))");for(const label of labels)await input(`[aria-label=${JSON.stringify(label)}]`,'بر اساس گفته واقعی همین مراجع، مانع تصمیم قبلی را مرور می‌کنم و قدم بعد را با رضایت او روشن می‌کنم.');
  if(await ev("[...document.querySelectorAll('button')].some(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد')"))break;
  await click('بخش بعد');
 }
 assert.equal(shown,expected);await click('ثبت سوپرویژن و برنامه بعد');await waitFor("Boolean(document.querySelector('.p3-header'))");const after=await read();assert.equal(after.reviews.length,week);assert.deepEqual(after.attempts,before.attempts);assert(await ev(`!!rt.validateP3(JSON.parse(localStorage.getItem('${key}')))`));results.reviews.push({week,reviewed:shown});console.log('SUPERVISION',week,shown);
}
try{
 await b.call('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-opening'))");await modules();assert.equal((await read()).attempts.length,0);
 for(let i=0;i<3;i++)await click('ادامه');await click('ورود به میز کار');await notices();const slots=await ev('data.phaseThreeEncounters.map(e=>({key:e.key,week:e.week}))');
 for(let n=0;n<slots.length;n++){
  const slot=slots[n];if(n&&slots[n-1].week!==slot.week)await review(slots[n-1].week);if(await ev("Boolean(document.querySelector('.p3-unread'))"))await notices();
  await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p3-chart-screen'))");const e=await ev(`cv.p3EncounterForSave('${slot.key}',JSON.parse(localStorage.getItem('${key}')))`);assert.equal((await read()).drafts[e.key].clinicalRevision,'r230');
  await click('نوشتن برنامه امروز');await ev("document.querySelector('.p3-panel-scroll input[type=checkbox]').click()");await input('[aria-label="هدف جلسه"]',`از تجربه ${e.client} و برنامه واقعی جلسه قبل ادامه می‌دهم و هدف امروز را با خودش روشن می‌کنم.`);await click('ورود به اتاق درمان');
  for(let i=0;i<e.turns.length;i++){
   const chosen=await ev(`(()=>{const save=JSON.parse(localStorage.getItem('${key}')),d=save.drafts['${e.key}'],e=cv.p3EncounterForSave('${e.key}',save),t=rt.resolveP3Turn(e.turns[${i}],d.priorAgreement,d.answers.slice(0,${i}));const decline=['ROZ4','NIM1','SHI3','NEG1','ARA6','PAR1','SAM1'].includes(e.key);const c=t.choices.find(c=>c.safety)||(decline?t.choices.find(c=>c.plan==='not-agreed'):undefined)||(${i}===2?t.choices.find(c=>!c.preferred):undefined)||t.choices.find(c=>c.preferred);return {id:c.id,preferred:c.preferred,turn:t.id};})()`);
   await ev(`document.querySelector('[data-choice-id="${chosen.id}"]').click()`);await delay(50);if(!chosen.preferred)results.weakChoices++;await support(e.key,chosen.turn);await click(i+1===e.turns.length?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');
  }
  await click('ثبت یادداشت جلسه');assert.equal(await ev("document.querySelector('[aria-label=\"یادداشت شخصی\"]').value"),'');await input('[aria-label="یادداشت شخصی"]',`گفته و تجربه ${e.client} را مرور کردم؛ توافق و انجام واقعی را جدا ثبت می‌کنم.`);
  for(let step=0;step<4;step++){
   await click('بخش بعد');const label=await ev("document.querySelector('.p3-record-screen .p3-panel-scroll>textarea').getAttribute('aria-label')");await click('پیشنهاد برای '+label);await click('قرار دادن در این بخش');assert((await ev("document.querySelector('.p3-record-screen .p3-panel-scroll>textarea').value")).length>8);
  }
  await click('بخش بعد');await ev("document.querySelector('.p3-record-screen .p3-panel-scroll>label input[type=checkbox]').click()");await click('ثبت جلسه و بازگشت به میز کار');await waitFor("Boolean(document.querySelector('.p3-header'))");const save=await read();assert.equal(save.attempts.length,n+1);assert.equal(save.attempts.at(-1).clinicalRevision,'r230');assert(await ev(`!!rt.validateP3(JSON.parse(localStorage.getItem('${key}')))`));results.sessions.push({key:e.key,turns:e.turns.length,priorAgreement:save.attempts.at(-1).priorAgreement});console.log('SESSION',e.key,n+1,'/',slots.length);
  if(n===3||n===17){const before=JSON.stringify(save);await reload();assert.equal(JSON.stringify(await read()),before);}
 }
 await review(4);await waitFor("Boolean(document.querySelector('.p3-ending'))");const completed=await read();assert.equal(completed.attempts.length,26);assert.equal(completed.reviews.length,4);assert(completed.monthDone);assert(results.weakChoices>26);assert(results.sessions.some(e=>e.priorAgreement===false));await b.shot('fresh-r230-ending');await fs.writeFile(new URL('fresh-r230-completed-fictional.json',out),JSON.stringify(completed,null,2));await reload('.p3-ending');assert.deepEqual(await read(),completed);results.completedReload=true;results.errors=b.errors;assert.equal(b.errors.length,0);results.passed=true;await fs.writeFile(new URL('fresh-r230-playthrough-results.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify({passed:true,sessions:26,reviews:4,turns:results.sessions.reduce((n,e)=>n+e.turns,0),weakChoices:results.weakChoices,support:results.support,reload:true}));
}catch(error){await fs.writeFile(new URL('fresh-r230-interrupted-fictional.json',out),JSON.stringify(await read(),null,2)).catch(()=>{});await b.shot('fresh-r230-playthrough-failure').catch(()=>{});await fs.writeFile(new URL('fresh-r230-playthrough-failure.json',out),JSON.stringify({error:error.stack,results,errors:b.errors},null,2));throw error;}finally{await b.close();}
