const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const src=path.resolve('prototypes/phase-01-foundation/src'),cache=new Map(),context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,RegExp,Error});
function at(file){file=path.resolve(src,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=at(file);if(m.status==='unlinked')await m.link((id,p)=>at(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const {p3ClinicalR226:baseline}=await load('phaseThreeClinicalR226');const {p3EncounterForSave:resolve}=await load('phaseThreeClinicalVersions');
 const {p3HistoricalPlayerGoals:old,p3PlayerGoalForSave:goal}=await load('phaseThreePlayerGoalVersions');const {p3PlayerGoal:current}=await load('phaseThreePlayerGoals');
 assert.equal(Object.keys(old).length,26);assert.equal(baseline.length,26);let profiles=0;
 for(const base of baseline){
  for(const mode of ['new','empty-old','partial-old','completed-old','explicit-old','empty-new','partial-new','completed-new']){
   const save={attempts:[],drafts:{}};const historical=mode.includes('old');
   if(mode!=='new'){
    const row={encounter:base.key,answers:mode.includes('partial')?[{text:'پاسخ محفوظ'}]:[],goal:'هدف شخصی بازیکن محفوظ است',personalNote:'یادداشت من'};
    if(mode.includes('new'))row.clinicalRevision='r230';if(mode==='explicit-old')row.clinicalRevision='r226';
    if(mode.includes('completed'))save.attempts.push(row);else save.drafts[base.key]=row;
   }
   const before=JSON.stringify(save),e=resolve(base.key,save),g=goal(e,save);profiles++;
   assert.equal(g,historical?old[base.key]:current(base.key),`${base.key}/${mode}: goal must follow pinned dialogue`);
   assert.equal(JSON.stringify(save),before,'Displaying a goal must not change personal notes, answers or drafts.');
   assert.ok(!/R230|R226|نسخه قدیمی|نسخه جدید|legacy|revision/.test(g.goal+' '+g.work));
   if(base.key==='SHI6'){
    assert.equal(e.turns.some(t=>t.id==='SHI6-R230-09'),!historical);
    assert.equal(g.work.includes('آرام‌سازی'),!historical,'Do not advertise the new exercise in a historical session.');
   }
  }
 }
 const mixed={attempts:[{encounter:'SHI5',answers:[]}],drafts:{}};const e=resolve('SHI6',mixed);assert.ok(e.turns.some(t=>t.id==='SHI6-R230-02-LEGACY-PRIOR'));assert.equal(goal(e,mixed),current('SHI6'),'New SHI6 with an old predecessor still has the new session goal.');
 assert.equal(fs.readFileSync(path.join(src,'phaseThreePlayerGoals.ts'),'utf8'),fs.readFileSync('backups/round-230-version-aware-goals-before-20261115/phaseThreePlayerGoals.ts','utf8'),'Current 26-goal map must remain intact.');
 const result={checkedAt:new Date().toISOString(),status:'passed',encounters:26,revisionModes:8,profiles,mixedPredecessor:true,currentGoalsPreserved:true,personalDataUnmutated:true,limits:'Goal/dialogue mapping and data preservation; browser display verification is separate.'};
 fs.writeFileSync('docs/quality/chapter3-audit/round-230/PLAYER-GOAL-VERSIONS-CHECK.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
})().catch(e=>{console.error(e);process.exitCode=1;});
