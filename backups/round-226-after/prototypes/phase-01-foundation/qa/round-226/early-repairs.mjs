import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const results={encounters:[],checks:{}};
try{
 for(const [index,key,weak] of [[8,'P1-MAH-02',true],[12,'P1-MAH-03',false],[9,'P1-NIL-04',false],[7,'P1-KIA-01',false]]){
  await b.call('Page.navigate',{url:`http://127.0.0.1:5176/?review=probation-month&encounter=${index}&screen=session`});
  await waitFor("Boolean(document.querySelector('.full-clinical-session-screen'))");await b.connectStore();
  const encounter=await ev(`(async()=>{const rev=await import('/src/phaseOneClinical.round226.ts');return rev.currentPhaseOneEncounter(content.probationEncounters.find(e=>e.id==='${key}'));})()`);
  for(let i=0;i<encounter.nodes.length;i++){
   const node=encounter.nodes[i],choice=node.choices.find(c=>c.preferred===!weak)??node.choices[0];
   assert(await ev(`document.querySelector('.current-dialogue-node').innerText.includes(${JSON.stringify(node.clientLine)})`),`${key} current wording ${i}`);
   await click(choice.text);assert(await ev(`document.querySelector('.inline-client-response').innerText.includes(${JSON.stringify(choice.response)})`));
   if(key==='P1-MAH-02'&&i===encounter.nodes.length-2)await b.shot('p1-mahtab-same-day-handoff');
   await click(i+1===encounter.nodes.length?'رفتن به جمع‌بندی جلسه':'پاسخ را خواندم؛ ادامه گفت‌وگو');
  }
  await click(key.includes('MAH')?'ثبت تحویل به دکتر شعبانی؛ ادامه مراقبت در مرکز':'رفتن به ثبت پرونده جلسه');
  assert((await ev("[...document.querySelectorAll('.record-form-grid textarea')].map(e=>e.value)")).every(v=>v===''));
  assert(await ev("[...document.querySelectorAll('.clinical-note-suggestion button')].every(b=>b.disabled)"));
  await input('.record-form-grid textarea','برداشت شخصی آزمایشی: وضعیت امروز و قدم بعد را جدا ثبت می‌کنم.');
  await click('پیشنهاد برای برنامه و تداوم');await click('قرار دادن در این بخش');
  const plan=await ev("[...document.querySelectorAll('.record-form-grid textarea')].at(-1).value");
  if(key.includes('MAH'))assert(plan.includes('دکتر محسن شعبانی')&&plan.includes('همین حالا'));
  assert((await ev("document.querySelector('.record-form-grid textarea').value")).startsWith('برداشت شخصی'));
  results.encounters.push({key,turns:encounter.nodes.length,weakPath:weak,blankNotes:true,plan});
 }
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=clinical-session'});await waitFor("Boolean(document.querySelector('.clinical-session-screen'))");await b.connectStore();
 await ev("game.setState({clinicalChoices:[]})");
 for(let i=0;i<11;i++){
  const node=await ev(`(async()=>{const m=await import('/src/initialClinical226.ts');return m.initialClinicalNodesFor(game.getState().clinicalChoices)[${i}];})()`);
  const chosen=node.id==='N03'?3:node.id==='N09'?2:node.preferred;
  await click(node.choices[chosen]);await click('پاسخ را خواندم؛ ادامه گفت‌وگو');
 }
 const history=await ev('game.getState().clinicalChoices');assert.equal(history.length,11);assert(history.every(a=>a.contentRevision==='p1-nil1-r226'&&a.snapshot&&a.preferred));results.checks.initialSessionSnapshotAndAcceptableAlternatives=true;
 await b.shot('p1-initial-session-complete');
 results.errors=b.errors;assert.equal(b.errors.length,0);results.passed=true;await fs.writeFile(new URL('early-repairs-results.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify({passed:true,encounters:results.encounters.length,...results.checks}));
}catch(e){await b.shot('early-repairs-failure').catch(()=>{});await fs.writeFile(new URL('early-repairs-failure.json',out),JSON.stringify({error:e.stack,results,errors:b.errors},null,2));throw e;}finally{await b.close();}
