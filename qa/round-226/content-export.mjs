import {stripTypeScriptTypes} from 'node:module';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
const root=resolve(import.meta.dirname,'../..');
const source=resolve(root,'prototypes/phase-01-foundation/src/phaseThreeData.ts');
const url=(s)=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
let code=stripTypeScriptTypes(readFileSync(source,'utf8'));
for(const name of ['phaseThreeContinuations','phaseThreeNewCases']){
 const moduleUrl=url(stripTypeScriptTypes(readFileSync(resolve(dirname(source),name+'.ts'),'utf8')));
 code=code.replace(`'./${name}'`,JSON.stringify(moduleUrl));
}
const data=await import(url(code));
const output=resolve(root,'qa/round-226/active-phase3-content.json');
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output,JSON.stringify({encounters:data.phaseThreeEncounters,meta:data.p3CaseMeta},null,2));
const selected=process.argv[2];
if(!selected){console.log(JSON.stringify(data.phaseThreeEncounters.map(s=>({key:s.key,turns:s.turns.length,choices:s.turns.reduce((n,t)=>n+t.choices.length,0)}))));}
else {
 const s=data.phaseThreeEncounters.find(s=>s.key===selected);
 if(!s)throw new Error('Unknown session');
 const start=Number(process.argv[3]??0), count=Number(process.argv[4]??s.turns.length);
 const brief=process.argv[5]==='--brief';
 console.log(JSON.stringify({key:s.key,opening:s.opening,continuity:s.continuity}));
 for(const t of s.turns.slice(start,start+count)){
  console.log('\n'+t.id+' | '+t.kind+' | '+t.title+'\nمراجع: '+t.cue);
  if(t.withoutPriorPlan)console.log('بدونقرارقبلی: '+t.withoutPriorPlan);
  if(t.withoutCurrentPlan)console.log('بدونقرارفعلی: '+t.withoutCurrentPlan);
  for(const c of t.choices){
   console.log(c.id+' '+(c.preferred?'P':'-')+' T:'+c.text+' → C:'+c.response+((!brief||c.preferred)?' | '+c.reason:''));
   for(const k of ['textWithoutPriorPlan','responseWithoutPriorPlan','textWithoutCurrentPlan','responseWithoutCurrentPlan',...(!brief?['reasonWithoutPriorPlan','reasonWithoutCurrentPlan']:[]),'plan','planScope','intervention','interventionWithoutCurrentPlan','safety'])if(c[k]!==undefined)console.log(k+': '+c[k]);
  }
 }
}
