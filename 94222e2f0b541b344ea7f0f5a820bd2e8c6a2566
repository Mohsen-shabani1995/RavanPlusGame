import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const key='ravanplus-p3-r226:review-fictional-r223';
const results={sessions:[],reviews:[],checks:{},supportSteps:0,supportTriggers:[]};
const read=()=>ev(`JSON.parse(localStorage.getItem('${key}'))`);
const connect=()=>ev("(async()=>{window.p3data=await import('/src/phaseThreeData.ts');window.p3runtime=await import('/src/phaseThreeRuntime.ts');window.safetycontent=await import('/src/phaseThreeSafetyContent.ts');window.routinecontent=await import('/src/phaseThreeRoutineSupport.ts');return p3data.phaseThreeEncounters;})()");
const textInputs=async(selector,value)=>{const items=await ev(`[...document.querySelectorAll(${JSON.stringify(selector)})].map(e=>e.getAttribute('aria-label')).filter(Boolean)`);for(const label of items)await input(`[aria-label=${JSON.stringify(label)}]`,value);};
async function notices(){const label=await ev("[...document.querySelectorAll('.p3-nav button')].find(b=>b.textContent.startsWith('پیام‌ها')).textContent");await click(label);const n=await ev("[...document.querySelectorAll('button')].filter(b=>b.textContent==='پیام و قدم بعد را خواندم').length");for(let i=0;i<n;i++)await click('پیام و قدم بعد را خواندم');await click('تقویم');}
async function visibleFooter(selector){assert(await ev(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})()`),'Footer fits normal viewport');}
async function wheelCheck(selector){await ev(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await delay(50);const r=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.scrollTop=0;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,overflow:e.scrollHeight>e.clientHeight}})()`);if(r.overflow){await b.call('Input.dispatchMouseEvent',{type:'mouseWheel',x:r.x,y:r.y,deltaX:0,deltaY:600});await delay(100);assert(await ev(`document.querySelector(${JSON.stringify(selector)}).scrollTop>0`),'Real mouse wheel scrolls');}}
async function review(week){
 await click(week===4?'گفت‌وگوی پایان ماه':'جلسه سوپرویژن این هفته');await waitFor("Boolean(document.querySelector('.p3-guided-supervision'))");
 const expected=await ev(`p3runtime.p3ReviewEvidence(JSON.parse(localStorage.getItem('${key}')),${week}).length`);let shown=0;
 for(let page=0;page<250;page++){
  await visibleFooter('.p3-panel-footer');
  if(await ev("Boolean(document.querySelector('.p3-supervision input[type=checkbox]'))")){await ev("(()=>{const e=document.querySelector('.p3-supervision input[type=checkbox]');if(!e.checked)e.click();})()");shown++;}
  await textInputs('.p3-supervision textarea','در فرصت بعد، گفته و ترجیح همین مراجع را بازتاب می‌دهم و پیش از توافق بر تمرین، مانع او را روشن می‌کنم.');
  if(week===1&&page===2){await wheelCheck('.p3-supervision-scroll');await b.shot('week1-decision-learning');}
  if(await ev("[...document.querySelectorAll('button')].some(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد')")){await click('ثبت سوپرویژن و برنامه بعد');break;}
  await click('بخش بعد');
 }
 await waitFor("Boolean(document.querySelector('.p3-header'))");assert.equal(shown,expected);results.reviews.push({week,allFlaggedReviewed:shown});
}
async function support(encounter,turn){
 if(!await ev("Boolean(document.querySelector('.p3-current-support'))"))return;
 results.supportTriggers.push(turn);
 let wrong=false,reloaded=false;
 for(let n=0;n<80;n++){
  if(await ev("Boolean(document.querySelector('[data-support-complete]'))")){await ev("document.querySelector('[data-support-complete]').click()");await delay(80);return;}
  if(await ev("Boolean(document.querySelector('.p3-support-response button'))")){await click('پاسخ را خواندم');continue;}
  if(await ev("Boolean(document.querySelector('[data-support-route=alternate]'))")){await ev("document.querySelector('[data-support-route=alternate]').click()");await delay(60);continue;}
  if(await ev("Boolean(document.querySelector('[data-support-receipt]'))")){await ev("document.querySelector('[data-support-receipt]').click()");await delay(60);continue;}
  const options=await ev("[...document.querySelectorAll('[data-support-choice]')].map(e=>e.dataset.supportChoice)");assert(options.length,'Support has a next step');
  const chosen=await ev(`(()=>{const ids=${JSON.stringify(options)};const all=routinecontent.routineSupportFor(${JSON.stringify(turn)}).turns.flatMap(x=>x.options);return all.find(x=>ids.includes(x.id)&&x.acceptable===${!(!wrong&&encounter==='SAM1')})?.id;})()`);assert(chosen,'Authored support option found');
  await ev(`document.querySelector('[data-support-choice="${chosen}"]').click()`);await delay(80);results.supportSteps++;wrong=true;
  if(!reloaded&&encounter==='SAM1'){
   const before=(await read()).drafts[encounter];await b.shot('same-session-support');await ev('window.__beforeR226Reload=true');await b.call('Page.reload');await waitFor("window.__beforeR226Reload!==true&&Boolean(document.querySelector('.p3-header'))");await connect();await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p3-current-support'))");assert.deepEqual((await read()).drafts[encounter].safetyWork,before.safetyWork);reloaded=true;results.checks.supportPauseReload=true;
  }
 }
 throw Error('Support did not complete '+turn);
}
try{
 await b.call('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-opening'))");
 const data=await connect();assert.equal(data.length,26);assert(data.every(e=>e.turns.length>=12&&e.fictionalMinutes===45));
 await b.shot('opening-goals');for(let i=0;i<3;i++)await click('ادامه');await click('ورود به میز کار');await notices();
 for(let n=0;n<data.length;n++){
  const e=data[n];if(e.key==='SAM1')await fs.writeFile(new URL('before-sam1.json',out),JSON.stringify(await read(),null,2));if(n&&data[n-1].week!==e.week)await review(data[n-1].week);
  if(await ev("Boolean(document.querySelector('.p3-unread'))"))await notices();
  await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p3-chart-screen'))");await visibleFooter('.p3-panel-footer');await wheelCheck('.p3-panel-scroll');
  if(n===0)await b.shot('prior-clinical-history');
  if(e.key==='NIM1'||e.key==='PAR1')assert.equal(await ev("document.querySelectorAll('.p3-history-pager select option').length"),e.key==='NIM1'?3:2);
  await click('نوشتن برنامه امروز');await ev("document.querySelector('.p3-panel-scroll input[type=checkbox]').click()");await input('textarea[aria-label="هدف جلسه"]',`مرور تجربه قبلی ${e.client} و توافق بر قدم متناسب برای ادامه درمان.`);await click('ورود به اتاق درمان');
  for(let i=0;i<e.turns.length;i++){
   const chosen=await ev(`(()=>{const save=JSON.parse(localStorage.getItem('${key}'));const d=save.drafts['${e.key}'];const e=p3data.phaseThreeEncounters.find(e=>e.key==='${e.key}');const t=p3runtime.resolveP3Turn(e.turns[${i}],d.priorAgreement,d.answers.slice(0,${i}));return (${i}===2||t.choices.some(c=>c.safety)?t.choices.find(c=>c.safety)||t.choices.find(c=>!c.preferred):t.choices.find(c=>c.preferred)).id;})()`);
   await ev(`document.querySelector('[data-choice-id="${chosen}"]').click()`);await delay(65);
   await support(e.key,e.turns[i].id);
   await click(i+1===e.turns.length?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');
  }
  await click('ثبت یادداشت جلسه');await visibleFooter('.p3-panel-footer');assert.equal(await ev("document.querySelector('.p3-record-screen textarea').value"),'');
  assert(await ev("document.querySelector('.clinical-note-suggestion button').disabled"),'Suggestions require a personal attempt');
  await input('textarea[aria-label="یادداشت شخصی"]',`در جلسه ${e.client} گفته اصلی، مانع و برنامه قابل انجام بعدی را با خود مراجع مرور کردم.`);
  for(let step=1;step<=4;step++){
   await click('بخش بعد');await visibleFooter('.p3-panel-footer');
   const label=await ev("document.querySelector('.p3-record-screen .p3-panel-scroll>textarea').getAttribute('aria-label')");
   await click('پیشنهاد برای '+label);await click('قرار دادن در این بخش');
   const current=await ev("document.querySelector('.p3-record-screen .p3-panel-scroll>textarea').value");assert(current.length>8);
   if(n===0&&step===1){await input(`textarea[aria-label=${JSON.stringify(label)}]`,'نوشته شخصی برای حفظ در ثبت.');await click('پیشنهاد برای '+label);await click('افزودن به نوشته من');assert((await ev("document.querySelector('.p3-record-screen .p3-panel-scroll>textarea').value")).startsWith('نوشته شخصی'));results.checks.appendPreservesManualNote=true;}
   if(n===0&&step===2){await input('[aria-label="مشاهده ثبت‌شده"]','در پاسخ، نگرانی از برداشت دیگران را بیان کرد.');await input('[aria-label="فرضیه فعلی من"]','نقش توجه به خود نیازمند بررسی است.');await input('[aria-label="داده مخالف یا نامعلوم"]','تعمیم تجربه به موقعیت‌های دیگر هنوز روشن نیست.');}
   if(n===0&&step===4){assert.equal(await ev("document.querySelectorAll('[aria-label=\"مسئول قدم بعد\"],[aria-label=\"موعد مرور\"]').length"),0);await b.shot('structured-note-and-suggestion');}
  }
  await click('بخش بعد');await visibleFooter('.p3-panel-footer');await ev("document.querySelector('.p3-record-screen .p3-panel-scroll>label input[type=checkbox]').click()");await click('ثبت جلسه و بازگشت به میز کار');await waitFor("Boolean(document.querySelector('.p3-header'))");const saved=await read();assert.equal(saved.attempts.length,n+1);assert(!saved.drafts[e.key]);if(n===0)assert(saved.attempts[0].recordContext.observation);results.sessions.push({key:e.key,turns:e.turns.length});console.log(`Completed ${e.key}: ${n+1}/26`);
 }
 await review(4);await ev("document.querySelector('.p3-ending').scrollIntoView({block:'start'})");await b.shot('month-end');const complete=await read();assert(complete.monthDone);assert.equal(complete.reviews.length,4);assert(await ev(`!!p3runtime.validateP3(JSON.parse(localStorage.getItem('${key}')))`));
 assert.deepEqual(results.supportTriggers,['SAM1-07','SAM2-01','SAM3-01']);results.checks.noRepeatedSupport=true;
 await fs.writeFile(new URL('completed-phase3-fictional.json',out),JSON.stringify(complete,null,2));await ev('window.__beforeR226Reload=true');await b.call('Page.reload');await waitFor("window.__beforeR226Reload!==true&&Boolean(document.querySelector('.p3-ending'))");assert.equal((await read()).attempts.length,26);results.checks.completedReload=true;
 await click('پرونده‌ها');await click('روژان');await click('یادداشت سوپرویژن');assert((await ev('document.body.innerText')).includes('یادداشت'));await b.shot('longitudinal-supervision');await click('یادگیری من');await b.shot('case-learning');
 await click('رزومه و رشد');await ev("document.querySelector('.p3-root>section details summary').click()");assert((await ev('document.body.innerText')).includes('در فرصت بعد'));await b.shot('growth-history');
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await click('پرونده‌ها');await wheelCheck('.p3-library-scroll');assert(await ev('document.documentElement.scrollWidth<=innerWidth'));await b.shot('mobile-files');
 results.errors=b.errors;assert.equal(b.errors.length,0);results.passed=true;await fs.writeFile(new URL('results.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify({passed:true,sessions:results.sessions.length,reviews:results.reviews.length,...results.checks}));
}catch(e){await fs.writeFile(new URL('interrupted-save.json',out),JSON.stringify(await read(),null,2)).catch(()=>{});await b.shot('failure').catch(()=>{});await fs.writeFile(new URL('failure.json',out),JSON.stringify({error:e.stack,results,errors:b.errors},null,2));throw e;}finally{await b.close();}
