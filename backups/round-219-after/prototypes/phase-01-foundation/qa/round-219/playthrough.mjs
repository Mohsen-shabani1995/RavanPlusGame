import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { browser, delay } from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url), b=await browser(out), {evaluate:ev,click,input,waitFor}=b;
const results=[];
try {
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-two-workspace'});
 await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))"); await b.connectStore();
 const es=await ev("(async()=>{window.p2=await import('/src/phaseTwoData.generated.ts');window.sup=await import('/src/phaseTwoSupervisionPlans.ts');return p2.phaseTwoEncounters;})()");
 assert(es.every(e=>e.revision==='p2-r219'));
 for(let ei=0;ei<es.length;ei++){
  const e=es[ei];
  const pending=await ev("[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith('ابتدا نامه ارجاع'))?.textContent");
  if(pending){
   await click(pending);
   assert((await ev('document.body.innerText')).includes(e.client));
   const available=await ev("[...document.querySelectorAll('.p2-referral-grid button')].filter(b=>b.textContent==='نامه و اولین وقت را خواندم').length");
   for(let i=0;i<available;i++)await click('نامه و اولین وقت را خواندم');
   if(e.client==='فرهاد')await b.shot('farhad-referral');
   await click('تقویم');
  }
  await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p2-nil-chart'))");
  const priorNotes=await ev("document.body.innerText");
  if(e.week>1 && e.phaseSession>1)assert(priorNotes.includes('یادداشت‌های من از راهنمایی دکتر شعبانی'),e.id+' supervisor note follows chart');
  await ev("document.querySelector('.p2-review-confirm input').click()");
  await input('.p2-nil-goal textarea',`${e.goalSuggestion}؛ مرور تجربه و برنامه توافقی با مراجع.`);
  await click('ورود به اتاق درمان');
  assert((await ev('document.body.innerText')).includes(e.openingTherapist));
  for(let ni=0;ni<e.nodes.length;ni++){
   const n=e.nodes[ni];assert((await ev("document.querySelector('.p2-current-cue').innerText")).includes(n.clientLine));
   const weak=e.dialogueKey==='NIL5' && ni===1;
   const picked=n.choices[weak?1:0];await click(picked.text);
   assert((await ev("document.querySelector('.p2-patient-bubble').innerText")).includes(picked.response));
   assert(!(await ev("document.querySelector('.p2-session-sidebar').innerText")).includes(picked.feedback));
   if(weak){assert.equal(await ev("Boolean(document.querySelector('.p2-repair-action'))"),false);await b.shot('no-inline-coaching');}
   if(['MAH1','ARA3','KAM1'].includes(e.dialogueKey)&&ni===0)await b.shot(e.dialogueKey+'-opening');
   await click(ni+1===e.nodes.length?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');
  }
  await click('خروج مراجع و ثبت یادداشت');
  assert(await ev("[...document.querySelectorAll('.p2-nil-record-fields textarea')].every(e=>e.value==='')"),'note starts blank');
  assert(await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='ساخت پیش‌نویس برای بخش‌های خالی').disabled"));
  await input('.p2-nil-record-fields textarea',`گزارش شخصی من از جلسه ${e.client}: ${e.nodes[0].choices[0].response}`);
  await click('ساخت پیش‌نویس برای بخش‌های خالی');
  assert((await ev("document.querySelector('.p2-nil-record-fields textarea').value")).startsWith('گزارش شخصی من'));
  if(ei===0)await b.shot('personal-note');
  await click('مرور یادداشت و ثبت جلسه');await click('تأیید ثبت و بازگشت به تقویم');
  assert.equal(await ev('game.getState().phaseTwoAttempts.length'),ei+1);assert.equal(await ev(`Boolean(game.getState().desk.drafts[${JSON.stringify(e.id)}])`),false,'completed session clears unfinished draft');results.push(e.id);console.log('Completed',e.dialogueKey);
  if(ei===es.length-1||es[ei+1].week!==e.week){
   await click('ورود به جلسه دکتر شعبانی');await click(`ورود به سوپرویژن هفته ${e.week}`);
   const week=es.filter(x=>x.week===e.week);
   for(let i=0;i<week.length;i++){
    const plan=await ev(`sup.supervisionPlans[${JSON.stringify(week[i].dialogueKey)}]`);
    await click(plan.options[0]);
    await input('.p2-supervision-note textarea',`یادداشت شخصی من برای ${week[i].client}: ${plan.followUp}`);
    if(i===0)await b.shot('week'+e.week+'-supervision');
    await click(i+1===week.length?'جمع‌بندی و یادداشت رشد من':'پرونده بعدی');
   }
   await input('.p2-doctor-panel textarea','برای رشد خودم، در جلسه بعد تجربه هفته و نتیجه برنامه را پیش از تصمیم تازه مرور می‌کنم.');
   await ev("document.querySelector('.p2-review-confirm input').click()");await click('ثبت سوپرویژن و ادامه مسیر');assert.equal(await ev(`Boolean(game.getState().desk.quickNotes['p2-supervision-w${e.week}-draft'])`),false,'completed supervision clears draft');
  }
 }
 await click('مرور نهایی ماه');await b.shot('month-opening');await click('ادامه مرور');
 await ev("[...document.querySelectorAll('.p2-growth-evidence input')].slice(0,2).forEach(e=>e.click())");await delay(150);
 await b.shot('month-clinical-learning');await click('ادامه مرور');await b.shot('month-case-outcomes');await click('ادامه مرور');
 await input('.p2-doctor-panel textarea','در ماه بعد نتیجه تمرین واقعی، نیازهای باقی و تصمیم مشترک را از یادداشت قبلی دنبال می‌کنم.');
 await ev("document.querySelector('.p2-review-confirm input').click()");await b.shot('month-next-chapter');
 await click('پایان ماه دوم · حفظ پرونده‌ها برای ادامه');
 assert(await ev('game.getState().phaseTwoMonthReviewCompleted'));
 const snapshot=await ev('saves.snapshot()');await fs.writeFile(new URL('completed-fictional-playthrough.json',out),JSON.stringify(snapshot,null,2));
 await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.cinematic-welcome'))");await click('ادامه بازی ذخیره‌شده');await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();
 assert.equal(await ev('game.getState().phaseTwoAttempts.length'),20);assert.equal(await ev('game.getState().phaseTwoSupervisions.length'),4);assert(await ev('game.getState().phaseTwoMonthReviewCompleted'));assert.equal(b.errors.length,0);
 await fs.writeFile(new URL('results.json',out),JSON.stringify({passed:true,encounters:results,supervisions:4,blankNotes:true,personalNotesPersist:true,noRoutineInlineCorrection:true,referralGate:true,reload:true,errors:b.errors,scope:'isolated fictional browser playthrough; preferred branches plus one weak choice, not clinical validation'},null,2));
 console.log('PASS all20 /4weekly /month /reload');
}catch(err){await b.shot('failure').catch(()=>{});await fs.writeFile(new URL('failure.json',out),JSON.stringify({message:err.message,stack:err.stack,results,errors:b.errors},null,2));throw err;}
finally{await b.close();}
