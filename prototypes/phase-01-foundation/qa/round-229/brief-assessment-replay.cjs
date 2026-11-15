// Isolated replay. No interaction with the user's browser or save.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../src'),cache=new Map(),context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function mod(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const s=await load('phaseThreeSafety.ts'),b=await load('phaseThreeBriefAssessment.ts'),legacy=await load('phaseThreeSafetyContent.ts'),routine=await load('phaseThreeRoutineSupport.ts');let states=0,rejections=0;const outcomes=[];
 for(const id of ['SAM1-07','SAM2-01','SAM3-01']){
  const encounter=id.slice(0,4),answer={turnId:id,safety:true},answers=[answer],work=s.blankSupportWork(),content=b.briefAssessmentFor(id);
  for(const turn of content.turns){
   assert(s.p3SupportWorkValid(work,false,id));assert(!s.p3AssessmentReady(work,id));assert(!s.p3SafetyActionsValid(encounter,answers,undefined,true,1,{[id]:work}));states++;rejections++;
   work.choices.push(turn.options.find(o=>!o.acceptable).id);assert(s.p3SupportWorkValid(work,false,id));assert(!s.p3AssessmentReady(work,id));states++;
   work.choices.push(turn.options.find(o=>o.acceptable).id);work.step++;work.assessmentReviewed=false;assert(!s.p3AssessmentReady(work,id));rejections++;
   assert(s.p3SupportWorkValid(JSON.parse(JSON.stringify(work)),false,id));states++;
   work.assessmentReviewed=true;
  }
  assert(s.p3AssessmentReady(work,id));assert(s.p3SafetyActionsValid(encounter,answers,undefined,true,1,{[id]:work}));
  const missingReview={...work};delete missingReview.assessmentReviewed;assert(!s.p3AssessmentReady(missingReview,id),'New mode requires explicit last-response acknowledgement');rejections++;
  for(const bad of [{...work,step:0},{...work,choices:[]},{...work,step:work.step+1},{...work,received:true},{...work,coordinated:true},{...work,route:'supervisor'},{...work,mode:'unknown'},{...work,assessmentReviewed:'true'}]){assert(!s.p3AssessmentReady(bad,id));assert(!s.p3SafetyActionsValid(encounter,answers,undefined,true,1,{[id]:bad}));rejections++;}
  assert(!s.p3SafetyActionsValid(encounter,answers,{[id]:s.p3SafetyMode(id)},true,1,{[id]:work}),'Assessment is not full support');rejections++;
  const summary=s.p3SafetyClinicalSummary(encounter,undefined,{[id]:work});assert(!summary.includes('روز کاری بعد ساعت ۱۰'));assert(!summary.includes('پاسخ مسئول دریافت شد'));assert(summary.includes('این بررسی به‌تنهایی'));
  if(encounter==='SAM1'){assert.equal(s.p3PendingSafety(encounter,[...answers,{turnId:'SAM1-08',safety:true},{turnId:'SAM1-12',safety:true}],undefined,{[id]:work}).length,0);assert.equal(s.p3PendingSafety(encounter,[...answers,{turnId:'SAM1-UNSEEN-ACUTE',safety:true}],undefined,{[id]:work}).length,1);}
  outcomes.push({id,steps:work.step,passed:true});
 }
 const id='SAM1-07',old=legacy.supportContentFor(id),oldWork={step:3,choices:old.turns.slice(0,3).map(t=>t.options.find(o=>o.acceptable).id),route:'supervisor',received:true};
 assert(s.p3AssessmentReady(oldWork,id));assert(!s.p3SupportWorkValid(oldWork,true,id));assert(s.p3SafetyActionsValid('SAM1',[{turnId:id}],undefined,true,1,{[id]:oldWork}));assert(!s.p3SafetyActionsValid('SAM1',[{turnId:id}],{[id]:'assessed-supported'},true,1,{[id]:oldWork}));rejections++;
 const priorRoutine={mode:'routine-r228',step:2,choices:routine.routineSupportFor(id).turns.slice(0,2).map(t=>t.options.find(o=>o.acceptable).id)};assert(s.p3AssessmentReady(priorRoutine,id));
 const result={passed:true,states,rejections,outcomes,legacyPartialPreserved:true,r228AssessmentRecognized:true,noFabricatedSupportCompletion:true};fs.writeFileSync(path.join(__dirname,'brief-assessment-replay-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
})().catch(error=>{console.error(error);process.exitCode=1;});
