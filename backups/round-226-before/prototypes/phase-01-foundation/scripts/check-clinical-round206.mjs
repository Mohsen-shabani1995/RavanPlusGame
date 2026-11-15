import { build } from 'rolldown';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='../../artifacts/round-206';await fs.mkdir(out,{recursive:true});
await build({input:'scripts/clinical-test-entry.ts',platform:'node',output:{file:out+'/clinical-test-bundle.mjs',format:'esm'}});
globalThis.window={dispatchEvent(){}};
Object.defineProperty(globalThis,'localStorage',{value:{getItem(){return null},setItem(){},removeItem(){}}});
const m=await import('../../../artifacts/round-206/clinical-test-bundle.mjs');
const counts={};
for(const e of m.probationEncounters.slice(1)){
 assert.ok(e.nodes.length>=12,e.id);assert.equal(new Set(e.nodes.map(n=>n.id)).size,e.nodes.length);
 assert.ok(e.nodes.every(n=>n.choices.length===3 && n.choices.filter(c=>c.preferred).length===1));
 counts[e.id]=e.nodes.length;
 const old=m.legacyClinicalOrder[e.id];
 const legacy={nodeChoices:old.map((_,i)=>i%3)};
 const evidence=m.recordedSessionEvidence(e,legacy);
 assert.deepEqual(evidence.map(i=>i.node.id),old);
 const aligned=m.alignSessionDraft(e,{choices:legacy.nodeChoices,node:old.length});
 assert.ok(aligned.choices.includes(-1));assert.ok(aligned.node<e.nodes.length);
 assert.equal(aligned.choices.filter(c=>c>=0).length,old.length);
}
assert.ok(m.phaseOneWeeklySupervisions.every(w=>w.nodes.length===6));
const state=m.snapshot();
const attempts=m.probationEncounters.slice(1).map(e=>{
 const choices=e.nodes.map((n,i)=>i===2?1:0);
 return {encounterId:e.id,nodeIds:e.nodes.map(n=>n.id),nodeChoices:choices,preferredChoices:choices.filter(c=>c===0).length,totalChoices:choices.length,preferred:true,sessionGoal:e.goalSuggestion,preSessionPlan:{remember:'مرور جلسه قبلی در آزمون نمایشی',priorities:e.goalSuggestion,watchFor:e.openQuestions.join('؛ ')},record:m.draftFromConversation(e,choices),completedAt:'2026-11-05T00:00:00.000Z'};
});
const base={...state,step:'probation-month',clinicalNoteSubmitted:true,clinicalNoteDraft:{clientReport:'جلسه اول آزمایش نمایشی: نیلوفر از نگرانی، بازبینی و خواب گفت.',therapistObservation:'گفت‌وگوی نخست ثبت شد.',provisionalUnderstanding:'برداشت موقت، نه تشخیص قطعی.',unknowns:'موارد نیازمند پیگیری باقی است.',nextPlan:'مرور تغییر خواب و کار در جلسه دوم.'},resumeDraft:{...state.resumeDraft,fullName:'درمانگر آزمایشی'},probationAttempts:attempts,probationEncounterIndex:12,weeklySupervisionsCompleted:4,weeklySupervisionAttempts:m.phaseOneWeeklySupervisions.map(w=>({week:w.week,choices:w.nodes.map(()=>0),growthGoal:w.goalSuggestions[0],completedAt:'2026-11-05T00:00:00.000Z'}))};
const envelope=s=>({format:'ravanplus-review',version:2,state:s});
m.validatedSave(envelope(base));
const oldBase={...base,probationAttempts:attempts.map(a=>{const {nodeIds,...rest}=a;return {...rest,nodeChoices:m.legacyClinicalOrder[a.encounterId].map(()=>0)};})};m.validatedSave(envelope(oldBase));
assert.throws(()=>m.validatedSave(envelope({...base,probationAttempts:[{...attempts[0],nodeIds:['UNKNOWN']}]})));
const mah=attempts.find(a=>a.encounterId==='P1-MAH-02');assert.match(mah.record.clientReport,/بدتر|سخت‌تر/);
assert.match(mah.record.nextPlan,/همین روز/);
assert.match(attempts.find(a=>a.encounterId==='P1-MAH-03').record.nextPlan,/پایان صحنه به معنی رفع/);
const currentSafety=m.probationEncounters.find(e=>e.id==='P1-MAH-03').nodes.find(n=>n.id==='E3-02');
assert.equal(currentSafety.choices[1].gate,'safety');assert.match(currentSafety.choices[1].response,/فکرها هنوز/);
assert.ok(!m.probationEncounters.flatMap(e=>e.nodes).some(n=>n.choices.some(c=>c.response==='دکتر شعبانی باید سؤال را کامل کند.')));
for(const week of [2,3]){const index=week===2?4:8;await fs.writeFile(out+`/week-${week}.json`,JSON.stringify(envelope({...base,probationAttempts:attempts.filter(a=>m.probationEncounters.find(e=>e.id===a.encounterId).week<=week),probationEncounterIndex:index,weeklySupervisionsCompleted:week-1,weeklySupervisionAttempts:base.weeklySupervisionAttempts.filter(w=>w.week<week)}),null,2));}
await fs.writeFile(out+'/completed.json',JSON.stringify(envelope({...base,step:'phase-one-complete',monthReviewCompleted:true,monthReviewOutcome:'ادامه همکاری مشروط همراه برنامه رشد',nextChapterGrowthGoal:'ثبت روشن تغییرهای هر جلسه و مرور به‌موقع با سوپروایزر'}),null,2));
await fs.writeFile(out+'/checks.json',JSON.stringify({counts,supervisions:m.phaseOneWeeklySupervisions.map(w=>w.nodes.length),checks:['stable historical IDs','no fabricated historical answers','unfinished draft alignment','save old/new validation','malformed IDs rejected','worsening in actual note'],status:'passed'},null,2));
console.log(JSON.stringify({counts,checks:'passed'}));
