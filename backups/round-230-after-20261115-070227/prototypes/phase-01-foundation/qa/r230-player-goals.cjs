const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const src=path.resolve('prototypes/phase-01-foundation/src');
const cache=new Map(),context=vm.createContext({console,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,RegExp,Error});
function moduleAt(file){file=path.resolve(src,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const mod=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,mod);return mod;}
async function load(file){const mod=moduleAt(file);if(mod.status==='unlinked')await mod.link((id,parent)=>moduleAt(path.resolve(path.dirname(parent.identifier),id)));if(mod.status==='linked')await mod.evaluate();return mod.namespace;}
(async()=>{
 const {phaseThreeEncounters:encounters}=await load('phaseThreeData');
 const {p3PlayerGoals:goals,p3PlayerGoal:goalFor}=await load('phaseThreePlayerGoals');
 const keys=encounters.map(e=>e.key),actual=Object.keys(goals);
 assert.equal(keys.length,26,'Review scope changed: manually review new encounters and their goals.');
 assert.deepEqual(actual.sort(),[...keys].sort(),'Each playable encounter needs its own goal; no stale mappings.');
 const distinctGoals=new Set(),distinctWork=new Set();
 for(const e of encounters){
  const g=goalFor(e.key);
  assert.equal(g,goals[e.key],`${e.key} must not fall back to generic copy`);
  assert.ok(g.goal.length>=30&&g.work.length>=50,`${e.key} needs an understandable purpose and action`);
  assert.ok(g.goal.length<130&&g.work.length<210,`${e.key} is too long for the calendar card`);
  assert.ok(!/ERP|CBT|DSM|ICD|صورت‌بندی|کارکردی|دوز/.test(g.goal+' '+g.work),`${e.key} has unexplained technical shorthand`);
  assert.ok(!/درمان کامل می‌شود|حتماً خوب|تضمین/.test(g.goal+' '+g.work),`${e.key} promises a patient outcome`);
  distinctGoals.add(g.goal);distinctWork.add(g.work);
 }
 assert.equal(distinctGoals.size,26,'Calendar goals should distinguish encounters.');
 assert.equal(distinctWork.size,26,'Player actions should distinguish encounters.');
 // Check key content boundaries, not just map presence: handovers, first intake,
 // consent for an experiment and endings must describe different player work.
 assert.match(goalFor('NIM1').work,/یادداشت درمانگر قبلی/);
 assert.match(goalFor('PAR1').goal,/پرونده انتقالی/);
 assert.match(goalFor('SAM1').work,/دلیل مراجعه/);
 assert.match(goalFor('NIM3').goal+' '+goalFor('NIM3').work,/رضایت/);
 assert.match(goalFor('NIM3').work,/اجرای واقعی/);
 assert.match(goalFor('ROZ4').work,/اگر خودش موافق بود/);
 assert.match(goalFor('FAR6').work,/تفاوت نشانه جسمی/);
 assert.match(goalFor('SHI4').work,/ایمنی خانه/);
 assert.match(goalFor('ARA8').goal,/ادامه درمان/);
 assert.match(goalFor('SHI6').work,/اجرا یا مانع/);
 const result={checkedAt:new Date().toISOString(),encounters:keys.length,distinctGoals:distinctGoals.size,distinctActions:distinctWork.size,boundaryChecks:10,status:'passed',limits:'Copy mapping and content-boundary checks; not clinical validation or visual/end-to-end testing.'};
 fs.writeFileSync('docs/quality/chapter3-audit/round-230/PLAYER-GOALS-CHECK.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
})().catch(e=>{console.error(e);process.exitCode=1;});
