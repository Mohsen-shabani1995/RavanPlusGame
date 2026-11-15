import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;const results=[];
try{
 for(const strong of [true,false]){
  await ev(`(async()=>{
   const m=await import('/src/initialClinical226.ts'),attempts=[];for(let i=0;i<11;i++){const n=m.initialClinicalNodesFor(attempts)[i],choice=${strong}?n.preferred:n.choices.findIndex((_,j)=>!m.initialChoiceIsPreferred(n.id,j,attempts));attempts.push({nodeId:n.id,choice,preferred:m.initialChoiceIsPreferred(n.id,choice,attempts),contentRevision:m.initialClinicalRevision,snapshot:m.initialClinicalSnapshot(n,choice),recordedAt:'2026-11-14T10:00:00.000Z'});}
   game.setState({step:'welcome',clinicalChoices:attempts,clinicalNoteSubmitted:true,probationEncounterIndex:1,probationAttempts:[],weeklySupervisionsCompleted:0,weeklySupervisionAttempts:[]});
  })()`);await delay(100);await ev("game.getState().setStep('probation-month')");await waitFor("Boolean(document.querySelector('.probation-month-screen'))");await click('شروع سوپرویژن هفته 1');
  const sup=await ev("(async()=>{const m=await import('/src/phaseOneSupervision.round226.ts');return m.phaseOneSupervisionForAnswers(content.phaseOneWeeklySupervisions[0],m.createPhaseOneSupervisionContext(game.getState().clinicalChoices));})()");
  for(let i=0;i<sup.nodes.length;i++){
   const n=sup.nodes[i],c=n.choices.find(c=>c.preferred);await click(c.text);assert((await ev("document.querySelector('.encounter-feedback').innerText")).includes(c.response));
   if(n.id==='S1-02'){assert(strong?c.response.includes('شاهد داریم'):c.response.includes('برنامه قابل بررسی'));await b.shot(strong?'p1-supervision-supported-feedback':'p1-supervision-no-unearned-praise');}
   const next=await ev("document.querySelector('.encounter-feedback button').textContent.trim()");await click(next);
  }
  await click(sup.goalSuggestions[0]);
  const count=await ev("document.querySelectorAll('.weekly-supervision-panel textarea').length");
  await ev("[...document.querySelectorAll('.weekly-supervision-panel textarea')].forEach((e,i)=>e.setAttribute('data-qa-note',i))");
  for(let i=0;i<count;i++)await input(`[data-qa-note="${i}"]`,'در فرصت بعد، اثر مشکل بر زندگی و برداشت موقت را با سؤال روشن و بازتاب بررسی می‌کنم.');
  await click('ثبت هدف رشد و یادداشت پرونده‌ها');await waitFor("Boolean(document.querySelector('.probation-month-screen'))");
  const a=await ev('game.getState().weeklySupervisionAttempts[0]');assert.equal(a.contentRevision,'p1-supervision-r226');assert.equal(a.initialClinicalEvidence.length,11);
  assert(await ev("Boolean(saves.validatedSave({format:'ravanplus-review',version:2,state:saves.snapshot()}))"));results.push({strong,contentRevision:a.contentRevision,validated:true});
 }
 assert.equal(b.errors.length,0);await fs.writeFile(new URL('phase1-supervision-results.json',out),JSON.stringify({passed:true,paths:results,errors:b.errors},null,2));console.log('P1 supervision evidence-conditioned feedback and save passed');
}catch(e){await b.shot('phase1-supervision-failure').catch(()=>{});await fs.writeFile(new URL('phase1-supervision-interrupted-fixture.json',out),JSON.stringify(await ev('saves.snapshot()'),null,2));throw e;}finally{await b.close();}
