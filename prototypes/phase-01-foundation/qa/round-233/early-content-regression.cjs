const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../src'),cache=new Map(),context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function mod(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
const hash=x=>require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex');
const equal=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
(async()=>{
 const {probationEncounters:p1}=await load('phaseOneData'),one=await load('phaseOneClinical.round226');
 const {phaseTwoEncounters:p2}=await load('phaseTwoData.generated'),two=await load('phaseTwoClinicalRuntime');
 const {phaseThreeEncounters:p3}=await load('phaseThreeData'),three=await load('phaseThreeClinicalVersions'),rt=await load('phaseThreeRuntime');
 const {p1:before1,p2:before2,p3:before3}=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline-content.sha256.json'),'utf8'));
 let profiles1=0,profiles2=0,profiles3=0,changes1=0,changes2=0,changes3=0;
 const changed=[];
 for(const base of p1){
  const legacy=one.phaseOneEncounterR226(base,{version:226,previousPlan:'agreed'},[]);assert.equal(hash(legacy),before1.find(e=>e.id===base.id).hash);
  const fresh=one.currentPhaseOneEncounter(base,{version:226,previousPlan:'agreed'},[]);
  fresh.nodes.forEach((n,i)=>{if(JSON.stringify({...n,id:legacy.nodes[i].id})!==JSON.stringify(legacy.nodes[i])){changes1++;changed.push({chapter:1,encounter:base.id,turn:n.id,reason:'Human wording or missing-link exploration'});}});
  for(const previousPlan of ['agreed','not-agreed','unknown']){
   const ctx={version:226,previousPlan},choices=[];
   let e=one.currentPhaseOneEncounter(base,ctx,choices);const ids=e.nodes.map(n=>n.id);
   for(let i=0;i<ids.length;i++){e=one.phaseOneEncounterForAnswers(base,ids,ctx,choices);assert.equal(e.nodes[i].id,ids[i]);choices.push(e.nodes[i].choices.findIndex(c=>c.preferred));}
   equal(e,one.phaseOneEncounterForAnswers(base,ids,ctx,choices));profiles1++;
   if(base.id==='P1-ARA-02'&&previousPlan!=='agreed')assert.ok(!e.nodes.find(n=>n.id.endsWith('B02')).clientLine.includes('چند بار نوشتم'),'Do not turn an unknown/unagreed plan into a completed log');
  }
 }
 function walk2(base,ctx,weakIndex=-1){let choices=[],e=two.phaseTwoEncounterForAnswers(base,[],undefined,ctx),ids=e.nodes.map(n=>n.id),answers=[];for(let i=0;i<ids.length;i++){e=two.phaseTwoEncounterForAnswers(base,choices,ids,ctx);const n=e.nodes[i];assert.equal(n.id,ids[i]);const c=i===weakIndex?n.choices.findIndex(c=>!c.preferred):n.choices.findIndex(c=>c.preferred);assert(c>=0);choices.push(c);answers.push({id:n.id,text:n.choices[c].text,response:n.choices[c].response});}e=two.phaseTwoEncounterForAnswers(base,choices,ids,ctx);answers.forEach((a,i)=>equal(a,{id:e.nodes[i].id,text:e.nodes[i].choices[choices[i]].text,response:e.nodes[i].choices[choices[i]].response}));return {e,choices,ids,answers};}
 for(const base of p2){
  const old=before2.find(e=>e.id===base.id),ctx={version:223,previousPlan:'agreed'};assert.equal(hash(two.phaseTwoEncounterForAnswers(base,[],old.turns.map(n=>n.id),ctx)),old.hash);
  const current=two.phaseTwoEncounterForAnswers(base,[],undefined,ctx);current.nodes.forEach((n,i)=>{if(hash({...n,id:old.turns[i].id})!==old.turns[i].hash){changes2++;changed.push({chapter:2,encounter:base.id,turn:n.id,reason:'Case-specific obstacle/question repair'});}});
  for(const previousPlan of ['agreed','not-agreed','unknown']){
   const prior=p2.filter(e=>e.client===base.client&&e.session<base.session).at(-1);
   const ctx={version:223,previousEncounterId:prior?.id??null,previousPlan};
   for(let weak=-1;weak<base.nodes.length;weak++){const run=walk2(base,ctx,weak);profiles2++;assert.equal(run.e.revision,'p2-r233');const agreement=two.phaseTwoAgreementFromChoices(run.e,run.choices);assert.equal(agreement.status,weak>=base.nodes.length-2?'not-agreed':'agreed');const draft=two.phaseTwoDraft(run.e,run.choices,[]);assert(Object.values(draft).every(s=>typeof s==='string'&&s.trim()));}
  }
 }
 for(const base of p3){
  assert.equal(hash(three.p3EncounterFor(base.key,'r230')),before3.find(e=>e.id===base.key).hash);
  const e=three.p3EncounterFor(base.key,'r233');assert.equal(e.fictionalMinutes,45);assert.equal(e.turns.length,before3.find(row=>row.id===base.key).turns.length);
  for(const t of e.turns)if(t.id.endsWith('-R233')){changes3++;changed.push({chapter:3,encounter:e.key,turn:t.id,reason:'Distinct causal chain and obstacle inquiry'});}
  for(const prior of [true,false])for(const inSession of [true,false])for(const between of [true,false]){
   const answers=[];for(const turn of e.turns){const t=rt.resolveP3Turn(turn,prior,answers),want=t.choices.some(c=>c.planScope==='in-session')?inSession:t.kind==='agreement'?between:true;const c=t.choices.find(c=>c.preferred===want)??t.choices[0];assert(c.text&&c.response&&c.reason);answers.push(rt.p3Answer(t,c));}profiles3++;assert.equal(rt.agreedBetweenSessions(answers),between);if(!inSession)assert(answers.every(a=>a.intervention!=='performed'));
   const draft=rt.p3NoteDraft(e,answers);assert(Object.values(draft).every(s=>typeof s==='string'&&s.trim()));
   const save={attempts:[{encounter:e.key,clinicalRevision:'r233',answers}],drafts:{}};
   const strength=rt.p3StrengthEvidence(save,e.caseId,e.week);if(strength){assert(strength.answer.preferred);assert(answers.includes(strength.answer));}
  }
  const legacyZero={attempts:[],drafts:{[base.key]:{encounter:base.key,clinicalRevision:'r230',answers:[]}}};equal(three.p3EncounterForSave(base.key,legacyZero),three.p3EncounterFor(base.key,'r230'));
 }
 const output={passed:true,checkedAt:new Date().toISOString(),encounters:{chapter1:p1.length,chapter2:p2.length,chapter3:p3.length},profiles:{chapter1:profiles1,chapter2:profiles2,chapter3:profiles3},directChangedTurns:{chapter1:changes1,chapter2:changes2,chapter3:changes3},changed,legacyContentUnchanged:true,zeroAnswerR230DraftsPinned:26,limits:'Branch/version/content assertions. Not browser acceptance, exhaustive dialogue semantic validation, clinical validation, or evidence of learning effectiveness.'};
 fs.writeFileSync(path.join(__dirname,'early-content-regression-results.json'),JSON.stringify(output,null,2));console.log(JSON.stringify({...output,changed:undefined}));
})().catch(error=>{console.error(error);process.exitCode=1;});
