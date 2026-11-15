import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url), b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const full=JSON.parse(await fs.readFile(new URL('../round-228/completed-phase3-fictional.json',import.meta.url),'utf8'));
const key='ravanplus-p3-r226:review-fictional-r223';
const results={weeks:[],emptyReviewBlocked:false,errors:[]};
const load=async week=>{
 await ev(`(async()=>{window.rt=await import('/src/phaseThreeRuntime.ts');window.data=await import('/src/phaseThreeData.ts');const full=${JSON.stringify(full)},s=structuredClone(full);s.attempts=s.attempts.filter(a=>data.phaseThreeEncounters.find(e=>e.key===a.encounter).week<=${week});s.reviews=s.reviews.filter(r=>r.week<${week});s.reviewDrafts={};s.drafts={};s.recordRevisions=[];s.monthDone=false;s.earnedResume=false;s.activeView='calendar';s.openingDone=true;const allowed=new Set(rt.p3Notices(s).map(n=>n.id));s.readNotices=s.readNotices.filter(id=>allowed.has(id));rt.validateP3(s);localStorage.setItem('${key}',JSON.stringify(s));})()`);
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-header'))");
 await ev("(async()=>{window.rt=await import('/src/phaseThreeRuntime.ts');window.data=await import('/src/phaseThreeData.ts');})()");
};
const fillPage=async()=>{
 const labels=await ev("[...document.querySelectorAll('.p3-supervision textarea')].map(t=>t.getAttribute('aria-label'))");
 for(const label of labels)await input(`[aria-label=${JSON.stringify(label)}]`,'بر اساس گفته و ترجیح مراجع، در جلسه بعد مانع تمرین و نتیجه واقعی آن را مرور می‌کنم.');
 await ev("(()=>{for(const e of document.querySelectorAll('.p3-supervision input[type=checkbox]'))if(!e.checked)e.click();})()");await delay(75);
};
try{
 await b.call('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});
 for(const week of [1,2,3,4]){
  await load(week);await click(week===4?'گفت‌وگوی پایان ماه':'جلسه سوپرویژن این هفته');
  if(week===1){
   for(let n=0;n<200;n++){
    if(await ev("[...document.querySelectorAll('button')].some(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد')"))break;
    await click('بخش بعد');
   }
   assert(await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد').disabled"));
   results.emptyReviewBlocked=true;results.emptyReviewMessage=await ev("document.querySelector('.p3-supervision-scroll').innerText");await b.shot('supervision-incomplete-final');
   for(let n=0;n<200;n++){if(await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='بخش قبل').disabled"))break;await click('بخش قبل');}
  }
  for(let n=0;n<300;n++){
   await fillPage();
   if(await ev("[...document.querySelectorAll('button')].some(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد')"))break;
   await click('بخش بعد');
  }
  assert(!await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد').disabled"));
  const before=await ev(`JSON.parse(localStorage.getItem('${key}'))`);
  // Two native clicks in the same browser task test an impatient double click.
  await ev("(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد');b.click();})()");await waitFor("Boolean(document.querySelector('.p3-header'))");
  const after=await ev(`JSON.parse(localStorage.getItem('${key}'))`);if(after.reviews.length!==week){await fs.writeFile(new URL('duplicate-review-reproduction.json',out),JSON.stringify(after,null,2));const rejected=await ev(`(()=>{try{rt.validateP3(JSON.parse(localStorage.getItem('${key}')));return false}catch{return true}})()`);await fs.writeFile(new URL('duplicate-review-proof.json',out),JSON.stringify({expected:week,actual:after.reviews.length,weeks:after.reviews.map(r=>r.week),rejected},null,2));}assert.equal(after.reviews.length,week);assert.deepEqual(after.attempts,before.attempts);
  const progress=await ev(`rt.p3Progress(JSON.parse(localStorage.getItem('${key}')))`);
  assert(await ev(`!!rt.validateP3(JSON.parse(localStorage.getItem('${key}')))`));
  if(week<4){assert.equal(progress.week,week+1);assert(progress.next);await click('مرور پرونده و شروع جلسه');const body=await ev('document.body.innerText');
   if(!await ev("Boolean(document.querySelector('.p3-chart-screen'))")){
    const readBtns=await ev("[...document.querySelectorAll('button')].filter(b=>b.textContent==='پیام و قدم بعد را خواندم').length");for(let i=0;i<readBtns;i++)await click('پیام و قدم بعد را خواندم');await click('تقویم');await click('مرور پرونده و شروع جلسه');
   }
   await waitFor("Boolean(document.querySelector('.p3-chart-screen'))");await b.shot(`single-week${week}-next-case`);
  }else assert(after.monthDone);
  await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.p3-header'))");
  const reopened=await ev(`JSON.parse(localStorage.getItem('${key}'))`);assert.deepEqual(reopened.reviews,after.reviews);
  await click('سوپرویژن');
  await ev(`document.querySelectorAll('.p3-root>section .p3-grid article')[${week-1}].querySelector('button').click()`);await waitFor("Boolean(document.querySelector('.p3-guided-supervision'))");
  assert(await ev("document.querySelector('h1').innerText.includes("+JSON.stringify(week===4?'جمع‌بندی':'سوپرویژن')+")"));
  results.weeks.push({week,reviewCount:after.reviews.length,next:progress.next?.key??null,monthDone:after.monthDone,reload:true,reopen:true,singleClick:true});console.log('PASS week',week);
 }
 results.errors=b.errors;assert.equal(b.errors.length,0);results.passed=true;
 await fs.writeFile(new URL('supervision-single-transitions-results.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}catch(e){await b.shot('supervision-single-transition-failure').catch(()=>{});await fs.writeFile(new URL('supervision-single-transition-failure.json',out),JSON.stringify({error:e.stack,results,errors:b.errors},null,2));throw e;}finally{await b.close();}
