const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve('prototypes/phase-01-foundation/src'),out=path.resolve('docs/quality/chapter3-audit/round-230');
const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});const modules=new Map();
function at(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(modules.has(file))return modules.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});modules.set(file,m);return m;}
async function load(file){const m=at(file);if(m.status==='unlinked')await m.link((id,p)=>at(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
const clone=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 const {p3ClinicalR226:baseline}=await load('phaseThreeClinicalR226'),{applyP3ContinuingR230:apply,adaptR230Shiva6ToLegacyPrior:legacy}=await load('phaseThreeDialogueR230Shiva');
 const rt=await load('phaseThreeRuntime');const frozen=JSON.stringify(baseline),scripts=apply(baseline);
 assert.equal(JSON.stringify(baseline),frozen,'Current authoring must never mutate historical dialogue.');
 const selected=baseline.filter(e=>['ARA','ROZ','FAR','SHI'].includes(e.caseId)).map(base=>({...base,...scripts.find(s=>s.key===base.key)}));
 assert.equal(selected.length,15);
 for(const base of baseline.filter(e=>!['ARA','ROZ','FAR','SHI'].includes(e.caseId)))assert.deepEqual(clone(scripts.find(s=>s.key===base.key)),clone(base),'Other-case scripts belong to their own revision module.');
 const ids=new Set(),choices=new Set(),exports=[];let profiles=0,oneChoiceProfiles=0;
 function walk(e,prior,inSession,between,override){const answers=[],turns=[];for(const t of e.turns){const r=rt.resolveP3Turn(t,prior,answers);const want=t.kind==='agreement'?(t.choices.some(c=>c.planScope==='in-session')?inSession:between):true;const c=r.choices.find(c=>c.id===override?.choiceId)||(r.choices.find(c=>c.preferred===want)||r.choices[0]);for(const c of r.choices)for(const field of ['text','response','reason'])assert.ok(typeof c[field]==='string'&&c[field].trim().length>0,`${e.key}/${c.id}/${field}`);turns.push(r);answers.push(rt.p3Answer(r,c));}return {answers,turns};}
 for(const e of selected){
  assert.equal(e.fictionalMinutes,45);assert.equal(e.turns[0].kind,'opening');assert.equal(e.turns.at(-1).kind,'closing');
  assert.ok(e.turns.some(t=>t.kind==='review'));assert.ok(e.turns.some(t=>t.kind==='agenda'));assert.ok(e.turns.some(t=>t.kind==='intervention'));
  for(const t of e.turns){assert.ok(!ids.has(t.id),`Duplicate ${t.id}`);ids.add(t.id);assert.equal(t.choices.filter(c=>c.preferred).length,1);for(const c of t.choices){assert.ok(!choices.has(c.id));choices.add(c.id);}if(t.id.includes('R230'))assert.ok(!/\b(?:SHI|ARA|ROZ|FAR)\d|\bR2\d\d\b/.test([t.title,t.cue,t.withoutPriorPlan,t.withoutCurrentPlan,...t.choices.flatMap(c=>[c.text,c.response,c.reason,c.textWithoutPriorPlan,c.responseWithoutPriorPlan,c.reasonWithoutPriorPlan,c.textWithoutCurrentPlan,c.responseWithoutCurrentPlan,c.reasonWithoutCurrentPlan])].filter(Boolean).join(' ')),'Player-visible version IDs leaked');}
  const branches=[];
  for(const prior of [true,false])for(const inSession of [true,false])for(const between of [true,false]){
   const run=walk(e,prior,inSession,between);profiles++;
   if(!inSession)assert.ok(run.answers.filter(a=>a.intervention).every(a=>a.intervention!=='performed'),`${e.key}: no execution without in-session consent`);
   assert.equal(rt.agreedBetweenSessions(run.answers),between,`${e.key}: in-session consent must not replace homework decision`);
   const note=rt.p3NoteDraft(e,run.answers);assert.ok(Object.values(note).every(v=>typeof v==='string'&&v.trim()),`${e.key}: clinical note structure lost`);
   branches.push({prior,inSession,between,...run,note});
  }
  // Each distractor is traversed in context, with its actual rationale and the following turns.
  for(const prior of [true,false])for(const t of e.turns)for(const c of t.choices.filter(c=>!c.preferred)){walk(e,prior,true,true,{choiceId:c.id});oneChoiceProfiles++;}
  exports.push({...e,branches});
 }
 const shi5=selected.find(e=>e.key==='SHI5'),shi6=selected.find(e=>e.key==='SHI6');assert.equal(shi5.turns.length,15);assert.equal(shi6.turns.length,15);
 const denied=walk(shi5,false,false,false);assert.match(denied.turns[1].cue,/توافق نکرده/);assert.equal(denied.answers.find(a=>a.turnId==='SHI5-R230-10').intervention,'not-performed');assert.match(denied.answers.at(-1).text,/تکلیف پذیرفته‌شده‌ای نمی‌نویسیم/);
 const mixed=walk(shi6,true,false,true);assert.equal(mixed.answers.find(a=>a.turnId==='SHI6-R230-09').intervention,'not-performed');assert.equal(rt.agreedBetweenSessions(mixed.answers),true);
 const fresh=JSON.stringify(shi6),historical=legacy(shi6);assert.equal(JSON.stringify(shi6),fresh);assert.equal(historical.turns.find(t=>t.kind==='review').id,'SHI6-R230-02-LEGACY-PRIOR');assert.match(historical.continuity.priorPlan,/کار بیرون تخت/);assert.ok(!/موضوع بازِ کار و قدم فردا/.test(historical.continuity.priorPlan));
 const oldRun=walk(historical,true,true,true);assert.match(oldRun.turns[1].cue,/کار را بیرون تخت/);assert.ok(!oldRun.turns[1].cue.includes('قدم صبح'));
 const oldDenied=walk(historical,false,false,false);assert.match(oldDenied.turns[1].cue,/روال قبلی توافق نکرده/);
 const a8=selected.find(e=>e.key==='ARA8'),r6=selected.find(e=>e.key==='ROZ6');assert.ok(a8.turns.some(t=>t.kind==='formulation'));assert.ok(r6.turns.some(t=>t.kind==='formulation'));
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'CONTINUING-R230-AUTHORED.json'),JSON.stringify(selected,null,2));fs.writeFileSync(path.join(out,'CONTINUING-R230-RENDERED.json'),JSON.stringify(exports,null,2));
 const docs=['# R230 — Authoritative continuing-case authored dialogue','Source: the versioned modules. Original fictional educational authoring; independent clinical review remains pending.','All 15 encounters are included, including unchanged sections, so reviewers can inspect continuity.'];
 for(const e of selected){docs.push(`\n## ${e.key} — ${e.client}: ${e.focus}`,`Opening: ${e.opening}`,`Previous plan: ${e.continuity.priorPlan}`,`Next: ${e.continuity.next}`);for(const t of e.turns){docs.push(`\n### ${t.id} · ${t.kind} · ${t.title}`,t.cue);if(t.withoutPriorPlan)docs.push(`No prior agreement: ${t.withoutPriorPlan}`);if(t.withoutCurrentPlan)docs.push(`No current agreement: ${t.withoutCurrentPlan}`);for(const c of t.choices){docs.push(`\n- ${c.id} (${c.preferred?'preferred':'needs review'})\n  Therapist: ${c.text}\n  Client: ${c.response}\n  Supervision: ${c.reason}`);for(const f of ['textWithoutPriorPlan','responseWithoutPriorPlan','reasonWithoutPriorPlan','textWithoutCurrentPlan','responseWithoutCurrentPlan','reasonWithoutCurrentPlan','plan','planScope','intervention','interventionWithoutCurrentPlan'])if(c[f])docs.push(`  ${f}: ${c[f]}`);}}}
 fs.writeFileSync(path.join(out,'CONTINUING-R230-AUTHORED.md'),docs.join('\n'));
 const result={checkedAt:new Date().toISOString(),status:'passed',cases:4,sessions:selected.length,turns:ids.size,choices:choices.size,agreementProfiles:profiles,oneDistractorProfiles:oneChoiceProfiles,legacyPriorProfiles:2,baselineUnmutated:true,caseCounts:selected.map(e=>({key:e.key,turns:e.turns.length})),limits:'Deterministic content/branch and summary checks, not clinical certification or visual/end-to-end acceptance.'};
 fs.writeFileSync(path.join(out,'CONTINUING-R230-CHECK.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
})().catch(e=>{console.error(e);process.exitCode=1;});
