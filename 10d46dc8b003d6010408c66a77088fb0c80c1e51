// Isolated safety-state regression, not clinical validation or a browser playtest.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../src'),cache=new Map(),context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function mod(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const s=await load('phaseThreeSafety.ts'),r=await load('phaseThreeRoutineSupport.ts');let states=0,rejections=0;const outcomes=[];
 for(const id of ['SAM1-07','SAM1-08','SAM1-12','SAM2-01','SAM3-01']){
  const encounter=id.slice(0,4),answer={turnId:id,safety:true},answers=[answer],content=r.routineSupportFor(id),work=s.blankSupportWork();
  const state=()=>{assert(s.p3SupportWorkValid(work,false,id));assert(s.p3SupportWorkValid(JSON.parse(JSON.stringify(work)),false,id));assert(s.p3SafetyActionsValid(encounter,answers,undefined,false,0,{[id]:work}));states++;};
  for(const t of content.turns){state();assert(!s.p3SupportWorkValid(work,true,id));assert(!s.p3SafetyActionsValid(encounter,answers,undefined,true,1,{[id]:work}));rejections+=2;work.choices.push(t.options.find(o=>!o.acceptable).id);state();work.choices.push(t.options.find(o=>o.acceptable).id);work.step++;}
  state();const actions={[id]:s.p3SafetyMode(id)};assert(s.p3SupportWorkValid(work,true,id));assert(s.p3SafetyActionsValid(encounter,answers,actions,true,1,{[id]:work}));
  const reject=[{...work,mode:'invented'},{...work,mode:undefined},{...work,step:work.step+1},{...work,step:-1},{...work,choices:[]},{...work,received:true},{...work,coordinated:true},{...work,route:'supervisor'},{...work,choices:[...work.choices,'unknown']},{...work,choices:work.choices.filter((_,i)=>i!==1)}];
  for(const candidate of reject){assert(!s.p3SupportWorkValid(candidate,true,id),JSON.stringify(candidate));rejections++;}
  assert(!s.p3SafetyActionsValid(encounter,answers,actions,true,1,{}));rejections++;
  const summary=s.p3SafetyClinicalSummary(encounter,actions,{[id]:work});assert(summary.includes('پس از جلسه'));assert(!summary.includes('روز کاری بعد ساعت ۱۰'));assert(!summary.includes('پاسخ مسئول دریافت شد'));
  assert.equal(s.p3SupportMistakes({encounter,answers,safetyActions:actions,safetyWork:{[id]:work}}).length,content.turns.length);
  outcomes.push({id,complete:true,reload:true,noFabricatedReceipt:true});
 }
 const id='SAM1-07',work=s.blankSupportWork();for(const t of r.routineSupportFor(id).turns){work.choices.push(t.options.find(o=>o.acceptable).id);work.step++;}
 const answers=[{turnId:id},{turnId:'SAM1-08',safety:true},{turnId:'SAM1-12',safety:true}],actions={[id]:'assessed-supported'};
 assert.equal(s.p3PendingSafety('SAM1',answers,actions).length,0);assert(s.p3SafetyActionsValid('SAM1',answers,actions,true,3,{[id]:work}));
 assert(!s.p3SafetyActionsValid('SAM1',answers,actions,true,3,{}));assert.equal(s.p3PendingSafety('SAM1',[...answers,{turnId:'SAM1-NEW-DANGER',safety:true}],actions).length,1);
 const result={passed:true,states,rejections:rejections+1,outcomes,duplicate08And12Suppressed:true,newFindingNotSuppressed:true};fs.writeFileSync(path.join(__dirname,'routine-support-replay-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
})().catch(e=>{console.error(e);process.exitCode=1;});
