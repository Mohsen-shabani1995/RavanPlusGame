// Exhaustive finite consent-tail combinations + actual transcript/save provenance.
// These tests are not clinical validation or a full browser playthrough.
const assert = require('node:assert/strict');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {phaseTwoEncounters:base}=require('../src/phaseTwoData.generated.ts');
const {phaseTwoEncounterForAnswers:resolve,phaseTwoEvidence:evidence,phaseTwoDraft:draft,phaseTwoContextAtEntry:contextFor,phaseTwoLatestAgreement:latest,caseReviewReady}=require('../src/phaseTwoClinicalRuntime.ts');
const {branchPhaseTwoEncounter:branch,phaseTwoAgreementFromChoices:agreement}=require('../src/phaseTwoBranches.round223.ts');
const {readPhaseTwoSave}=require('../src/phaseTwoSave.ts');
const {makeKamranRecovery,getKamranRecovery,KAMRAN_RECOVERY_KEY}=require('../src/phaseTwoKamranRecovery.ts');
const {phaseTwoDispositionForDesk}=require('../src/phaseTwoDispositionForDesk.ts');
const note={clientReport:'گزارش ثبت‌شده مراجع در همین جلسه',therapistObservation:'مشاهده مستقیم ثبت‌شده در جلسه',provisionalUnderstanding:'برداشت موقت و قابل بررسی',unknowns:'موارد نامعلوم برای مرور بیشتر',nextPlan:'قدم بعد و مسئول پیگیری روشن شود'};
function attempt(e,choices,context,repairs=[]){return {encounterId:e.id,nodeIds:e.nodes.map(n=>n.id),nodeChoices:choices,repairs,phaseTwoContext:context,preferredChoices:choices.filter(c=>c===0).length,totalChoices:e.nodes.length,preferred:false,sessionGoal:'مرور هدف و تجربه واقعی مراجع',preSessionPlan:{remember:'مرور سابقه',priorities:'روشن‌کردن قدم بعد',watchFor:'داده نامعلوم'},record:draft(e,choices,repairs),completedAt:'2026-11-13T10:00:00.000Z'};}
let paths=0,turns=0;
for(const source of base){
  const c=contextFor(source,[]);
  // Untouched historical authored data is the immutable R219 archive.
  for(const answers of [source.nodes.map(()=>-1),source.nodes.map(()=>0),source.nodes.map(()=>1)]) assert.deepEqual(resolve(source,answers,source.nodes.map(n=>n.id),c),source,'R219 fully answered AND unfinished preserve exact text');
  const initial=branch(source,[],[],c);
  const index=s=>initial.nodes.findIndex(n=>n.id.endsWith(`-${s}`));
  for(let k=0;k<initial.nodes[index('K4')].choices.length;k++)for(let m=0;m<2;m++)for(let a=0;a<2;a++)for(let t=0;t<2;t++)for(let z=0;z<2;z++){
    const target=initial.nodes.map(()=>0);for(const [s,v] of [['K4',k],['MEASURE',m],['CONSENT',a],['TEACH',t],['CLOSE',z]])target[index(s)]=v;
    const selected=initial.nodes.map(()=>-1),spoken=[];
    for(let i=0;i<selected.length;i++){
      const before=resolve(source,selected,initial.nodes.map(n=>n.id),c);
      assert(before.nodes[i].choices[target[i]],'rendered option exists');
      spoken.push(structuredClone(before.nodes[i]));selected[i]=target[i];
      const after=resolve(source,selected,initial.nodes.map(n=>n.id),c);
      assert.deepEqual(after.nodes.slice(0,i+1),spoken,'Later answers never rewrite spoken prompts/choices');turns++;
    }
    const rendered=resolve(source,selected,initial.nodes.map(n=>n.id),c);
    const report=draft(rendered,selected,[]),state=agreement(rendered,selected);
    const expected=t===0&&z===0?'agreed':'not-agreed';assert.equal(state.status,expected);
    assert(report.nextPlan.includes(state.status==='agreed'?'قدم پذیرفته‌شده':'توافق بر تکلیف ثبت نشده'));
    if(a!==0&&t!==0){assert(rendered.nodes[index('CLOSE')].clientLine.includes('هنوز توافق ندارم'));assert(!rendered.nodes[index('CLOSE')].clientLine.includes('ده دقیقه'));}
    const saved=attempt(rendered,selected,c);assert.deepEqual(evidence(source,saved).map(r=>r.node),rendered.nodes);
    assert.equal(latest(source.client,[saved]).status,expected);
    paths++;
  }
}
// Known R220 regressions: refusal path, notes and subsequent encounter all agree.
for(const key of ['ARA3','ROZ1','NIL5']){
 const source=base.find(e=>e.dialogueKey===key),c=contextFor(source,[]),e=branch(source,[],[],c),choices=e.nodes.map(()=>0);
 for(const s of ['K4','MEASURE','CONSENT','TEACH'])choices[e.nodes.findIndex(n=>n.id.endsWith(`-${s}`))]=1;
 const resolved=branch(source,choices,[],c),saved=attempt(resolved,choices,c);
 assert.equal(latest(source.client,[saved]).status,'not-agreed');
 const next=base.find(row=>row.client===source.client&&row.session===source.session+1),nextContext=contextFor(next,[saved]),nextView=branch(next,[],[],nextContext);
 assert.equal(nextContext.previousPlan,'not-agreed');assert(nextView.nodes[0].clientLine.includes('به تصمیم روشنی نرسیده'));assert(!nextView.nodes[0].clientLine.includes('توانستم'));
 assert.equal(nextView.nodes.length,13);
 // An actual fresh agreement later is valid; original weak choice is retained.
 choices[e.nodes.findIndex(n=>n.id.endsWith('-TEACH'))]=0;
 const repairedByNewConsent=branch(source,choices,[],c);assert.equal(agreement(repairedByNewConsent,choices).status,'agreed');
 assert(repairedByNewConsent.nodes.find(n=>n.id.endsWith('-TEACH')).choices[0].response.includes('موافقم'));
}
// All-good genuine sequence round-trips; context and notes don't manufacture a choice.
const all=[];
for(const source of base){const c=contextFor(source,all),e=branch(source,[],[],c),choices=e.nodes.map(()=>0);all.push(attempt(branch(source,choices,[],c),choices,c));}
assert.equal(readPhaseTwoSave({phaseTwoAttempts:all}).phaseTwoAttempts.length,20);
const damaged=structuredClone(all);damaged.find(a=>a.encounterId==='P2-W2-ARA-02').phaseTwoContext.previousPlan='not-agreed';
assert.throws(()=>readPhaseTwoSave({phaseTwoAttempts:damaged}));
const nil=base.find(e=>e.dialogueKey==='NIL7');const unsupported=structuredClone(all);unsupported.find(a=>a.encounterId===nil.id).phaseTwoContext.previousPlan='not-agreed';assert.equal(caseReviewReady('نیلوفر',unsupported),false,'No evidence of improvement from unsupported prior plan');
// Weak historical supervision can be recovered by a NEW consent/receipt/appointment.
const kam=all.filter(a=>a.encounterId.includes('KAM'));
const reviews=[{week:4,nodeIds:['SUP-P2-W4-KAM-02'],choices:[1],growthGoal:'باید مسئولیت و رضایت را تکمیل کنم',completedAt:'2026-11-13T11:00:00.000Z'}];
const before=JSON.stringify({kam,reviews});
assert.equal(makeKamranRecovery(kam,reviews,[0,1,0,0],'یادداشت واقعی پیگیری تازه با رضایت محدود'),null);
const recovery=makeKamranRecovery(kam,reviews,[0,0,0,0],'رضایت تازه فقط برای شعبانی، بدون تماس با شریک؛ وقت و مسئول پیگیری با پذیرش روشن شد.');
assert(recovery);const notes={[KAMRAN_RECOVERY_KEY]:JSON.stringify(recovery)};
assert(getKamranRecovery(kam,reviews,notes));assert.equal(JSON.stringify({kam,reviews}),before,'Never rewrite historical answer');
assert(phaseTwoDispositionForDesk('کامران',kam,reviews,notes).status.includes('هماهنگ‌شده'));
assert.equal(recovery.appointment.status,'accepted-not-attended');
const altered=structuredClone(recovery);altered.consentReply='رضایت فرضی';assert.equal(getKamranRecovery(kam,reviews,{[KAMRAN_RECOVERY_KEY]:JSON.stringify(altered)}),null);
assert.equal(getKamranRecovery(kam,reviews,{[KAMRAN_RECOVERY_KEY]:'bad json'}),null);
console.log(JSON.stringify({passed:true,revision:'R223',paths,turns,checks:['all authored consent-tail combinations','actual transcript stability','no inferred agreement','later explicit new consent','cross-session missing-plan branch','13 turns retained','R219 answered and blank unfinished archive','save roundtrip and context validation','Niloufar no unsupported closure','Kamran new review and consent without retroactive answer','received is not attended'],scope:'deterministic data/semantic state tests; not clinical or complete browser validation'},null,2));
