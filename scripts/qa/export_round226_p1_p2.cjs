// Isolated logic assertions. No browser, user storage or KB writes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../prototypes/phase-01-foundation');
const {stripTypeScriptTypes}=require('node:module');
const cache=new Map();let state;
const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function getModule(file){
 file=path.resolve(root,'src',file);if(!file.endsWith('.ts'))file+='.ts';
 if(cache.has(file))return cache.get(file);
 if(file.endsWith(path.join('state','useGameStore.ts'))){const m=new vm.SyntheticModule(['useGameStore'],function(){this.setExport('useGameStore',{getState:()=>state});},{context});cache.set(file,m);return m;}
 const js=stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'});
 const m=new vm.SourceTextModule(js,{identifier:file,context});cache.set(file,m);return m;
}
async function load(file){const m=getModule(file);if(m.status==='unlinked')await m.link((id,parent)=>getModule(path.resolve(path.dirname(parent.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
const p1=await load('phaseOneData'),p2=await load('phaseTwoClinicalRuntime'),data=await load('phaseTwoData.generated'),p1r=await load('phaseOneClinical.round226'),initial=await load('initialClinical226'),p1s=await load('phaseOneSupervision.round226');
function render(e,prior,preferred){const context={version:223,previousEncounterId:e.predecessor??null,previousPlan:prior?'agreed':'not-agreed'};let choices=[];let current=p2.phaseTwoEncounterForAnswers(e,undefined,undefined,context);const ids=current.nodes.map(n=>n.id);for(let i=0;i<ids.length;i++){current=p2.phaseTwoEncounterForAnswers(e,choices,ids,context);choices.push(current.nodes[i].choices.findIndex(c=>c.preferred===preferred));}return p2.phaseTwoEncounterForAnswers(e,choices,ids,context);}
const initialChoices=[];for(const n of initial.initialClinicalNodesFor([]))initialChoices.push({nodeId:n.id,choice:0,contentRevision:initial.initialClinicalRevision});
const out={p1:p1.probationEncounters.map(base=>{const e=p1r.currentPhaseOneEncounter(base);return {id:e.id,client:e.client,session:e.session,focus:e.focus,nodes:e.nodes};}),p1Initial:initial.initialClinicalNodesFor(initialChoices),p1Supervision:p1.phaseOneWeeklySupervisions.map(e=>p1s.phaseOneSupervisionForAnswers(e,p1s.createPhaseOneSupervisionContext(initialChoices))),p2:data.phaseTwoEncounters.map(e=>({id:e.id,key:e.dialogueKey,client:e.client,session:e.session,week:e.week,focus:e.focus,sourceIds:e.sourceIds,agreed:render(e,true,true).nodes,noPrior:render(e,false,true).nodes,weak:render(e,true,false).nodes}))};
const dest=path.resolve(root,'../../docs/quality/clinical-repairs/round-226/P1-P2-RENDERED-AUDIT-INPUT.json');fs.writeFileSync(dest,JSON.stringify(out,null,2));console.log(JSON.stringify({p1:out.p1.map(e=>[e.id,e.nodes.length]),p2:out.p2.map(e=>[e.key,e.agreed.length])}));
})().catch(e=>{console.error(e);process.exitCode=1;});
