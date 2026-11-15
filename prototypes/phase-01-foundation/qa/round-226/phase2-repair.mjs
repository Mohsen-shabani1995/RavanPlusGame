import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
try{
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-two-workspace'});await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();
 const result=await ev(`(async()=>{
  window.p2=await import('/src/phaseTwoData.generated.ts');window.p2r=await import('/src/phaseTwoClinicalRuntime.ts');
  window.target=p2.phaseTwoEncounters.find(e=>e.dialogueKey==='FAR1');const before=p2.phaseTwoEncounters.slice(0,p2.phaseTwoEncounters.indexOf(target));const attempts=[];
  const record={clientReport:'گزارش فرضی مخصوص آزمون رابط',therapistObservation:'مشاهده فرضی مخصوص آزمون رابط',provisionalUnderstanding:'برداشت فرضی برای آزمون رابط',unknowns:'مجهول‌های فرضی مخصوص آزمون رابط',nextPlan:'برنامه فرضی مخصوص آزمون رابط'};
  for(const base of before){const context=p2r.phaseTwoContextAtEntry(base,attempts),choices=[];let e=p2r.phaseTwoEncounterForAnswers(base,choices,undefined,context);const ids=e.nodes.map(n=>n.id);for(let i=0;i<ids.length;i++){e=p2r.phaseTwoEncounterForAnswers(base,choices,ids,context);choices.push(e.nodes[i].choices.findIndex(c=>c.preferred));}attempts.push({encounterId:base.id,nodeChoices:choices,nodeIds:ids,preferredChoices:choices.length,totalChoices:choices.length,preferred:true,phaseTwoContext:context,sessionGoal:'هدف فرضی',preSessionPlan:{remember:'سابقه فرضی',priorities:'اولویت فرضی',watchFor:'نیاز فرضی'},record});}
  const state=game.getState();game.setState({phaseTwoAttempts:attempts,phaseTwoSupervisions:[{week:1,choices:[],growthGoal:'هدف فرضی'}],desk:{...state.desk,drafts:{},quickNotes:{...state.desk.quickNotes,['p2-referral-read-'+target.caseId]:'خوانده شد برای آزمون'}}});return {id:target.id,before:attempts.length};
 })()`);
 await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p2-nil-chart'))");await ev("document.querySelector('.p2-review-confirm input').click()");await input('.p2-nil-goal textarea','مرور زمان شروع نشانه‌ها، عوامل پزشکی و برنامه متناسب برای همین مراجعه.');await click('ورود به اتاق درمان');
 const nodeCount=await ev('p2r.phaseTwoEncounterForAnswers(target).nodes.length');
 for(let i=0;i<nodeCount;i++){
  const n=await ev(`(()=>{const d=game.getState().desk.drafts[target.id];return p2r.phaseTwoEncounterForAnswers(target,d.choices,d.nodeIds,d.phaseTwoContext,d.repairs).nodes[${i}];})()`);
  assert(n.id.startsWith('R226-'));const c=n.choices.find(c=>c.preferred);await click(c.text);assert((await ev("document.querySelector('.p2-patient-bubble').innerText")).includes(c.response));await click(i+1===nodeCount?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');
 }
 await click('خروج مراجع و ثبت یادداشت');assert(await ev("[...document.querySelectorAll('.p2-nil-record-fields textarea')].every(e=>e.value==='')"));
 const labels=await ev("[...document.querySelectorAll('textarea')].map(e=>({label:e.getAttribute('aria-label'),placeholder:e.placeholder}))");await fs.writeFile(new URL('phase2-note-fields.json',out),JSON.stringify(labels,null,2));
 await input('.p2-nil-record-fields textarea','نوشته شخصی من: شروع نشانه و نیاز به مرور داده پزشکی را جدا می‌کنم.');
 await click('پیشنهاد برای برنامه و تداوم');await click('قرار دادن در این بخش');
 assert((await ev("document.querySelector('.p2-nil-record-fields textarea').value")).startsWith('نوشته شخصی'));
 await b.shot('p2-authored-note-and-suggestion');assert.equal(b.errors.length,0);await fs.writeFile(new URL('phase2-repair-results.json',out),JSON.stringify({passed:true,...result,turns:nodeCount,blankNotes:true,manualPreserved:true,errors:b.errors},null,2));console.log('Phase 2 current Farhad dialogue and note UI passed');
}catch(e){await b.shot('phase2-repair-failure').catch(()=>{});await fs.writeFile(new URL('phase2-repair-failure.json',out),JSON.stringify({error:e.stack,errors:b.errors},null,2));throw e;}finally{await b.close();}
