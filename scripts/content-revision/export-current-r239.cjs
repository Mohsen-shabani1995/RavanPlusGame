// Read current authored selectors. Outputs are synthetic authoring snapshots only.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const root=path.resolve(__dirname,'../..'),src=path.join(root,'prototypes/phase-01-foundation/src');
const out=path.join(root,'docs/content-revision/round-239/current-text');fs.mkdirSync(out,{recursive:true});
const load=name=>require(path.join(src,name));
const write=(name,obj)=>fs.writeFileSync(path.join(out,name),JSON.stringify(obj,null,2)+'\n');
const {probationEncounters,phaseOneWeeklySupervisions}=load('phaseOneData.ts');
const {currentPhaseOneEncounter}=load('phaseOneClinical.round226.ts');
const {initialClinicalNodesFor,initialClinicalRevision,initialClinicalSnapshot,initialChoiceIsPreferred}=load('initialClinical226.ts');
const first=[];
for(const preferred of [true,false]){
 const attempts=[],nodes=[];
 for(let i=0;i<11;i++){const n=initialClinicalNodesFor(attempts)[i];if(!n)throw Error('Missing first-session node');nodes.push(n);const choice=preferred?n.preferred:n.choices.findIndex((_,j)=>!initialChoiceIsPreferred(n.id,j,attempts));attempts.push({nodeId:n.id,choice,preferred:initialChoiceIsPreferred(n.id,choice,attempts),contentRevision:initialClinicalRevision,snapshot:initialClinicalSnapshot(n,choice)});}
 first.push({path:preferred?'preferred':'weak',nodes});
}
const p1=[];
for(const base of probationEncounters.slice(1)){
 const prev=probationEncounters.filter(e=>e.client===base.client&&e.session<base.session).at(-1);
 for(const previousPlan of ['agreed','not-agreed','unknown'])for(const preferred of [true,false]){
  const context=prev?{version:226,previousEncounterId:prev.id,previousPlan}:undefined,choices=[],nodes=[];
  let e=currentPhaseOneEncounter(base,context,choices);
  for(let i=0;i<e.nodes.length;i++){e=currentPhaseOneEncounter(base,context,choices);const n=e.nodes[i];nodes.push(n);let choice=n.choices.findIndex(c=>c.preferred===preferred);choices.push(choice<0?0:choice);}
  p1.push({...e,nodes,authoringContext:context,path:preferred?'preferred':'weak'});
 }
}
write('chapter-01.json',{chapter:1,currentRevision:'r233',scope:'all authored choices on agreed/not-agreed/unknown preferred and weak paths; not every combination',initial:first,encounters:p1,supervisions:phaseOneWeeklySupervisions});
const {phaseTwoEncounters}=load('phaseTwoData.generated.ts');
const {phaseTwoEncounterForAnswers}=load('phaseTwoClinicalRuntime.ts');
const p2=[];
for(const base of phaseTwoEncounters)for(const previousPlan of ['agreed','not-agreed','unknown'])for(const preferred of [true,false]){
 const prev=phaseTwoEncounters.filter(e=>e.client===base.client&&e.session<base.session).at(-1),context={version:223,previousEncounterId:prev?.id??null,previousPlan},choices=[],nodes=[];
 let e=phaseTwoEncounterForAnswers(base,[],undefined,context,[]);
 for(let i=0;i<e.nodes.length;i++){e=phaseTwoEncounterForAnswers(base,choices,['R233-export'],context,[]);const n=e.nodes[i];nodes.push(n);let choice=n.choices.findIndex(c=>c.preferred===preferred);choices.push(choice<0?0:choice);}
 p2.push({...e,nodes,authoringContext:context,path:preferred?'preferred':'weak'});
}
write('chapter-02.json',{chapter:2,currentRevision:'r233',scope:'all authored choices on agreed/not-agreed/unknown preferred and weak paths; not every combination',encounters:p2});
const {phaseThreeEncounters}=load('phaseThreeData.ts'),{p3EncounterFor}=load('phaseThreeClinicalVersions.ts');
write('chapter-03.json',{chapter:3,currentRevision:'r233',scope:'full static authored objects, current and r226 predecessor adaptations; runtime safety maintained separately',encounters:phaseThreeEncounters.map(e=>p3EncounterFor(e.key,'r233')),legacyPrior:phaseThreeEncounters.map(e=>p3EncounterFor(e.key,'r233','r226'))});
const folder=path.join(src,'phaseFourAuthored');
const cases=fs.readdirSync(folder).filter(n=>n.endsWith('.json')).map(n=>({file:n,data:JSON.parse(fs.readFileSync(path.join(folder,n),'utf8'))})).filter(v=>Array.isArray(v.data.sessions));
write('chapter-04.json',{chapter:4,currentRevision:'p4-r237',scope:'all raw authored case objects and branch variants; dynamic frames additionally defined by phaseFourDialogue.ts',cases});
const sourceFiles=Object.keys(require.cache).filter(p=>p.startsWith(src)&&p.endsWith('.ts')).map(p=>({path:path.relative(root,p).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')}));
write('SOURCE-MANIFEST.json',{baseline:'6e1eed4067b2ba26e0038a8a7b73316415538ff5',status:'read-only source export, not validation',sourceFiles,counts:{p1Scheduled:probationEncounters.length,p2Scheduled:phaseTwoEncounters.length,p3Scheduled:phaseThreeEncounters.length,p4Potential:cases.reduce((n,c)=>n+c.data.sessions.length,0)}});
console.log(JSON.stringify({output:out,p1Paths:p1.length,p2Paths:p2.length,p3Slots:phaseThreeEncounters.length,p4Slots:cases.reduce((n,c)=>n+c.data.sessions.length,0)}));
