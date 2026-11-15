import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { browser, delay } from './cdp.mjs';
const out=new URL('./',import.meta.url);const b=await browser(out);const {evaluate,click}=b;const reports=[];
try {
 await evaluate(`game.setState({step:'probation-month',clinicalNoteSubmitted:true,supervisionReviewed:true,weeklySupervisionsCompleted:1,clinicalNoteDraft:{clientReport:'روایت اولیه',therapistObservation:'مشاهده',provisionalUnderstanding:'برداشت موقت',unknowns:'مجهول',nextPlan:'پایش هفته'}})`);await delay(150);
 await click('آماده‌سازی برخورد بعدی');await click('کمک برای تدوین برنامه از پرونده');await click('رفتن به اتاق درمان');
 const firstAnswer=await evaluate("content.probationEncounters[1].nodes[0].choices.find(c=>c.preferred).text");await click(firstAnswer);await click('پاسخ را خواندم؛ ادامه گفت‌وگو');
 assert.equal(await evaluate("game.getState().desk.drafts['P1-NIL-02'].node"),1);
 await b.call('Page.reload');await b.waitFor("Boolean(document.querySelector('.cinematic-welcome'))");await click('ادامه بازی ذخیره‌شده');await b.connectStore();await click('آماده‌سازی برخورد بعدی');await click('رفتن به اتاق درمان');
 assert.equal(await evaluate("game.getState().desk.drafts['P1-NIL-02'].node"),1);
 assert((await evaluate('document.body.innerText')).includes(await evaluate('content.probationEncounters[1].nodes[1].clientLine')));
 reports.push('Unfinished follow-up dialogue resumes after mandatory chart reopening with its plan, selected choice and next node preserved.');
 assert(await evaluate(`(async()=>{const m=await import('/src/deskModel.ts');const d=m.freshDesk();const a=m.appointmentFor(d,'P1-NIL-02');return !!m.validateAppointment(d,'P1-NIL-02',{...a,day:1},new Set()) && !!m.validateAppointment(d,'P1-NIL-02',a,new Set(['P1-NIL-02'])) && !!m.validateAppointment(d,'P1-NIL-02',{...a,time:'07:00'},new Set());})()`));
 const legacy=await evaluate('saves.snapshot()');delete legacy.desk;
 await evaluate(`localStorage.setItem('ravanplus-phase-01-prototype',JSON.stringify({state:${JSON.stringify(legacy)},version:0}))`);
 await b.call('Page.reload');await b.waitFor("Boolean(document.querySelector('.cinematic-welcome'))");await click('ادامه بازی ذخیره‌شده');await b.connectStore();
 assert.equal(await evaluate('game.getState().desk.ledger.length'),1);assert.equal(await evaluate('game.getState().clinicalNoteDraft.nextPlan'),'پایش هفته');
 reports.push('Legacy round202 save migrates note and one session ledger; invalid/out-of-order/completed reschedules are rejected.');
 assert.equal(b.errors.length,0);await fs.writeFile(new URL('recovery-results.json',out),JSON.stringify({passed:true,reports,errors:b.errors},null,2));console.log('PASS',reports);
}catch(e){await b.shot('recovery-failure').catch(()=>{});console.error(e);console.error(b.errors);process.exitCode=1;}finally{await b.close();}
