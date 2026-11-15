import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const note='یادداشت شخصی که باید با خروج ناگهانی از مرورگر باقی بماند.';
const result={};
try{
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-two-workspace'});
 await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();
 await ev(`(async()=>{window.p2=await import('/src/phaseTwoData.generated.ts');const e=p2.phaseTwoEncounters[0];game.getState().changeDesk(d=>({...d,drafts:{[e.id]:{plan:{remember:'مرور گذشته',priorities:'برنامه مشخص برای مرور جلسه',watchFor:'تجربه مراجع'},record:{clientReport:'',therapistObservation:'',provisionalUnderstanding:'',unknowns:'',nextPlan:''},choices:e.nodes.map(n=>n.choices.findIndex(c=>c.preferred)),nodeIds:e.nodes.map(n=>n.id),node:e.nodes.length,quickNote:'',repairs:[]}}}));})()`);
 await click('مرور پرونده و شروع جلسه');await ev("document.querySelector('.p2-review-confirm input').click()");await click('ادامه جلسه ذخیره‌شده');
 await input('.p2-nil-record-fields textarea',note);
 await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.cinematic-welcome'))");await click('ادامه بازی ذخیره‌شده');await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();
 await click('مرور پرونده و شروع جلسه');await ev("document.querySelector('.p2-review-confirm input').click()");await click('ادامه جلسه ذخیره‌شده');
 result.noteSurvivesReload=(await ev("document.querySelector('.p2-nil-record-fields textarea').value"))===note;
 // Seed the four completed first-week sessions solely to exercise supervisor leave/resume.
 await ev(`(async()=>{window.p2=await import('/src/phaseTwoData.generated.ts');const rt=await import('/src/phaseTwoClinicalRuntime.ts');game.setState({phaseTwoAttempts:p2.phaseTwoEncounters.filter(e=>e.week===1).map(e=>{const choices=e.nodes.map(n=>n.choices.findIndex(c=>c.preferred));return {encounterId:e.id,nodeChoices:choices,nodeIds:e.nodes.map(n=>n.id),record:rt.phaseTwoDraft(e,choices,[]),preferred:true,preferredChoices:choices.length,totalChoices:choices.length,sessionGoal:'مرور',preSessionPlan:{remember:'',priorities:'',watchFor:''},repairs:[],completedAt:new Date().toISOString()};})});})()`);
 await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.cinematic-welcome'))");await click('ادامه بازی ذخیره‌شده');await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();
 result.seedAfterReload=await ev("({attempts:game.getState().phaseTwoAttempts.length,step:game.getState().step,text:document.body.innerText.slice(0,1600)})");
 await click('ورود به جلسه دکتر شعبانی');await click('ورود به سوپرویژن هفته 1');
 await ev("document.querySelector('.p2-supervision-choices button').click()");
 const picked=await ev("document.querySelector('.p2-supervision-choices button.selected').textContent");
 await input('.p2-supervision-note textarea',note);
 await click('پرونده بعدی');
 await click('بازگشت به میز کار');await click('ورود به جلسه دکتر شعبانی');await click('ورود به سوپرویژن هفته 1');
 result.supervisionPositionSurvives=(await ev("document.querySelector('.p2-doctor-panel h1').textContent")).includes('آرش');
 if(result.supervisionPositionSurvives)await click('پرونده قبلی');
 result.supervisionAnswerSurvives=(await ev("document.querySelector('.p2-supervision-choices button.selected')?.textContent"))===picked;
 result.runtimeErrors=b.errors;
 if(process.argv.includes('--after')){assert(result.noteSurvivesReload);assert(result.supervisionPositionSurvives);assert(result.supervisionAnswerSurvives);assert.equal(b.errors.length,0);}
 await fs.writeFile(new URL(process.argv.includes('--after')?'resume-after.json':'resume-before.json',out),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}catch(error){result.error=error.message;await fs.writeFile(new URL('resume-debug.json',out),JSON.stringify(result,null,2));throw error;}finally{await b.close();}
