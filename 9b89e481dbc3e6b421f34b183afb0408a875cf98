import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { browser, delay } from './cdp.mjs';
const out = new URL('./', import.meta.url);
const b = await browser(out);
const { evaluate: ev, click, input, waitFor } = b;
const results = [];
try {
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-two-workspace'});
 await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");
 await b.connectStore();
 const es = await ev("(async()=>{window.p2 = await import('/src/phaseTwoData.generated.ts'); window.sup = await import('/src/PhaseTwoSupervision.tsx'); return p2.phaseTwoEncounters;})()");
 for (let ei = 0; ei < es.length; ei++) {
  const e = es[ei];
  await click('مرور پرونده و شروع جلسه');
  await waitFor("Boolean(document.querySelector('.p2-nil-chart'))");
  await ev("document.querySelector('.p2-review-confirm input').click()");
  await input('.p2-nil-goal textarea', `${e.goalSuggestion}؛ مرور داده واقعی و انتخاب قدم بعد با مراجع.`);
  await click('ورود به اتاق درمان');
  for (let ni = 0; ni < e.nodes.length; ni++) {
   const n = e.nodes[ni];
   assert((await ev("document.querySelector('.p2-current-cue').innerText")).includes(n.clientLine), n.id+' cue');
   if (e.dialogueKey === 'NIL5' && ni === 0) await b.shot('niloufar-opening');
   if (ni > 0) assert(await ev("Boolean(document.querySelector('.p2-last-exchange'))"), 'Previous reply remains available');
   const weak = (e.dialogueKey === 'NIL5' && ['NIL5-K4','NIL5-CONSENT'].includes(n.legacyId)) || (e.dialogueKey === 'ARA3' && n.legacyId === 'ARA3-K2') || (e.dialogueKey === 'ROZ1' && n.legacyId === 'ROZ1-K3') || (e.dialogueKey === 'SHI2' && n.legacyId === 'SHI2-SAFETY');
   const chosen = n.choices[weak ? 1 : 0];
   await click(chosen.text);
   if (e.dialogueKey === 'NIL5' && ni === 0) await b.shot('niloufar-listening-response');
   assert((await ev("document.querySelector('.p2-patient-bubble').innerText")).includes(chosen.response), n.id+' actual answer');
   assert(!(await ev("document.querySelector('.p2-session-sidebar').innerText")).includes(chosen.feedback), 'Teaching must be separate from patient scene');
   if (weak && e.dialogueKey !== 'ROZ1') {
    if (['NIL5-K4','NIL5-CONSENT'].includes(n.legacyId)) assert(await ev("document.querySelector('.primary-button.full').disabled"), 'No assumed consent after refusal');
    await click(n.choices[0].text);
    assert((await ev("document.querySelector('.p2-patient-bubble').innerText")).includes(n.choices[0].response));
   }
   if ((e.dialogueKey === 'ARA3' && ni === 3) || (e.dialogueKey === 'ROZ1' && ni === 7) || (e.dialogueKey === 'SHI2' && ni === 6)) await b.shot(e.dialogueKey+'-response');
   await click(ni+1 === e.nodes.length ? 'جمع‌بندی را خواندم؛ ادامه' : 'پاسخ را خواندم؛ ادامه');
   if (e.dialogueKey === 'KAM1' && ni === 0) {
    await click('توقف و ادامه بعداً'); await click('ذخیره و بازگشت به میز کار');
    await click('مرور پرونده و شروع جلسه');
    await ev("document.querySelector('.p2-review-confirm input').click()");
    await click('ادامه جلسه ذخیره‌شده');
    assert((await ev("document.querySelector('.p2-current-cue').innerText")).includes(e.nodes[1].clientLine));
   }
  }
  await click('خروج مراجع و ثبت یادداشت');
  await click('ثبت نسخه و مرور با دکتر شعبانی');
  if (await ev("Boolean(document.querySelector('.p2-review-confirm input'))")) await ev("document.querySelector('.p2-review-confirm input').click()");
  if(e.dialogueKey === 'ROZ1') {
   const text = await ev('document.body.innerText');
   assert(text.includes(e.nodes.find(n=>n.legacyId==='ROZ1-K3').choices[1].feedback));
   await b.shot('rozhan-specific-supervisor-feedback');
  }
  await click('ثبت برخورد و بازگشت به تقویم');
  assert.equal(await ev('game.getState().phaseTwoAttempts.length'),ei+1);
  results.push(e.id);
  console.log('Completed',e.dialogueKey);
  if (ei === es.length-1 || es[ei+1].week !== e.week) {
   await click('ورود به جلسه دکتر شعبانی');
   await click(`ورود به سوپرویژن هفته ${e.week}`);
   const week = es.filter(x=>x.week === e.week);
   for (let i=0;i<week.length;i++) {
    const c = await ev(`sup.coaching[${JSON.stringify(week[i].dialogueKey)}]`);
    if(week[i].dialogueKey === 'ROZ1') {
     assert((await ev("document.querySelector('.p2-supervision-evidence').innerText")).includes('پاسخِ گزینه دیگر'));
     await b.shot('weekly-supervision-linked-evidence');
    }
    await click(c[1]);
    await click(i+1===week.length ? 'جمع‌بندی و برنامه رشد' : 'پرونده بعدی');
   }
   await input('.p2-doctor-panel textarea', 'در جلسه بعد، پرسش را به هدف همان مراجع و پاسخ واقعی وصل می‌کنم و موارد نامعلوم را جدا ثبت می‌کنم.');
   await ev("document.querySelector('.p2-review-confirm input').click()");
   await click('ثبت سوپرویژن و ادامه مسیر');
  }
 }
 await click('مرور نهایی ماه');
 await click('ادامه مرور');
 await ev("[...document.querySelectorAll('.p2-growth-evidence input')].slice(0,2).forEach(e=>e.click())");
 await delay(100);
 await click('ادامه مرور');
 await b.shot('month-handoffs');
 await click('ادامه مرور');
 await input('.p2-doctor-panel textarea','در فصل بعد، نتیجه واقعی تمرین‌ها و نیازهای باقی هر پرونده را از یادداشت قبلی دنبال می‌کنم.');
 await ev("document.querySelector('.p2-review-confirm input').click()");
 await click('ثبت کارنامه و حفظ مسیر ماه بعد');
 assert(await ev('game.getState().phaseTwoMonthReviewCompleted'));
 await fs.writeFile(new URL('completed-fictional-playthrough.json',out), JSON.stringify(await ev('saves.snapshot()'),null,2));
 await b.call('Page.reload'); await waitFor("Boolean(document.querySelector('.cinematic-welcome'))");
 await click('ادامه بازی ذخیره‌شده'); await b.connectStore();
 assert.equal(await ev('game.getState().phaseTwoAttempts.length'),20);
 assert.equal(await ev('game.getState().phaseTwoSupervisions.length'),4);
 assert(await ev('game.getState().phaseTwoMonthReviewCompleted'));
 assert.equal(b.errors.length,0);
 await fs.writeFile(new URL('playthrough-results.json',out),JSON.stringify({passed:true,results,weak:['NIL5-K4 plan blocked until clarification', 'NIL5-CONSENT blocked until clarification','ARA3-K2 repaired','ROZ1-K3 unrepaired','SHI2-SAFETY repaired'],pauseResume:'KAM1',reload:'20 encounters + 4 supervisions + month report',errors:b.errors,scope:'isolated browser, fictional fixture, selected branches only; not clinical validation'},null,2));
 console.log('PASS',results.length,'sessions, four supervisions, month ending, reload');
} catch(error) {
 await b.shot('failure').catch(()=>{});
 await fs.writeFile(new URL('failure.json',out),JSON.stringify({message:error.message,stack:error.stack,results,errors:b.errors},null,2));
 console.error(error); process.exitCode=1;
} finally { await b.close(); }
