// Uses the real store and normal source mapper with constructed saved-state data.
// Storage is isolated in memory: never reads or changes a player's browser save.
const assert=require('node:assert/strict');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const storage=new Map();let writes=0;
global.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>{writes++;storage.set(key,value);},removeItem:key=>storage.delete(key)};
global.window={dispatchEvent:()=>{}};
const {useGameStore}=require('../src/state/useGameStore.ts');
const {makeP3Source,canEnterP3}=require('../src/phaseThreeSource.ts');
const {freshP3,validateP3,p3PriorAgreement,p3Notices}=require('../src/phaseThreeRuntime.ts');
const {phaseThreeEncounters}=require('../src/phaseThreeData.ts');
const {phaseTwoEncounters}=require('../src/phaseTwoData.generated.ts');
const {probationEncounters}=require('../src/phaseOneData.ts');
const {freshDesk,reviseRecord}=require('../src/deskModel.ts');
const {readPhaseTwoSave}=require('../src/phaseTwoSave.ts');
const rt=require('../src/phaseTwoClinicalRuntime.ts');
const {branchPhaseTwoEncounter}=require('../src/phaseTwoBranches.round223.ts');
const nil=require('../src/phaseTwoNiloufarClosure.ts');
const kam=require('../src/phaseTwoKamranRecovery.ts');
const clone=x=>JSON.parse(JSON.stringify(x));
const record=id=>({clientReport:`گزارش مستقل ${id}`,therapistObservation:`مشاهده مستقل ${id}`,provisionalUnderstanding:`برداشت موقت ${id}`,unknowns:`مجهول واقعی ${id}`,nextPlan:`برنامه ثبت‌شده ${id}`});
const baseTime=Date.now()-3600000;
const at=i=>new Date(baseTime+i*1000).toISOString();
let desk=freshDesk();const attempts=[];
for(const [index,base] of phaseTwoEncounters.entries()){
 if(base.id===nil.NILOUFAR_FINAL_ID){
  const pre=nil.makeNiloufarPreclosing(attempts);assert(pre);pre.at=at(index-0.5);desk.quickNotes[nil.NILOUFAR_PRE_KEY]=JSON.stringify(pre);
 }
 const context=rt.phaseTwoContextAtEntry(base,attempts);
 const initial=branchPhaseTwoEncounter(base,[],[],context);const choices=initial.nodes.map(()=>0);
 const lastForClient=!phaseTwoEncounters.some(e=>e.client===base.client&&e.session>base.session);
 if(lastForClient&&['آرش','روژان','فرهاد','شیوا','کامران'].includes(base.client)){
  for(const suffix of ['CONSENT','TEACH','CLOSE'])choices[initial.nodes.findIndex(n=>n.id.endsWith(`-${suffix}`))]=1;
 }
 const e=branchPhaseTwoEncounter(base,choices,[],context);
 attempts.push({encounterId:e.id,nodeIds:e.nodes.map(n=>n.id),nodeChoices:choices,repairs:[],phaseTwoContext:context,preferredChoices:choices.filter(c=>c===0).length,totalChoices:e.nodes.length,preferred:choices.every(c=>c===0),sessionGoal:'هدف واقعی مرور پرونده و برنامه',preSessionPlan:{remember:'مرور سابقه',priorities:'هدف مشترک',watchFor:'مجهول‌ها'},record:rt.phaseTwoDraft(e,choices,[]),completedAt:at(index)});
}
const final=attempts.find(a=>a.encounterId===nil.NILOUFAR_FINAL_ID);
const pre=JSON.parse(desk.quickNotes[nil.NILOUFAR_PRE_KEY]);
const closure={version:1,contactId:nil.NILOUFAR_FINAL_ID,outcome:'limited-ending',at:new Date(Date.parse(final.completedAt)+100).toISOString(),preclosingAt:pre.at,evidenceSignature:nil.niloufarEvidenceSignature(attempts,true),note:'جمع‌بندی واقعی هدف محدود و برنامه بازگشت نیلوفر',...nil.niloufarClosingDialogue['limited-ending']};
desk.quickNotes[nil.NILOUFAR_CLOSING_KEY]=JSON.stringify(closure);
assert.equal(nil.getNiloufarClosure(attempts,desk.quickNotes).outcome,'limited-ending');
const reviews=[1,2,3,4].map(week=>{const sessions=phaseTwoEncounters.filter(e=>e.week===week);return {week,nodeIds:sessions.map(e=>`SUP-${e.id}`),choices:sessions.map(()=>1),growthGoal:'نیاز دارم قدم بعد و مسئولیت را روشن کنم.',completedAt:at(40+week)};});
for(const review of reviews){desk.quickNotes[`p2-supervision-w${review.week}-revision`]='r223';for(const e of phaseTwoEncounters.filter(e=>e.week===review.week))desk.quickNotes[`p2-supervision-w${review.week}-${e.caseId}`]=`راهنمای ثبت‌شده هفته ${review.week} برای ${e.client}؛ برنامه واقعی بازیکن`;} 
const recovery=kam.makeKamranRecovery(attempts,reviews,[0,0,0,0],'رضایت محدود تازه فقط برای شعبانی؛ دریافت و نوبت ثبت شدند و مراقبت هنوز انجام نشده است.');assert(recovery);
desk.quickNotes[kam.KAMRAN_RECOVERY_KEY]=JSON.stringify(recovery);
const ara=attempts.find(a=>phaseTwoEncounters.find(e=>e.id===a.encounterId).client==='آرش');
desk=reviseRecord(desk,ara.encounterId,ara.record,{...ara.record,clientReport:'آخرین اصلاح واقعی گزارش آرش؛ باید به فصل سوم برسد.'},'اصلاح نگارشی واقعی');
desk.addenda.push({id:'unique-note',client:'آرش',encounterId:ara.encounterId,revisions:[{at:at(50),text:'نسخه قدیمی یادداشت تکمیلی'},{at:at(51),text:'آخرین یادداشت تکمیلی واقعی آرش برای ادامه'}]});
const p1=probationEncounters.map(e=>({encounterId:e.id,record:record(e.id),nodeChoices:[],preferredChoices:0,totalChoices:0,preferred:false,completedAt:at(-10)}));
useGameStore.setState({resumeDraft:{...useGameStore.getState().resumeDraft,fullName:'بازیکن مسیر اصلی'},avatarDraft:{...useGameStore.getState().avatarDraft,gender:'man'},clinicalNoteSubmitted:true,clinicalNoteDraft:record('P1-NIL-01'),probationAttempts:p1,phaseTwoAttempts:attempts,phaseTwoSupervisions:reviews,phaseTwoMonthReviewCompleted:true,desk,earnedResumeSkills:['مهارت ثبت‌شده ماه دوم']});
assert.equal(readPhaseTwoSave(useGameStore.getState()).phaseTwoAttempts.length,20,'Seeded normal-route P2 save passes its real import validator');
const before=JSON.stringify(useGameStore.getState()),rawBefore=JSON.stringify([...storage]),writesBefore=writes;
const source=makeP3Source(false);
assert(canEnterP3());assert.equal(source.id,attempts[0].completedAt);assert.equal(source.name,'بازیکن مسیر اصلی');assert.equal(source.gender,'man');
assert(source.history.every(h=>h.fixture===false));assert.equal(new Set(source.history.map(h=>h.id)).size,source.history.length);
for(const id of ['P1-NIL-01',...p1.map(a=>a.encounterId),...attempts.map(a=>a.encounterId)])assert(source.history.some(h=>h.id===id),`${id} carries forward`);
assert(source.history.find(h=>h.id===ara.encounterId).note.report.includes('آخرین اصلاح واقعی'));
assert(source.history.find(h=>h.id==='PRIOR-ADDENDUM-unique-note').note.report.includes('آخرین یادداشت تکمیلی واقعی'));
assert(source.history.some(h=>h.client==='آرش'&&h.label.includes('سوپرویژن هفته 4')));
assert(source.history.find(h=>h.id==='P2-NIL-ACTUAL-CLOSURE').note.report.includes(closure.patientReply));
assert(source.niloufar.includes('پایان مشترک'));assert(!phaseThreeEncounters.some(e=>e.client==='نیلوفر'));
assert(source.kamran.includes('روز کاری اول'));assert(source.kamran.includes('به معنی انجام جلسه نیست'));
assert(source.history.find(h=>h.id==='P2-KAM-ACTUAL-SUPPORT-REVIEW').note.report.includes(recovery.consentReply));
const p3=freshP3(source,false);validateP3(clone(p3));
for(const name of ['آرش','روژان','فرهاد','شیوا']){
 assert.equal(source.agreement[name],false,`${name} remains without an agreed plan`);
 const first=phaseThreeEncounters.find(e=>e.client===name);assert.equal(p3PriorAgreement(first,p3),false);
}
assert.deepEqual(p3Notices(p3).map(n=>n.id),['welcome']);
assert.equal(JSON.stringify(useGameStore.getState()),before);assert.equal(JSON.stringify([...storage]),rawBefore);assert.equal(writes,writesBefore,'Source transfer is read-only');
source.inheritedSkills.push('تغییر فقط در کپی آزمایش');assert(!useGameStore.getState().earnedResumeSkills.includes('تغییر فقط در کپی آزمایش'));
const fixture=makeP3Source(true);assert.equal(fixture.id,'review-fictional-r223');assert(fixture.history.every(h=>h.fixture));assert(!fixture.history.some(h=>h.id==='P2-KAM-ACTUAL-SUPPORT-REVIEW'));
// A missing/invalid closure or support record never becomes a completed treatment.
useGameStore.setState({desk:{...desk,quickNotes:{...desk.quickNotes,[nil.NILOUFAR_CLOSING_KEY]:'{invalid',[kam.KAMRAN_RECOVERY_KEY]:'{invalid'}}});
const pending=makeP3Source(false);assert(pending.niloufar.includes('نیازمند تکمیل'));assert(!pending.kamran.includes('روز کاری اول'));assert.equal(pending.id,source.id);
assert(!pending.history.some(h=>['P2-NIL-ACTUAL-CLOSURE','P2-KAM-ACTUAL-SUPPORT-REVIEW'].includes(h.id)));
useGameStore.setState({phaseTwoMonthReviewCompleted:false});assert.equal(canEnterP3(),false);
console.log(JSON.stringify({passed:true,sourceMode:'normal, fixture=false',sessionsCarried:new Set(['P1-NIL-01',...p1.map(a=>a.encounterId),...attempts.map(a=>a.encounterId)]).size,historyItems:source.history.length,weakAgreementsPreserved:4,checks:['latest amended record','prior supervision instructions','latest addendum','actual Niloufar closure and no P3 visit','Kamran new consent plus accepted-not-attended appointment','stable source ID','closed gate before monthly review','initial future referrals hidden','P2 state and persistence unchanged by source transfer','fixture separation'],scope:'constructed production-shaped state in isolated memory; no real browser/player data read or changed'},null,2));
