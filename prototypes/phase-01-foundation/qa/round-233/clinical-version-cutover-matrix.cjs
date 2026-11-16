const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../src'),cache=new Map(),context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function mod(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const ready=await load('phaseThreeReviewReadiness');
 const rt=await load('phaseThreeRuntime'),v=await load('phaseThreeClinicalVersions'),data=await load('phaseThreeData'),safety=await load('phaseThreeSafety'),brief=await load('phaseThreeBriefAssessment');
 const full=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../round-228/completed-phase3-fictional.json'),'utf8')),results=[];
 for(let cut=0;cut<=26;cut++){
  const s=structuredClone(full);s.attempts=s.attempts.slice(0,cut);s.reviews=s.reviews.filter(r=>cut===26||r.week<data.phaseThreeEncounters[cut].week);s.drafts={};s.reviewDrafts={};s.recordRevisions=[];s.monthDone=cut===26;s.earnedResume=false;s.openingDone=true;s.readNotices=s.readNotices.filter(id=>rt.p3Notices(s).some(n=>n.id===id));
  const before=JSON.stringify(s.attempts);rt.validateP3(s);
  if(cut<26){
   const old=v.p3EncounterFor(data.phaseThreeEncounters[cut].key),prior=rt.p3PriorAgreement(old,s),d={encounter:old.key,answers:[],goal:'',note:rt.blankP3Note(),personalNote:'',priorAgreement:prior,reviewed:false,view:'chart',node:0};s.drafts[old.key]=d;rt.validateP3(s);assert.equal(rt.p3Progress(s).next.turns[0].id,old.turns[0].id);const original=JSON.stringify(d);assert.equal(JSON.stringify(s.drafts[old.key]),original);s.drafts={};
  }
  const bridgeIds={};
  for(const slot of data.phaseThreeEncounters.slice(cut)){
   const e=v.p3EncounterForSave(slot.key,s),prior=rt.p3PriorAgreement(e,s),answers=[];
   if(['SHI6','SAM3'].includes(e.key))bridgeIds[e.key]=e.turns.map(t=>t.id);
   for(const t0 of e.turns){const t=rt.resolveP3Turn(t0,prior,answers);answers.push(rt.p3Answer(t,t.choices.find(c=>c.preferred)));}
   const original=full.attempts.find(a=>a.encounter===e.key),a={...structuredClone(original),clinicalRevision:'r233',answers,priorAgreement:prior};delete a.recordContext;delete a.safetyActions;delete a.safetyWork;
   const triggers=answers.filter(answer=>safety.p3RequiresSafety(e.key,answer));if(triggers.length)a.safetyWork=Object.fromEntries(triggers.map(answer=>{const turns=brief.briefAssessmentFor(answer.turnId).turns;return [answer.turnId,{mode:'assessment-r229',step:turns.length,choices:turns.map(t=>t.options.find(o=>o.acceptable).id),assessmentReviewed:true}];}));
   s.attempts.push(a);s.readNotices=[...new Set([...s.readNotices,...rt.p3Notices(s).map(n=>n.id)])];
   if(data.phaseThreeEncounters.filter(x=>x.week===e.week).at(-1).key===e.key){const evidence=rt.p3ReviewEvidence(s,e.week),ids=[...new Set(s.attempts.filter(x=>e.week===4||data.phaseThreeEncounters.find(y=>y.key===x.encounter).week===e.week).map(x=>x.encounter.slice(0,3)))];s.reviews.push({week:e.week,reviewedIds:evidence.map(x=>x.id),caseNotes:Object.fromEntries(ids.map(id=>[id,'یادداشت اختصاصی همین پرونده از جلسه ثبت‌شده است.'])),therapistNote:'رشد کار درمانگر بر اساس شواهد مرور شده است.',completedAt:new Date().toISOString(),learningActions:Object.fromEntries(evidence.map(x=>[x.id,{action:'قدم مناسب‌تر را در فرصت بعد مرور می‌کنم.',targetEncounter:'',status:'planned'}]))});if(e.week===4)s.monthDone=true;}
   if(s.reviews.at(-1)?.week===e.week)assert.equal(ready.p3ReviewMissing(s,s.reviews.at(-1)).length,0,'Complete review including no-error branch must be finishable');
   try{rt.validateP3(s);}catch(error){console.error({cut,key:e.key});throw error;}
  }
  assert.equal(JSON.stringify(s.attempts.slice(0,cut)),before);assert.equal(s.attempts.length,26);assert.equal(s.reviews.length,4);assert(s.monthDone);results.push({cut,historicalAttemptsUnchanged:true,completed:26,reviews:4,bridgeIds});
 }
 fs.writeFileSync(path.join(__dirname,'clinical-version-cutover-matrix-results.json'),JSON.stringify({passed:true,cutovers:27,results},null,2));console.log(JSON.stringify({passed:true,cutovers:27,oldDrafts:26,completeRuns:27}));
})().catch(e=>{console.error(e);process.exitCode=1;});
