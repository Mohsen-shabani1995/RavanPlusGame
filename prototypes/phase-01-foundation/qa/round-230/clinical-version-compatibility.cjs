const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../src'),cache=new Map(),context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function mod(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
const plain=value=>JSON.parse(JSON.stringify(value));
(async()=>{
 const rt=await load('phaseThreeRuntime'),v=await load('phaseThreeClinicalVersions'),data=await load('phaseThreeData'),safety=await load('phaseThreeSafety'),brief=await load('phaseThreeBriefAssessment');
 const full=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../round-228/completed-phase3-fictional.json'),'utf8'));
 const raw=JSON.stringify(full);rt.validateP3(full);assert.equal(JSON.stringify(full),raw);
 const historicSnapshots=full.attempts.map(a=>plain(v.p3EncounterFor(a.encounter,a.clinicalRevision)));
 const allOld=plain([...(await load('phaseThreeContinuations')).phaseThreeContinuations,...(await load('phaseThreeNewCases')).phaseThreeNewCases]);
 for(const snapshot of historicSnapshots){const script=allOld.find(e=>e.key===snapshot.key);for(const field of Object.keys(script))assert.deepEqual(snapshot[field],script[field],snapshot.key+':'+field);}
 function trimBefore(key){const next=data.phaseThreeEncounters.find(e=>e.key===key),n=data.phaseThreeEncounters.indexOf(next),s=structuredClone(full);s.attempts=s.attempts.slice(0,n);s.reviews=s.reviews.filter(r=>r.week<next.week);s.reviewDrafts={};s.drafts={};s.recordRevisions=[];s.monthDone=false;s.earnedResume=false;s.activeView='calendar';s.openingDone=true;s.readNotices=s.readNotices.filter(id=>rt.p3Notices(s).some(n=>n.id===id));return s;}
 const s=trimBefore('NEG1'),before=JSON.stringify(s.attempts);rt.validateP3(s);
 const blank=(revision)=>({encounter:'NEG1',...(revision?{clinicalRevision:revision}:{}),answers:[],goal:'',note:rt.blankP3Note(),personalNote:'',priorAgreement:rt.p3PriorAgreement(v.p3EncounterFor('NEG1'),s),reviewed:false,view:'chart',node:0});
 const oldBlank=blank();s.drafts.NEG1=oldBlank;rt.validateP3(s);assert.equal(rt.p3Progress(s).next.turns[0].id,v.p3EncounterFor('NEG1').turns[0].id);assert.deepEqual(plain(s.drafts.NEG1),plain(oldBlank));
 const firstOld=rt.resolveP3Turn(v.p3EncounterFor('NEG1').turns[0],oldBlank.priorAgreement,[]);s.drafts.NEG1={...oldBlank,answers:[rt.p3Answer(firstOld,firstOld.choices[0])],goal:'ابتدا هدف و دلیل مراجعه را روشن می‌کنم.',reviewed:true,view:'session',node:0};rt.validateP3(s);const oldDraftRaw=JSON.stringify(s.drafts.NEG1);rt.validateP3(s);assert.equal(JSON.stringify(s.drafts.NEG1),oldDraftRaw);
 s.drafts={};assert.equal(rt.p3Progress(s).next.turns[0].id,v.p3EncounterFor('NEG1','r230').turns[0].id);s.drafts.NEG1=blank('r230');rt.validateP3(s);assert.equal(rt.p3Progress(s).next.turns.length,18);
 const firstNew=rt.resolveP3Turn(v.p3EncounterFor('NEG1','r230').turns[0],false,[]);s.drafts.NEG1={...s.drafts.NEG1,answers:[rt.p3Answer(firstNew,firstNew.choices[0])],goal:'ابتدا هدف و دلیل مراجعه را روشن می‌کنم.',reviewed:true,view:'session',node:0};rt.validateP3(s);
 const rejects=[];for(const [name,change]of [['unknown-revision',x=>x.drafts.NEG1.clinicalRevision='r999'],['new-as-old',x=>delete x.drafts.NEG1.clinicalRevision],['mixed-old-answer',x=>x.drafts.NEG1.answers[0]=rt.p3Answer(firstOld,firstOld.choices[0])],['forged-reason',x=>x.drafts.NEG1.answers[0].reason='جعل دلیل ارزیابی']]){const x=structuredClone(s);change(x);assert.throws(()=>rt.validateP3(x),name);rejects.push(name);}
 assert.equal(JSON.stringify(s.attempts),before);
 // Finish the remainder of an existing historical run with fresh R230 encounters.
 const mixed=trimBefore('NEG1'),historicalRaw=JSON.stringify(mixed.attempts);const firstNewIndex=mixed.attempts.length;
 for(const slot of data.phaseThreeEncounters.slice(firstNewIndex)){
  const e=v.p3EncounterForSave(slot.key,mixed),prior=rt.p3PriorAgreement(e,mixed),answers=[];
  for(const rawTurn of e.turns){const t=rt.resolveP3Turn(rawTurn,prior,answers);answers.push(rt.p3Answer(t,t.choices.find(c=>c.preferred)));}
  const original=full.attempts.find(a=>a.encounter===e.key),a={...structuredClone(original),clinicalRevision:'r230',answers,priorAgreement:prior};
  // Synthetic new sessions get only the support actually required by their answers.
  delete a.safetyActions;delete a.safetyWork;
  const triggers=answers.filter(answer=>safety.p3RequiresSafety(e.key,answer));
  if(triggers.length)a.safetyWork=Object.fromEntries(triggers.map(answer=>{const turns=brief.briefAssessmentFor(answer.turnId).turns;return [answer.turnId,{mode:'assessment-r229',step:turns.length,choices:turns.map(t=>t.options.find(o=>o.acceptable).id),assessmentReviewed:true}];}));
  mixed.attempts.push(a);mixed.readNotices=[...new Set([...mixed.readNotices,...rt.p3Notices(mixed).map(n=>n.id)])];
  if(data.phaseThreeEncounters.filter(x=>x.week===e.week).at(-1).key===e.key){const evidence=rt.p3ReviewEvidence(mixed,e.week),ids=[...new Set(mixed.attempts.filter(x=>e.week===4||data.phaseThreeEncounters.find(y=>y.key===x.encounter).week===e.week).map(x=>x.encounter.slice(0,3)))];mixed.reviews.push({week:e.week,reviewedIds:evidence.map(x=>x.id),caseNotes:Object.fromEntries(ids.map(id=>[id,'یادداشت اختصاصی این پرونده بر اساس جلسه ثبت‌شده است.'])),therapistNote:'مسیر رشد من در سوپرویژن این هفته مرور شد.',completedAt:new Date().toISOString(),learningActions:Object.fromEntries(evidence.map(x=>[x.id,{action:'در فرصت بعد دلیل و قدم مناسب‌تر را بررسی می‌کنم.',targetEncounter:'',status:'planned'}]))});if(e.week===4)mixed.monthDone=true;}
  try{rt.validateP3(mixed);}catch(error){console.error('Mixed validation at',e.key,JSON.stringify({prior,a:summarizeAttempt(a)}));throw error;}
 }
 assert.equal(JSON.stringify(mixed.attempts.slice(0,firstNewIndex)),historicalRaw);assert.equal(mixed.attempts.length,26);assert.equal(mixed.reviews.length,4);assert(mixed.monthDone);
 // Supervision correction must use the exact historical script, not a new rewrite.
 const oldNeg=structuredClone(full.attempts.find(a=>a.encounter==='NEG1')),oe=v.p3EncounterFor('NEG1'),ot=rt.resolveP3Turn(oe.turns[0],oldNeg.priorAgreement,[]);oldNeg.answers[0]=rt.p3Answer(ot,ot.choices.find(c=>!c.preferred));
 const evidence=rt.p3ReviewEvidence({...full,attempts:[oldNeg]},3)[0];assert.equal(evidence.encounter.turns[0].id,oe.turns[0].id);assert.equal(evidence.answer.reason,oldNeg.answers[0].reason);assert.equal(rt.resolveP3Turn(evidence.encounter.turns[0],oldNeg.priorAgreement,[]).choices.find(c=>c.preferred).text,ot.choices.find(c=>c.preferred).text);
 const predecessorBridges=[];
 for(const key of ['SHI6','SAM3']){const x=trimBefore(key),e=v.p3EncounterForSave(key,x),prior=rt.p3PriorAgreement(e,x),answers=[];for(const t0 of e.turns.slice(0,2)){const t=rt.resolveP3Turn(t0,prior,answers);answers.push(rt.p3Answer(t,t.choices.find(c=>c.preferred)));}x.drafts[key]={encounter:key,clinicalRevision:'r230',answers,goal:'تکلیف واقعی جلسه قبلی را مرور می‌کنم.',note:rt.blankP3Note(),personalNote:'',priorAgreement:prior,reviewed:true,view:'session',node:1};rt.validateP3(x);const wrong=structuredClone(x),base=v.p3EncounterFor(key,'r230'),baseAnswers=[];for(const t0 of base.turns.slice(0,2)){const t=rt.resolveP3Turn(t0,prior,baseAnswers);baseAnswers.push(rt.p3Answer(t,t.choices.find(c=>c.preferred)));}assert.notEqual(JSON.stringify(baseAnswers),JSON.stringify(answers),key+' must use its historical prior-plan bridge');wrong.drafts[key].answers=baseAnswers;assert.throws(()=>rt.validateP3(wrong),key+' wrong predecessor script rejected');predecessorBridges.push({key,oldPlanRetained:true,wrongPriorScriptRejected:true});}
 const results={passed:true,historicalSaveByteEquivalent:true,immutableSnapshot26:true,oldBlankDraftPreserved:true,oldPartialDraftPreserved:true,newUnstartedR230:true,oldAttemptsUnchanged:true,rejects,mixedComplete:{attempts:26,reviews:4,monthDone:true},historicalSupervisionCorrection:true,predecessorBridges};
 fs.writeFileSync(path.join(__dirname,'clinical-version-compatibility-results.json'),JSON.stringify(results,null,2));fs.writeFileSync(path.join(__dirname,'mixed-r226-r230-fictional.json'),JSON.stringify(mixed,null,2));console.log(JSON.stringify(results));
})().catch(e=>{console.error(e);process.exitCode=1;});
function summarizeAttempt(a){return {key:a.encounter,turns:a.answers.length,safetyActions:a.safetyActions,safetyWork:a.safetyWork};}
