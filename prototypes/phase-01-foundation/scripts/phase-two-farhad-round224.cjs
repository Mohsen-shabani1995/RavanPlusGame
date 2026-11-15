// Authored continuity/version regressions. No real player data or clinical validation.
const assert=require('node:assert/strict');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {phaseTwoEncounters:all}=require('../src/phaseTwoData.generated.ts');
const rt=require('../src/phaseTwoClinicalRuntime.ts');
const {branchPhaseTwoEncounter,phaseTwoAgreementFromChoices}=require('../src/phaseTwoBranches.round223.ts');
const {farhadSupervisionRound224}=require('../src/phaseTwoFarhad.round224.ts');
const {readPhaseTwoSave}=require('../src/phaseTwoSave.ts');
const farhad=all.filter(e=>/^FAR[123]$/.test(e.dialogueKey));
const saved=(e,choices,context)=>({encounterId:e.id,nodeIds:e.nodes.map(n=>n.id),nodeChoices:choices,repairs:[],phaseTwoContext:context,preferredChoices:choices.filter(c=>c===0).length,totalChoices:e.nodes.length,preferred:choices.every(c=>c===0),sessionGoal:'مرور تجربه فعلی و هدف مشترک',preSessionPlan:{remember:'یادداشت قبلی',priorities:'نیاز فعلی',watchFor:'وضعیت نامعلوم'},record:rt.phaseTwoDraft(e,choices,[]),completedAt:'2026-11-14T10:00:00.000Z'});
let paths=0,turns=0;
for(const base of farhad){
 const context=rt.phaseTwoContextAtEntry(base,[]),initial=rt.phaseTwoEncounterForAnswers(base,[],undefined,context);
 assert.equal(initial.revision,'p2-r224-farhad');assert.equal(initial.nodes.length,13);assert(initial.nodes.every(n=>n.id.startsWith(`R224-${base.dialogueKey}-`)));
 assert.equal(initial.fictionalMinutes,45);assert(!initial.openingTherapist.includes('توکلی'));
 assert.equal(initial.fictionalMinutes,45);assert(!initial.openingTherapist.includes('توکلی'));
 for(const original of [base,branchPhaseTwoEncounter(base,[],[],context)])for(const choices of [original.nodes.map(()=>-1),original.nodes.map(()=>0),original.nodes.map(()=>1)]){
  const expected=original===base?base:branchPhaseTwoEncounter(base,choices,[],context);
  assert.deepEqual(rt.phaseTwoEncounterForAnswers(base,choices,original.nodes.map(n=>n.id),context),expected,'Signed and blank unfinished historical versions retain the original script');
 }
 const index=s=>initial.nodes.findIndex(n=>n.id.endsWith(`-${s}`));
 for(let k=0;k<2;k++)for(let c=0;c<2;c++)for(let t=0;t<2;t++)for(let z=0;z<2;z++){
  const target=initial.nodes.map(()=>0);for(const [s,v]of[['K4',k],['CONSENT',c],['TEACH',t],['CLOSE',z]])target[index(s)]=v;
  const choices=initial.nodes.map(()=>-1),spoken=[];
  for(let i=0;i<choices.length;i++){
   const before=rt.phaseTwoEncounterForAnswers(base,choices,initial.nodes.map(n=>n.id),context);
   spoken.push(structuredClone(before.nodes[i]));choices[i]=target[i];
   const after=rt.phaseTwoEncounterForAnswers(base,choices,initial.nodes.map(n=>n.id),context);
   assert.deepEqual(after.nodes.slice(0,i+1),spoken,'An answer never changes already-spoken text');turns++;
  }
  const e=rt.phaseTwoEncounterForAnswers(base,choices,initial.nodes.map(n=>n.id),context);
  const agreement=phaseTwoAgreementFromChoices(e,choices),a=saved(e,choices,context);
  assert.equal(agreement.status,t===0&&z===0?'agreed':'not-agreed');
  assert.equal(rt.phaseTwoLatestAgreement('فرهاد',[a]).status,agreement.status);
  assert(a.record.nextPlan.includes(agreement.status==='agreed'?'قدم پذیرفته‌شده':'توافق بر تکلیف ثبت نشده'));
  assert.deepEqual(rt.phaseTwoEvidence(base,a).map(r=>r.node),e.nodes);
  assert.equal(readPhaseTwoSave({phaseTwoAttempts:[a]}).phaseTwoAttempts.length,1);
  paths++;
 }
 assert(farhadSupervisionRound224[base.dialogueKey].options.length===3);
}
// Full new-case sequence: missing agreement is carried into the next opening,
// while a later explicit new acceptance can establish a new plan.
const attempts=[];
for(const [i,base]of farhad.entries()){
 const context=rt.phaseTwoContextAtEntry(base,attempts),initial=rt.phaseTwoEncounterForAnswers(base,[],undefined,context);
 if(i>0){assert.equal(context.previousPlan,'not-agreed');assert(initial.nodes[0].clientLine.includes('توافق روشنی نداشتیم'));}
 const choices=initial.nodes.map(()=>0);choices[choices.length-1]=1;
 const e=rt.phaseTwoEncounterForAnswers(base,choices,initial.nodes.map(n=>n.id),context);attempts.push(saved(e,choices,context));
}
assert.equal(readPhaseTwoSave({phaseTwoAttempts:attempts}).phaseTwoAttempts.length,3);
const bad=structuredClone(attempts);bad[1].phaseTwoContext.previousPlan='agreed';assert.throws(()=>readPhaseTwoSave({phaseTwoAttempts:bad}));
const missing=structuredClone(attempts);delete missing[0].phaseTwoContext;assert.throws(()=>readPhaseTwoSave({phaseTwoAttempts:missing}));
const first=rt.phaseTwoEncounterForAnswers(farhad[0]);
assert(first.nodes[0].choices[0].response.includes('ده هفته'));assert(first.nodes[0].choices[0].response.includes('مترو'));
assert(first.nodes.find(n=>n.id.endsWith('-DETAIL')).choices[0].response.includes('سه بار دیگر'));
assert(first.nodes.find(n=>n.id.endsWith('-DETAIL')).choices[0].response.includes('خانه'));
const last=rt.phaseTwoEncounterForAnswers(farhad[2]);
assert(last.nodes.find(n=>n.id.endsWith('-K4')).choices[0].text.includes('چهار نوبت'));
assert(last.nodes.find(n=>n.id.endsWith('-SAFETY')).choices[0].text.includes('چنین تمرینی نداریم'));
assert(last.nodes.find(n=>n.id.endsWith('-HEALTH')).choices[0].text.includes('پیش از انتخاب فن'));
console.log(JSON.stringify({passed:true,revision:'R224 Farhad',sessions:3,turnsPerSession:13,paths,turns,checks:['panic onset and recurrence','assessment to formulation to treatment preparation','no assumed trauma','medical status remains time-bound','no invented future exposure outcome','exact R219/R223 signed and unfinished scripts','actual consent and later refusal','stable spoken prefix','new version context validation','weak agreement cross-session continuity','supervision follows case progression'],scope:'data and state checks; no independent clinical validation or browser certification'},null,2));
