// Isolated note-generation checks. No user storage or knowledge-base writes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../prototypes/phase-01-foundation/src');
const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
const modules=new Map();
function moduleAt(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(modules.has(file))return modules.get(file);const mod=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});modules.set(file,mod);return mod;}
async function load(file){const mod=moduleAt(file);if(mod.status==='unlinked')await mod.link((id,parent)=>moduleAt(path.resolve(path.dirname(parent.identifier),id)));if(mod.status==='linked')await mod.evaluate();return mod.namespace;}
(async()=>{
 const runtime=await load('phaseThreeRuntime'),data=await load('phaseThreeData'),guide=await load('phaseThreeNoteGuidance'),assist=await load('clinicalNoteAssist');
 const checks=[];function check(name,fn){fn();checks.push(name);}
 const answersFor=(e,preferred=true)=>{const answers=[];for(const t of e.turns){const resolved=runtime.resolveP3Turn(t,true,answers),choice=resolved.choices.find(c=>c.preferred===preferred)??resolved.choices[0];answers.push(runtime.p3Answer(resolved,choice));}return answers;};
 check('all 26 encounters have case-specific field guides, current focus and next continuity',()=>{
  for(const e of data.phaseThreeEncounters){const g=guide.p3NoteWritingGuides(e,answersFor(e));assert.equal(Object.keys(g).length,4);assert(g.report.questions.join('').includes(e.focus));assert(g.remaining.questions.join('').includes(e.continuity.next));assert(Object.values(g).every(v=>v.questions.length>=3));}
  const a=guide.p3NoteWritingGuides(data.phaseThreeEncounters.find(e=>e.key==='ARA6'),[]),n=guide.p3NoteWritingGuides(data.phaseThreeEncounters.find(e=>e.key==='NIM1'),[]);assert.notEqual(a.understanding.questions[0],n.understanding.questions[0]);
 });
 check('guide and draft do not mutate manual notes or fill fresh note fields',()=>{
  const e=data.phaseThreeEncounters[0],a=answersFor(e),before=JSON.stringify(a);const blank=runtime.blankP3Note();guide.p3NoteWritingGuides(e,a);runtime.p3NoteDraft(e,a);assert.equal(JSON.stringify(a),before);assert(Object.values(blank).every(v=>v===''));
 });
 check('all generated extracts use actual selected responses and never include educational feedback',()=>{
  for(const e of data.phaseThreeEncounters)for(const preferred of [true,false]){const a=answersFor(e,preferred),n=runtime.p3NoteDraft(e,a);const quotes=[...n.report.matchAll(/«([^»]*)»/g)].map(m=>m[1]);assert.equal(quotes.length,3);assert(quotes.every(q=>a.some(x=>x.response===q)));assert(!n.nextPlan.includes('مسئول و موعد'));for(const answer of a)assert(!Object.values(n).some(v=>v.includes(answer.reason)));}
 });
 check('case follow-up in remaining field is a review topic, not asserted clinical finding',()=>{for(const e of data.phaseThreeEncounters){const n=runtime.p3NoteDraft(e,answersFor(e));assert(n.remaining.startsWith('موضوع برای ادامه بررسی: '));assert(n.remaining.includes(e.continuity.next));}});
 check('unaccepted plan and consent-only exercise cannot become completed treatment',()=>{
  const evidence=[{id:'agree',title:'قدم',cue:'',response:'می‌توانم امتحانش کنم',plan:'agreed',planScope:'between-sessions',text:'پیشنهاد کوچک'},
   {id:'consent',title:'تمرین امروز',cue:'',response:'قبول دارم',plan:'agreed',planScope:'in-session'},
   {id:'refuse',title:'قرار بعد',cue:'',response:'هنوز آماده نیستم',plan:'not-agreed',planScope:'between-sessions',text:'پیشنهاد دیگر'}];
  const n=assist.clinicalNoteSummary({client:'نمونه',focus:'هدف',evidence,guided:true});assert(n.nextPlan.includes('پذیرفته‌شده ثبت نمی‌شود'));assert.equal(n.therapistObservation,'');assert(!n.nextPlan.includes('مسئول و موعد'));
 });
 check('Nima baseline remains selected evidence, not an invented current measurement',()=>{const e=data.phaseThreeEncounters.find(e=>e.key==='NIM1'),a=answersFor(e);const n=runtime.p3NoteDraft(e,a);assert(n.report.includes(a.find(x=>x.turnId==='NIM1-05').response));assert(n.report.includes('خودگزارش تقریبی'));});
 const out=path.resolve(root,'../qa/round-228');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'note-guidance-logic-results.json'),JSON.stringify({passed:true,checks,encounters:26,branchStyles:2},null,2));console.log(`PASS: ${checks.length} note guidance checks; 26 encounters × 2 branch styles`);
})().catch(e=>{console.error(e);process.exitCode=1;});

