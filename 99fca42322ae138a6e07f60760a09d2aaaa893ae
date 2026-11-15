import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { browser, delay } from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const goal='برای ماه بعد نتیجه تمرین را در پرونده مرور و با مراجع درباره قدم بعد گفت‌وگو می‌کنم.';
const results={};
async function openMonth(){await click('مرور نهایی ماه');await click('ادامه مرور');}
async function goGoal(){await click('ادامه مرور');await click('ادامه مرور');}
try{
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-two-workspace'});
 await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();
 const seed=JSON.parse(await fs.readFile(new URL('../round-219/completed-fictional-playthrough.json',import.meta.url),'utf8'));
 seed.phaseTwoMonthReviewCompleted=false;delete seed.desk.quickNotes['phase2-month-growth'];delete seed.desk.quickNotes['phase2-month-evidence'];delete seed.desk.quickNotes['phase2-month-draft'];
 await ev(`game.setState(${JSON.stringify(seed)})`);await delay(200);
 await openMonth();await ev("document.querySelectorAll('.p2-growth-evidence input')[0].click();document.querySelectorAll('.p2-growth-evidence input')[1].click()");await delay(100);await goGoal();await input('.p2-doctor-panel textarea',goal);
 await click('بازگشت به میز کار');await openMonth();
 results.selectedAfterClose=await ev("document.querySelectorAll('.p2-growth-evidence input:checked').length");await goGoal();results.goalAfterClose=await ev("document.querySelector('.p2-doctor-panel textarea').value");
 await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.cinematic-welcome'))");await click('ادامه بازی ذخیره‌شده');await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();
 await openMonth();results.selectedAfterReload=await ev("document.querySelectorAll('.p2-growth-evidence input:checked').length");await goGoal();results.goalAfterReload=await ev("document.querySelector('.p2-doctor-panel textarea').value");
 await ev("document.querySelector('.p2-review-confirm input').click()");await click('پایان ماه دوم · حفظ پرونده‌ها برای ادامه');
 results.saved=await ev("({goal:game.getState().desk.quickNotes['phase2-month-growth'],evidence:game.getState().desk.quickNotes['phase2-month-evidence'],draft:game.getState().desk.quickNotes['phase2-month-draft']??null,completed:game.getState().phaseTwoMonthReviewCompleted})");results.errors=b.errors;
 assert.equal(results.selectedAfterClose,2);assert.equal(results.selectedAfterReload,2);assert.equal(results.goalAfterClose,goal);assert.equal(results.goalAfterReload,goal);assert.equal(results.saved.goal,goal);assert.equal(results.saved.evidence.split('\n').length,2);assert.equal(results.saved.draft,null);assert.equal(results.saved.completed,true);assert.equal(b.errors.length,0);
 await fs.writeFile(new URL('month-draft-results.json',out),JSON.stringify({passed:true,...results},null,2));console.log(JSON.stringify({passed:true,...results}));
}catch(error){await fs.writeFile(new URL('month-draft-failure.json',out),JSON.stringify({error:error.message,results,errors:b.errors},null,2));throw error;}finally{await b.close();}
