import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),key='ravanplus-p3-r226:review-fictional-r223';
const seed=JSON.parse(await fs.readFile(new URL('../round-228/before-sam1.json',import.meta.url),'utf8'));
await fs.mkdir(out,{recursive:true});
const results=[];
for(const variant of ['legacy','fresh']){
 const b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
 const read=()=>ev(`JSON.parse(localStorage.getItem('${key}'))`);
 const modules=()=>ev("(async()=>{window.rt=await import('/src/phaseThreeRuntime.ts');window.data=await import('/src/phaseThreeData.ts');window.safety=await import('/src/phaseThreeSafety.ts');window.brief=await import('/src/phaseThreeBriefAssessment.ts');window.legacy=await import('/src/phaseThreeSafetyContent.ts');})()");
 try{
  await modules();
  await ev(`(()=>{const s=${JSON.stringify(seed)},e=data.phaseThreeEncounters.find(x=>x.key==='SAM1'),prior=rt.p3PriorAgreement(e,s),answers=[];for(const base of e.turns.slice(0,7)){const t=rt.resolveP3Turn(base,prior,answers);answers.push(rt.p3Answer(t,t.choices.find(c=>c.preferred)));}const work={step:3,choices:legacy.supportContentFor('SAM1-07').turns.slice(0,3).map(t=>t.options.find(o=>o.acceptable).id),route:'supervisor',received:true};s.drafts.SAM1={encounter:'SAM1',answers,goal:'مرور حال امروز و ادامه ارزیابی خلق سامان',note:rt.blankP3Note(),personalNote:'',priorAgreement:prior,reviewed:true,view:'session',node:6,...(${JSON.stringify(variant)}==='legacy'?{safetyWork:{'SAM1-07':work}}:{})};rt.validateP3(s);localStorage.setItem('${key}',JSON.stringify(s));})()`);
  const original=await read();
  await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-header'))");await modules();await click('مرور پرونده و شروع جلسه');
  const assertNoConsultation=async()=>{assert.equal(await ev("document.querySelectorAll('.p3-current-support,[data-support-route],[data-support-receipt],[data-support-complete]').length"),0);assert(!(await ev("document.querySelector('.p3-dialogue').innerText")).includes('دکتر شعبانی'));};
  await assertNoConsultation();
  if(variant==='fresh'){
   for(let step=0;step<2;step++){
    const id=await ev(`brief.briefAssessmentFor('SAM1-07').turns[${step}].options.find(o=>o.acceptable).id`);
    await ev(`document.querySelector('[data-assessment-choice="${id}"]').click()`);await delay(75);
    if(step===1)assert.equal(await ev("[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='پاسخ را خواندم؛ ادامه')"),false,'Do not advance before the final response is read');
    const prior=structuredClone((await read()).drafts.SAM1);
    await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.p3-header'))");await modules();await click('مرور پرونده و شروع جلسه');
    assert.deepEqual((await read()).drafts.SAM1,prior);
    // The first response is not persisted as an unread gate; the second one is.
    if(step===1){assert(await ev("Boolean(document.querySelector('[data-assessment-read]'))"));await click('پاسخ را خواندم');}
    await assertNoConsultation();
   }
   const d=(await read()).drafts.SAM1;assert.equal(d.safetyWork['SAM1-07'].mode,'assessment-r229');assert.equal(d.safetyWork['SAM1-07'].step,2);assert.equal(d.safetyWork['SAM1-07'].assessmentReviewed,true);assert(!d.safetyActions);
  }else{
   assert.equal(await ev("document.querySelectorAll('.p3-brief-assessment').length"),0,'Already answered legacy assessment must not repeat');
   assert.deepEqual((await read()).drafts.SAM1.safetyWork,original.drafts.SAM1.safetyWork);
  }
  await b.shot(`${variant}-continue-without-consultation`);await click('پاسخ را خواندم؛ ادامه');
  const count=await ev("data.phaseThreeEncounters.find(e=>e.key==='SAM1').turns.length");
  for(let i=7;i<count;i++){
   const id=await ev(`(()=>{const s=JSON.parse(localStorage.getItem('${key}')),d=s.drafts.SAM1,e=data.phaseThreeEncounters.find(e=>e.key==='SAM1'),t=rt.resolveP3Turn(e.turns[${i}],d.priorAgreement,d.answers);return t.choices.find(c=>['SAM1-08','SAM1-12'].includes(t.id)?!c.preferred:c.preferred).id;})()`);
   await ev(`document.querySelector('[data-choice-id="${id}"]').click()`);await delay(70);await assertNoConsultation();assert.equal(await ev("document.querySelectorAll('.p3-brief-assessment').length"),0);await click(i+1===count?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');
  }
  const drafted=await ev(`(()=>{const s=JSON.parse(localStorage.getItem('${key}')),d=s.drafts.SAM1,e=data.phaseThreeEncounters.find(e=>e.key==='SAM1');return rt.p3NoteDraft(e,d.answers,d.safetyActions,d.safetyWork);})()`);
  assert(!JSON.stringify(drafted).includes('روز کاری بعد ساعت ۱۰'));assert(!JSON.stringify(drafted).includes('پاسخ مسئول دریافت شد'));
  await click('ثبت یادداشت جلسه');await input('[aria-label="یادداشت شخصی"]','یادداشت شخصی آزمایشی از ادامه جلسه سامان؛ ارزیابی انجام‌شده و کارکرد امروز.');
  for(const label of ['گفته‌های مراجع و اتفاق‌های جلسه','برداشت من و دلیل آن','موضوع‌های باقی و سؤال‌های باز','توافق و برنامه جلسه بعد']){await click('بخش بعد');await input(`textarea[aria-label="${label}"]`,'ثبت آزمایشی همین بخش از جلسه سامان؛ فقط اطلاعات و توافق واقعی.');}
  await click('بخش بعد');await ev("document.querySelector('.p3-panel-scroll>label input[type=checkbox]').click()");await click('ثبت جلسه و بازگشت به میز کار');await waitFor("Boolean(document.querySelector('.p3-header'))");
  const saved=await read(),attempt=saved.attempts.at(-1);assert.equal(saved.attempts.length,11);assert.equal(attempt.encounter,'SAM1');assert.deepEqual(saved.attempts.slice(0,10),original.attempts);assert(!attempt.safetyActions);if(variant==='legacy')assert.deepEqual(attempt.safetyWork,original.drafts.SAM1.safetyWork);
  await modules();assert(await ev(`Boolean(rt.validateP3(JSON.parse(localStorage.getItem('${key}'))))`));assert((await ev('document.body.innerText')).includes('جلسه سوپرویژن این هفته'));assert.equal(await ev(`rt.p3Notices(JSON.parse(localStorage.getItem('${key}'))).filter(n=>n.id==='supervisor-report-SAM1').length`),0);
  await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.p3-header'))");assert.deepEqual((await read()).attempts,saved.attempts);await b.shot(`${variant}-saman-recorded-supervision-ready`);
  assert.equal(b.errors.length,0);results.push({variant,passed:true,priorAttemptsPreserved:10,samanRecorded:true,supervisionAvailable:true,noConsultationPanel:true,noNewReportNotice:true,noInventedFollowup:true,reload:true,errors:b.errors});
 }catch(error){await b.shot(`${variant}-failure`).catch(()=>{});await fs.writeFile(new URL(`${variant}-failure.json`,out),JSON.stringify({error:error.stack,save:await read()},null,2));throw error;}finally{await b.close();}
}
await fs.writeFile(new URL('saman-session-continuation-results.json',out),JSON.stringify({passed:true,results},null,2));console.log(JSON.stringify({passed:true,results}));
