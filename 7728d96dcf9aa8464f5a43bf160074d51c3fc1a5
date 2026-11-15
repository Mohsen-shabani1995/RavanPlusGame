const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const folder='docs/quality/chapter3-audit/round-230/';
const input=JSON.parse(fs.readFileSync(folder+'NEW-CASES-RENDER-INPUT.json','utf8'));
const before=JSON.stringify(input);
const source=stripTypeScriptTypes(fs.readFileSync('prototypes/phase-01-foundation/src/phaseThreeDialogueR230Negar.ts','utf8'),{mode:'transform'});
const ctx=vm.createContext({Error});
function resolve(turn,prior,answers){const last=[...answers].reverse().find(x=>x.plan),current=last?.plan==='agreed';return {...turn,cue:!current&&turn.withoutCurrentPlan?turn.withoutCurrentPlan:!prior&&turn.withoutPriorPlan?turn.withoutPriorPlan:turn.cue,choices:turn.choices.map(c=>({...c,text:!current&&c.textWithoutCurrentPlan?c.textWithoutCurrentPlan:!prior&&c.textWithoutPriorPlan?c.textWithoutPriorPlan:c.text,response:!current&&c.responseWithoutCurrentPlan?c.responseWithoutCurrentPlan:!prior&&c.responseWithoutPriorPlan?c.responseWithoutPriorPlan:c.response}))};}
(async()=>{
 const mod=new vm.SourceTextModule(source,{context:ctx});await mod.link(()=>{throw Error('Unexpected runtime dependency');});await mod.evaluate();
 const result=mod.namespace.transformR230NewCases(input);
 assert.equal(JSON.stringify(input),before,'adapter must not mutate baseline');
 assert.equal(result.length,input.length);
 const counts=[];
 for(const e of result){
  const ids=new Set();
  for(const t of e.turns){assert(!ids.has(t.id));ids.add(t.id);assert.equal(t.choices.filter(c=>c.preferred).length,1);assert(t.choices.length>=2);for(const c of t.choices){for(const k of ['id','text','response','reason'])assert(c[k]?.trim(),`${e.key}/${t.id}/${k}`);}}
  counts.push({key:e.key,turns:e.turns.length,choices:e.turns.reduce((n,t)=>n+t.choices.length,0)});
 }
 const neg=result.find(e=>e.key==='NEG1');assert.equal(neg.turns.length,18);
 for(const prior of [false,true])for(const chooseGood of [false,true]){
  const answers=neg.turns.map(()=>null);answers.length=0;
  for(const raw of neg.turns){const t=resolve(raw,prior,answers),c=t.choices.find(c=>c.preferred===chooseGood);answers.push(c);}
  assert.equal(answers.find(c=>c.plan)?.plan,chooseGood?'agreed':'not-agreed');
  if(!chooseGood)assert(answers.at(-1).response.includes('هنوز سؤال'));
 }
 const closing=neg.turns.at(-1);assert(closing.choices[0].responseWithoutCurrentPlan.includes('نگرانی'));
 const nima=result.find(e=>e.key==='NIM3').turns.find(t=>t.id==='NIM3-02').choices[0];assert(nima.text.includes('یادداشت'));assert(nima.responseWithoutPriorPlan.includes('توافق نکرده بودیم'));
 const samScript=result.find(e=>e.key==='SAM3');const sam=samScript.turns.find(t=>t.id==='SAM3-02').choices[0];assert(sam.response.includes('ده دقیقه'));assert(sam.responseWithoutPriorPlan.includes('تکلیف توافق‌شده‌ای را اجرا نکرده بودم'));
 const legacySam=mod.namespace.adaptR230Saman3ToLegacyPrior(samScript);assert(!legacySam.turns.find(t=>t.id==='SAM3-02').choices[0].response.includes('ده دقیقه'));assert(sam.response.includes('ده دقیقه'));
 for(const [key,turnId] of [['PAR3','PAR3-R230-06'],['SAM3','SAM3-R230-07']]){const t=result.find(e=>e.key===key).turns.find(t=>t.id===turnId);assert(t.withoutCurrentPlan);assert.equal(t.choices[0].intervention,'performed');assert.equal(t.choices[0].interventionWithoutCurrentPlan,'not-performed');assert(t.choices[0].responseWithoutCurrentPlan);}
 assert.equal(samScript.turns[0].id,'SAM3-01','preserve R229 safety trigger');
 const lines=['# متن اجرایی R230 — نگار و اصلاح‌های محدود','', 'وضعیت: تألیف برای بازبینی؛ تأیید مستقل بالینی نیست. متن بازخورد سوپرویژن زیر هر گزینه است.',''];
 for(const e of result){const old=input.find(x=>x.key===e.key);if(JSON.stringify(old)===JSON.stringify(e))continue;lines.push(`## ${e.client} · ${e.key}`,e.opening,'');for(const t of e.turns){if(e.key!=='NEG1'&&JSON.stringify(old.turns.find(x=>x.id===t.id))===JSON.stringify(t))continue;lines.push(`### ${t.id} — ${t.title}`,`**مراجع:** ${t.cue}`,'');for(const c of t.choices){lines.push(`- **${c.preferred?'گزینه متناسب':'گزینه نیازمند مرور'}:** ${c.text}`,`  - پاسخ: ${c.response}`,`  - بازخورد: ${c.reason}`);for(const k of ['textWithoutPriorPlan','responseWithoutPriorPlan','textWithoutCurrentPlan','responseWithoutCurrentPlan'])if(c[k])lines.push(`  - ${k}: ${c[k]}`);}if(t.withoutCurrentPlan)lines.push(`بدون توافق فعلی: ${t.withoutCurrentPlan}`);lines.push('');}}
 fs.writeFileSync(folder+'R230-AUTHORED-NEGAR-AND-LIMITED-REPAIRS.md',lines.join('\n'));
 const report={status:'passed',scope:'isolated authored-content adapter; not browser playtest or clinical validation',assertions:['baseline unchanged','same case/session schedule','unique turn IDs','one preferred choice and complete response/reason per turn','18-turn NEG1','agreement/refusal paths','NIM/SAM conditional continuity preserved','legacy SAM2 does not acquire a ten-minute limit','PAR/SAM in-session refusal preserves not-performed','SAM3-01 safety trigger preserved'],counts};
 fs.writeFileSync(folder+'R230-NEW-CASE-ADAPTER-CHECK.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
