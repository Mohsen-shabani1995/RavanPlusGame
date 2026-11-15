// Isolated state-transition audit. No live browser or player storage access.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../src'),cache=new Map(),context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function moduleFor(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=moduleFor(file);if(m.status==='unlinked')await m.link((id,p)=>moduleFor(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const safety=await load('phaseThreeSafety.ts'),content=await load('phaseThreeSafetyContent.ts');
 const outcomes=[];
 for(const id of ['SAM1-07','SAM1-08','SAM1-12','SAM2-01','SAM3-01']){
  const c=content.supportContentFor(id),work={step:0,choices:[]};let states=0;
  const assertState=()=>{assert(safety.p3SupportWorkValid(work,false,id),`${id} invalid ${JSON.stringify(work)}`);assert(safety.p3SupportWorkValid(JSON.parse(JSON.stringify(work)),false,id),`${id} reload`);states++;};
  assertState();
  for(const turn of c.turns){
   const weak=turn.options.find(o=>!o.acceptable),good=turn.options.find(o=>o.acceptable);
   if(weak){work.choices.push(weak.id);assertState();}
   work.choices.push(good.id);work.step++;assertState();
   if(work.step===c.receiptPolicy.consultationAfterStep+1){work.route='supervisor';assertState();work.received=true;assertState();}
   if(work.step===c.receiptPolicy.coordinationBeforeStep){work.coordinated=true;assertState();}
  }
  assert(safety.p3SupportWorkValid(work,true,id),`${id} no completion`);
  const missing={...work,coordinated:false};assert(!safety.p3SupportWorkValid(missing,true,id));
  outcomes.push({id,states,complete:true,rejectMissingCoordination:true});
 }
 fs.writeFileSync(path.join(__dirname,'legacy-support-replay-results.json'),JSON.stringify({kind:'isolated legacy state replay, not clinical validation',outcomes},null,2));
 console.log(JSON.stringify({ok:true,outcomes}));
})().catch(e=>{console.error(e);process.exitCode=1;});
