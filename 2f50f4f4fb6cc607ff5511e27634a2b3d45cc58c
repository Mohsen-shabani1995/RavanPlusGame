const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../src'),cache=new Map(),context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function mod(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const {p3ReviewMissing}=await load('phaseThreeReviewReadiness.ts');
 const save=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../round-228/completed-phase3-fictional.json'),'utf8'));
 const base=save.reviews[0],caseId=Object.keys(base.caseNotes)[0],decision=base.reviewedIds[0];
 assert.equal(p3ReviewMissing(save,base).length,0);
 const checks=[
  ['caseNote',r=>{r.caseNotes[caseId]='';},x=>x.kind==='case'&&x.id===caseId],
  ['checkbox',r=>{r.reviewedIds=r.reviewedIds.filter(id=>id!==decision);},x=>x.kind==='decision'&&x.id===decision&&x.missing.some(t=>t.includes('تیک'))],
  ['action',r=>{r.learningActions[decision].action='';},x=>x.kind==='decision'&&x.id===decision&&x.missing.some(t=>t.includes('متفاوت'))],
  ['growth',r=>{r.therapistNote=' ';},x=>x.kind==='reflection'],
  ['evidenceLink',r=>{r.learningActions[decision].status='evidence-linked';r.learningActions[decision].evidenceId='not-an-answer';},x=>x.kind==='decision'&&x.id===decision&&x.missing.some(t=>t.includes('وضعیت یادگیری'))],
 ];
 const outcomes=[];for(const [name,change,match]of checks){const review=structuredClone(base);change(review);const missing=p3ReviewMissing(save,review);assert(missing.some(match),name);assert(missing.every(x=>Number.isInteger(x.page)&&x.page>=0));outcomes.push({name,found:true,targetPages:missing.map(x=>x.page)});}
 fs.writeFileSync(path.join(__dirname,'review-readiness-results.json'),JSON.stringify({passed:true,outcomes},null,2));console.log(JSON.stringify({passed:true,outcomes}));
})().catch(e=>{console.error(e);process.exitCode=1;});
