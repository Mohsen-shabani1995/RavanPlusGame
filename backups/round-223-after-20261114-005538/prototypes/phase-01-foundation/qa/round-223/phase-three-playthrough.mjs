import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const results={sessions:[],reviews:[],checks:{}};
const read=()=>ev("JSON.parse(localStorage.getItem('ravanplus-p3-r223:review-fictional-r223'))");
async function notices(){await click('پیام‌ها'+((await ev("[...document.querySelectorAll('.p3-nav button')].find(b=>b.textContent.startsWith('پیام‌ها')).textContent")).slice('پیام‌ها'.length)));let count=await ev("[...document.querySelectorAll('button')].filter(b=>b.textContent==='پیام و قدم بعد را خواندم').length");for(let i=0;i<count;i++)await click('پیام و قدم بعد را خواندم');await click('تقویم');}
async function review(week){await click(week===4?'گفت‌وگوی پایان ماه':'جلسه سوپرویژن این هفته');await waitFor("Boolean(document.querySelector('.p3-supervision'))");const saved=await read();const expected=saved.attempts.filter(a=>data.find(e=>e.key===a.encounter).week===week).flatMap(a=>a.answers.filter(x=>!x.preferred));const shown=await ev("document.querySelectorAll('.p3-supervision input[type=checkbox]').length");assert.equal(shown,expected.length);await ev("document.querySelectorAll('.p3-supervision input[type=checkbox]').forEach(x=>x.click())");const n=await ev("document.querySelectorAll('.p3-supervision textarea').length");for(let i=0;i<n;i++)await input(`.p3-supervision textarea:nth-of-type(1)`, '');
 // Select each label by DOM position; the native setter drives the actual React handler.
 for(let i=0;i<n;i++){await ev(`(()=>{const e=document.querySelectorAll('.p3-supervision textarea')[${i}];Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'یادداشت شخصی برای پیگیری هدف، مانع و برنامه متناسب در جلسه آینده.');e.dispatchEvent(new Event('input',{bubbles:true}));})()`);await delay(60);}
 if(week===1)await b.shot('phase3-week1-supervision');await click('ثبت سوپرویژن و برنامه بعد');await waitFor("Boolean(document.querySelector('.p3-header'))");results.reviews.push({week,allFlaggedVisible:shown});}
let data;
try{
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-opening'))");
 data=await ev("(async()=>{window.p3data=await import('/src/phaseThreeData.ts');window.p3runtime=await import('/src/phaseThreeRuntime.ts');return p3data.phaseThreeEncounters;})()");assert.equal(data.length,26);assert(data.every(e=>e.turns.length>=10));assert.equal(new Set(data.map(e=>e.client)).size,8);assert(!data.some(e=>e.client==='نیلوفر'));
 await b.shot('phase3-opening');for(let i=0;i<3;i++)await click('ادامه');await click('ورود به میز کار');await waitFor("Boolean(document.querySelector('.p3-header'))");
 assert.equal(await ev("document.querySelectorAll('.p3-appointment').length"),4);assert(!(await ev('document.body.innerText')).includes('ارجاع نیما'));
 await notices();await b.shot('phase3-week1-desk');
 for(let n=0;n<data.length;n++){
  const e=data[n];if(n&&data[n-1].week!==e.week)await review(data[n-1].week);
  if(await ev("Boolean(document.querySelector('.p3-unread'))"))await notices();
  await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p3-chart-columns'))");
  await ev("document.querySelector('.p3-chart-columns input[type=checkbox]').click()");await input('textarea[aria-label="هدف جلسه"]',`مرور پرونده ${e.client}، تجربه قبلی و توافق بر قدم قابل انجام این جلسه.`);await click('ورود به اتاق درمان');await waitFor("Boolean(document.querySelector('.p3-session'))");
  if(n===0)await b.shot('phase3-rozhan-session');if(e.key==='ARA6')await b.shot('phase3-arash-session');if(e.key==='NIM1')await b.shot('phase3-nima-session');
  for(let i=0;i<e.turns.length;i++){
   const t=e.turns[i];const chosen=(i===2? t.choices.find(c=>!c.preferred):t.choices.find(c=>c.preferred))??t.choices[0];
   await ev(`document.querySelector('[data-choice-id="${chosen.id}"]').click()`);await delay(60);
   if(n===0&&i===1){const before=await read();await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.p3-header'))");await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p3-session'))");const after=await read();assert.deepEqual(after.drafts[e.key].answers,before.drafts[e.key].answers);results.checks.partialReload=true;}
   await click(i+1===e.turns.length?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');
  }
  await click('ثبت یادداشت جلسه');await waitFor("Boolean(document.querySelector('.p3-note'))");assert.equal(await ev("document.querySelectorAll('.p3-note textarea')[1].value"),'');await input('textarea[aria-label="یادداشت شخصی"]',`در جلسه ${e.client} نکته اصلی، مانع اجرای برنامه و قدم بعد را با خود مراجع مرور کردم.`);await click('ساخت پیش‌نویس برای بخش‌های خالی');await ev("document.querySelector('.p3-note input[type=checkbox]').click()");await click('ثبت جلسه و بازگشت به میز کار');await waitFor("Boolean(document.querySelector('.p3-header'))");const saved=await read();assert.equal(saved.attempts.length,n+1);assert(!saved.drafts[e.key]);results.sessions.push({key:e.key,turns:e.turns.length,answers:saved.attempts.at(-1).answers.length});console.log(`Completed ${e.key}: ${n+1}/26`);
 }
 await review(4);await ev("document.querySelector('.p3-ending').scrollIntoView({block:'start'})");await b.shot('phase3-month-end');const complete=await read();assert(complete.monthDone);assert.equal(complete.reviews.length,4);await ev('(async()=>{const r=await import("/src/phaseThreeRuntime.ts");return !!r.validateP3('+JSON.stringify(complete)+');})()');
 await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.p3-ending'))");assert.equal((await read()).attempts.length,26);results.checks.completedReload=true;
 await click('پرونده‌ها');assert((await ev('document.body.innerText')).includes('نیلوفر · پایان فصل دوم'));
 await ev("[...document.querySelectorAll('.p3-file summary')].find(s=>s.textContent.startsWith('روژان')).click()");await b.shot('phase3-longitudinal-chart');
 results.errors=b.errors;assert.equal(b.errors.length,0);results.passed=true;await fs.writeFile(new URL('phase-three-results.json',out),JSON.stringify(results,null,2));await fs.writeFile(new URL('completed-phase3-fictional.json',out),JSON.stringify(await read(),null,2));console.log(JSON.stringify({passed:true,sessions:results.sessions.length,reviews:results.reviews.length,...results.checks}));
}catch(e){await b.shot('phase3-failure').catch(()=>{});await fs.writeFile(new URL('phase-three-failure.json',out),JSON.stringify({error:e.stack,results,errors:b.errors},null,2));throw e;}finally{await b.close();}
