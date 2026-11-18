import assert from 'node:assert/strict';
import { stripTypeScriptTypes } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const cache=new Map();const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function getModule(file){
 if(!file.endsWith('.json')&&!file.endsWith('.ts'))file+='.ts';
 if(cache.has(file))return cache.get(file);
 const text=readFileSync(file,'utf8');
 const m=file.endsWith('.json')?new vm.SyntheticModule(['default'],function(){this.setExport('default',JSON.parse(text));},{identifier:file,context}):new vm.SourceTextModule(stripTypeScriptTypes(text,{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;
}
async function load(name){const m=getModule(resolve(here,'../src',name));if(m.status==='unlinked')await m.link((id,parent)=>getModule(resolve(dirname(parent.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
const api={...(await load('phaseFourDialogue')),...(await load('phaseFourContent'))};
const {p4Encounters,p4Frames,p4Answer,p4Agreement,p4CareAfter,p4Context,p4IsEligible}=api;
assert.equal(p4Encounters.length,68);
assert.equal(new Set(p4Encounters.map(e=>e.caseId)).size,11);
assert.equal(p4Encounters.filter(e=>!e.conditional).length,45);
assert(p4Encounters.every(e=>e.durationMinutes===45));
let paths=0,answers=0;
function run(e,{entry='completed',mode='appropriate',facts={},quality='appropriate',privacy,caseStatus='active_targeted'}={}){
 const ctx={revision:'p4-r237',entryStatus:entry,priorAgreement:{status:entry==='notAgreed'?'declined':entry==='unknown'?'unknown':'agreed',text:'برنامه ثبت‌شده'},answers:[],facts,caseState:{status:caseStatus,agreement:{status:'agreed',text:'برنامه ثبت‌شده'}},privacy,seed:'qa:'+e.id};
 for(let i=0;i<100;i++){
  const frames=p4Frames(e,ctx);assert.equal(new Set(frames.map(f=>f.id)).size,frames.length,`duplicate ${e.id}`);
  const frame=frames.find(f=>!ctx.answers.some(a=>a.frameId===f.id));
  if(!frame){
   const ending=frames.findIndex(f=>f.id.endsWith('-SUMMARY')||f.id.endsWith('-CLOSE')||f.kind==='exchange'&&f.phase==='closing');
   if(ending>=0)assert(frames.slice(ending).every(f=>f.kind==='exchange'),`Question after final closing: ${e.id}`);
   const appointment=ctx.answers.find(a=>a.phase==='continuation-agreement');
   if(appointment)for(const t of e.raw.turns.filter(t=>t.appointmentVariants)){
    const answer=ctx.answers.find(a=>a.frameId===t.id),key=appointment?.effects?.appointmentAgreed===true?'agreed':'pending';
    assert.equal(answer?.therapistText,t.appointmentVariants[key].therapistText,`Closing contradicts appointment: ${e.id}`);
    assert.equal(answer?.patientText,t.appointmentVariants[key].patientText,`Patient closing contradicts appointment: ${e.id}`);
   }
   const task=ctx.answers.find(a=>a.phase==='task-agreement'&&a.choiceId);
   if(task?.effects?.taskStatus==='pending'||task?.effects?.taskStatus==='declined')assert(ctx.answers.some(a=>a.frameId===`${e.id}-TASK-FOLLOWUP`),`Unresolved task barrier: ${e.id}`);
   paths++;answers+=ctx.answers.length;return ctx;
  }
  let c;
  if(frame.kind==='decision'){
   assert(frame.choices.length>0,frame.id);assert(frame.choices.every(c=>typeof c.reply==='string'&&c.text),frame.id);
   const control=frame.phase.endsWith('agreement')||frame.phase.startsWith('practice-')||['medical-consent','referral-consent','care-coordination','care-preference'].includes(frame.phase);
   c=control?(mode==='decline'?frame.choices.find(c=>c.id.endsWith('-declined')||c.id.endsWith('-decline')||c.id.endsWith('-pending')):mode==='stop'||mode==='interrupt'&&frame.phase==='practice-action'?frame.choices.find(c=>c.id.endsWith('-stop')):mode==='transfer'&&frame.phase==='care-preference'?frame.choices.find(c=>c.id.endsWith('-transfer')):mode==='pause'&&frame.phase==='care-preference'?frame.choices.find(c=>c.id.endsWith('-pause')):undefined)??frame.choices[0]:frame.choices.find(c=>c.quality===quality)??frame.choices[0];
  }
  ctx.answers.push(p4Answer(frame,c));
 }
 throw new Error(`Did not finish ${e.id}`);
}
for(const e of p4Encounters){
 for(const entry of ['completed','partial','notDone','notAgreed','unknown']){
  for(const mode of ['appropriate','decline','stop'])run(e,{entry,mode});
 }
 for(const quality of ['partial','problematic'])run(e,{quality});
}
// The authored patient's availability is not chosen by clicking a scheduling outcome.
const arash=p4Encounters.find(e=>e.id==='P4-W1-ARA-09');
const arashRun=run(arash),appointment=arashRun.answers.find(a=>a.phase==='continuation-agreement');
assert(!appointment.choiceId);assert.equal(appointment.effects.appointmentAgreed,true);
const uncertain={...arash,raw:{...arash.raw,appointmentContinuation:{status:'needs_rebooking',therapistText:'چه زمانی می‌توانید برای مشخص‌کردن وقت با پذیرش هماهنگ کنید؟',patientText:'برنامه کاری‌ام هنوز مشخص نیست؛ فردا به پذیرش خبر می‌دهم.'}}};
const reschedule=run(uncertain),pendingAppointment=reschedule.answers.find(a=>a.phase==='continuation-agreement');
assert.equal(pendingAppointment.effects.appointmentAgreed,false);
assert.equal(p4CareAfter(uncertain,{answers:reschedule.answers,facts:{}},{status:'active_targeted',agreement:{status:'unknown',text:''}}).nextDueDay,undefined);
const spaced=run(p4Encounters.find(e=>e.caseId==='FAR'&&e.day===44),{caseStatus:'spaced_review'});
assert.equal(spaced.answers.find(a=>a.phase==='continuation-agreement').effects.intervalDays,14);
const nim=p4Encounters.find(e=>e.id==='P4-W1-NIM-07');
const declined=run(nim,{mode:'decline'});
assert(!declined.answers.some(a=>a.phase==='practice-report'));
assert(declined.answers.some(a=>a.branchId.startsWith('practice:not-consented')));
assert(!declined.answers.some(a=>a.effects?.actualERPMinutes>0));
const stopped=run(nim,{mode:'stop'});assert(!stopped.answers.some(a=>a.effects?.actualERPMinutes>0));
const interrupted=run(nim,{mode:'interrupt'});assert(interrupted.answers.some(a=>a.effects?.practiceStarted===true));assert(interrupted.answers.some(a=>a.effects?.practicePartial===true));assert(!interrupted.answers.some(a=>a.phase==='practice-report'));assert(!interrupted.answers.some(a=>a.patientText.includes('امروز اجرا نکردیم')));
const performed=run(nim);assert(performed.answers.some(a=>a.effects?.actualERPMinutes===2));
const role=run(p4Encounters.find(e=>e.id==='P4-W2-NIM-08'));assert(!role.answers.some(a=>a.effects?.actualERPMinutes>0));
const par=p4Encounters.find(e=>e.id==='P4-W4-PAR-08');
const parNo=run(par,{mode:'decline'});assert(parNo.answers.some(a=>a.branchId==='practice:prior-not-performed'));
const parYes=run(par);assert(!parYes.answers.some(a=>a.branchId==='practice:prior-not-performed'));
const shiva=p4Encounters.find(e=>e.id==='P4-SHI-ACTIVE-D54');
for(const status of ['accepted','unanswered','declined','agreed','unknown','acknowledged_request']){
 const c=run(shiva,{facts:{shivaReferralStatus:status}});const a=c.answers.find(a=>a.turnId.endsWith('Q06'));assert(a&&a.patientText);
 if(status==='unknown')assert(!a.patientText.includes('درخواست را گرفته‌اند'));
}
const roz=p4Encounters.find(e=>e.id==='P4-W2-ROZ-09');
assert(run(roz).answers.some(a=>a.effects?.practicePerformed===true));
assert(!run(roz,{quality:'problematic'}).answers.some(a=>a.effects?.practicePerformed===true));
const far=p4Encounters.find(e=>e.day===22&&e.caseId==='FAR');
assert(!run(far).answers.some(a=>a.branchId==='medical:reviewed-activity'));
assert(run(far,{facts:{medicalReceiptReviewed:true,noNewConcerningChange:true,activitySuitabilityReviewed:true}}).answers.some(a=>a.branchId==='medical:reviewed-activity'));
const guarded=run(far,{facts:{newConcerningChange:true}});assert.equal(guarded.answers.length,2);assert(guarded.answers.some(a=>a.effects?.dependentWorkPaused));
const draft={encounterId:nim.id,answers:performed.answers,facts:{},priorAgreement:{status:'agreed',text:'قبل'},entryStatus:'completed',seed:'seed'};
assert.equal(p4Agreement(nim,draft).status,'agreed');
const care=p4CareAfter(nim,draft,{status:'active_targeted',agreement:{status:'unknown',text:''}});assert.equal(care.appointmentAgreed,true);assert.equal(care.nextDueDay,10);
const snapshot={facts:{medicalReceiptReviewed:false},caseState:{status:'active_targeted',agreement:{status:'unknown',text:''}}};
assert.equal(p4Context({}, {...draft,contextSnapshot:snapshot}).facts.medicalReceiptReviewed,false);
const receiptSave={attempts:[{encounterId:far.id,completedAt:'2026-11-16T10:00:00.000Z',facts:{},answers:[],agreement:{status:'agreed',text:'قرار'}}],medicalEvents:{medicalReceiptReviewed:true,activitySuitabilityReviewed:true,newMedicalReceiptSinceLastContact:true},medicalReceipt:{reviewedAt:'2026-11-16T09:00:00.000Z'},posts:[],caseStates:{}};
const receiptDraft={...draft,encounterId:'P4-FAR-FOLLOWUP-W7',startedAt:'2026-11-16T11:00:00.000Z'};
assert.equal(p4Context(receiptSave,receiptDraft).facts.newMedicalReceiptSinceLastContact,false);
assert.equal(p4Context({...receiptSave,medicalReceipt:{reviewedAt:'2026-11-16T10:30:00.000Z'}},receiptDraft).facts.newMedicalReceiptSinceLastContact,true);
assert.equal(p4Context({...receiptSave,medicalReceipt:{reviewedAt:'2026-11-16T12:00:00.000Z'}},receiptDraft).facts.medicalReceiptReviewed,false);
const mahin=p4Encounters.find(e=>e.caseId==='MAH');assert(p4IsEligible(mahin,{attempts:[],caseStates:{MAH:{status:'disengaged_outcome_unknown'}}}));
const mahReturn=p4Encounters.find(e=>e.caseId==='MAH'&&e.day===32);
const privacy={started:true,answers:[],completedAt:'2026-11-16',disclosed:false,implicitDisclosure:false,responseHandled:true,patientInformed:false,note:''};
const informed=run(mahReturn,{privacy});assert(informed.answers.some(a=>a.effects?.patientInformed));assert(informed.answers.some(a=>a.branchId==='privacy:request_refused_patient_notified'));
const transferred=run(mahReturn,{privacy,mode:'transfer'});assert(transferred.answers.some(a=>a.effects?.transferRequested));assert(!transferred.answers.some(a=>a.frameId.endsWith('D01')));assert(!transferred.answers.some(a=>a.phase==='continuation-agreement'));
const paused=run(mahReturn,{privacy,mode:'pause'});assert(paused.answers.some(a=>a.effects?.continuationPaused));
console.log(JSON.stringify({pass:true,therapySlots:68,baseSlots:45,cases:11,completedSyntheticPaths:paths,frozenAnswers:answers,checks:'entry5 × consent/action3; weak choices; Nima dose; current practice guard; Shiva referral5; Farhad medical guard; Rozhan execution; frozen context; actual Mahin return'},null,2));
