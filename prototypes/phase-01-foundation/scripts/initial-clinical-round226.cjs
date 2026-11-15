const assert=require('node:assert/strict');
require('node:module').registerHooks({resolve(s,c,next){return next(s.startsWith('.')&&!/\.(ts|js|cjs|json)$/.test(s)?`${s}.ts`:s,c);}});
const {historicalInitialClinicalNodes:old}=require('../src/initialClinicalHistorical.ts');
const {initialClinicalNodesFor:nodes,initialClinicalSnapshot:snapshot,initialClinicalRevision:revision,initialChoiceIsPreferred:preferred,validInitialClinicalHistory:valid}=require('../src/initialClinical226.ts');
let runs=0;
for(let history=0;history<2;history++)for(let onset=0;onset<3;onset++)for(let sleep=0;sleep<3;sleep++){
 const answers=[];
 for(let i=0;i<11;i++){
  const node=nodes(answers)[i],choice=node.id==='N04'?onset:node.id==='N06'?sleep:node.id==='N03'?3:node.id==='N09'?2:0;
  if(node.id==='N10'&&!history){assert.equal(node.choices[0].includes('شش هفته'),onset===0);assert.equal(node.choices[0].includes('بیدارشدن شبانه'),sleep===0);}
  const a={nodeId:node.id,choice,preferred:history?choice===node.preferred:preferred(node.id,choice,answers),recordedAt:'2026-11-14T10:00:00.000Z',...history?{}:{contentRevision:revision,snapshot:snapshot(node,choice)}};
  answers.push(a);assert(valid(answers));
 }
 if(history)assert.deepEqual(nodes(answers),old);else {assert(answers[2].preferred);assert(answers[8].preferred);const copy=structuredClone(answers);copy[9].snapshot.response+='جمله ساختگی';assert(!valid(copy));}
 runs++;
}
console.log(`PASS: ${runs} complete initial-session histories; branch-specific summaries, clinically acceptable alternatives, exact historical wording and tampered snapshots.`);
