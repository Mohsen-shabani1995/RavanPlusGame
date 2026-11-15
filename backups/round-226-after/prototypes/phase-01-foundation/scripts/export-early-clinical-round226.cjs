const fs=require('node:fs'),path=require('node:path');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {probationEncounters,phaseOneWeeklySupervisions}=require('../src/phaseOneData.ts');
const {currentPhaseOneEncounter}=require('../src/phaseOneClinical.round226.ts');
const {initialClinicalNodesFor,initialClinicalRevision,initialClinicalSnapshot,initialChoiceIsPreferred}=require('../src/initialClinical226.ts');
const {createPhaseOneSupervisionContext,phaseOneSupervisionForAnswers}=require('../src/phaseOneSupervision.round226.ts');
const {phaseTwoEncounters}=require('../src/phaseTwoData.generated.ts');
const {hasPhaseTwoRound226,phaseTwoRound226}=require('../src/phaseTwoClinical.round226.ts');
const root=path.resolve(__dirname,'../../..'),dir=path.join(root,'docs/quality/clinical-repairs/round-226');
const p1=[],initial=[];
for(const preferred of [true,false]){
 const attempts=[];for(let i=0;i<11;i++){const n=initialClinicalNodesFor(attempts)[i],choice=preferred?n.preferred:n.choices.findIndex((_,j)=>!initialChoiceIsPreferred(n.id,j,attempts));attempts.push({nodeId:n.id,choice,preferred:initialChoiceIsPreferred(n.id,choice,attempts),contentRevision:initialClinicalRevision,snapshot:initialClinicalSnapshot(n,choice)});}
 initial.push({path:preferred?'preferred':'weak',attempts,supervision:phaseOneWeeklySupervisions.map(s=>phaseOneSupervisionForAnswers(s,createPhaseOneSupervisionContext(attempts)))});
}
for(const base of probationEncounters.slice(1))for(const previousPlan of ['agreed','not-agreed','unknown'])for(const preferred of [true,false]){
 const prev=probationEncounters.filter(e=>e.client===base.client&&e.session<base.session).at(-1),context=prev?{version:226,previousEncounterId:prev.id,previousPlan}:undefined;
 const choices=[],shown=[];let e=currentPhaseOneEncounter(base,context,choices);
 for(let i=0;i<e.nodes.length;i++){e=currentPhaseOneEncounter(base,context,choices);const n=e.nodes[i],choice=n.choices.findIndex(c=>c.preferred===preferred);shown.push(n);choices.push(choice<0?0:choice);}
 p1.push({encounterId:base.id,context,path:preferred?'preferred':'weak',choices,nodes:shown});
}
const p2=[];
for(const base of phaseTwoEncounters.filter(hasPhaseTwoRound226))for(const previousPlan of ['agreed','not-agreed','unknown'])for(const preferred of [true,false]){
 const prev=phaseTwoEncounters.filter(e=>e.client===base.client&&e.session<base.session).at(-1),context={version:223,previousEncounterId:prev?.id??null,previousPlan},choices=[],nodes=[];
 let e=phaseTwoRound226(base,choices,[],context);for(let i=0;i<e.nodes.length;i++){e=phaseTwoRound226(base,choices,[],context);const n=e.nodes[i],choice=n.choices.findIndex(c=>c.preferred===preferred);nodes.push(n);choices.push(choice<0?0:choice);}
 p2.push({encounterId:base.id,context,path:preferred?'preferred':'weak',choices,nodes});
}
fs.writeFileSync(path.join(dir,'EARLY-RENDERED-CONTENT-R226.json'),JSON.stringify({purpose:'Portable rendered examples, not all combinations or independent clinical validation',initial,p1,p2},null,2)+'\n');
console.log(JSON.stringify({initialPaths:initial.length,p1RenderedPaths:p1.length,p2RevisedRenderedPaths:p2.length}));
