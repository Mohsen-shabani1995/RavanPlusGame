// Targeted presentation migration: preserve all progress and clinical history.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../prototypes/phase-01-foundation'),cache=new Map();
const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function getModule(file){
 file=path.resolve(root,'src',file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);
 if(file.endsWith(path.join('state','useGameStore.ts'))){const m=new vm.SyntheticModule(['useGameStore'],function(){this.setExport('useGameStore',{getState:()=>{throw Error('No player state needed');}});},{context});cache.set(file,m);return m;}
 const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;
}
async function load(file){const m=getModule(file);if(m.status==='unlinked')await m.link((id,parent)=>getModule(path.resolve(path.dirname(parent.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const m=await load('phaseThreeSource');
 const old='کامران برای ادامه کار به من سپرده شده است. پذیرش وقت بعد را با خودش هماهنگ می‌کند و من ادامه ارزیابی و درمان را پیگیری می‌کنم. سابقه کار تو همراه پرونده‌اش می‌ماند؛ هنوز نباید جلسه بعد را انجام‌شده حساب کنیم.';
 const source={id:'inherited-review:restart-qa',kamran:old,reviewSource:true,history:[{id:'KAM2',note:{report:'یادداشت شخصی بازیکن'}}],agreement:{'آرش':false},supervisionHistory:[{text:'یادداشت حفظ‌شونده'}]};
 const save={revision:'p3-r226',source,attempts:[{encounter:'ROZ1',record:{report:'ثبت بازیکن'}}],drafts:{SAM1:{node:7}},fixture:true};
 const before=JSON.stringify(save),amended=m.reconcileP3Source(save,{...source,id:'review-fictional-r223',history:[]});
 assert.equal(JSON.stringify(save),before,'input was mutated');
 assert.equal(amended.source.kamran,m.p3KamranOpening.review);
 assert.equal(JSON.stringify({...amended,source:{...amended.source,kamran:old}}),before,'data other than opening text changed');
 assert(amended.source.kamran.includes('ماه دوم')&&amended.source.kamran.includes('دکتر شعبانی'));
 assert(!amended.source.kamran.includes('رضایت تازه')&&!amended.source.kamran.includes('ساعت ۱۰'));
 const custom={...save,source:{...source,kamran:'توضیح متفاوت ثبت‌شده برای این مسیر'}};
 assert.equal(m.clarifyP3KamranOpening(custom),custom,'custom text was overwritten');
 assert.equal(m.clarifyP3KamranOpening(amended),amended,'migration is not idempotent');
 assert(m.p3KamranOpening.pending.includes('هماهنگی هنوز کامل نشده است'));
 assert(m.p3KamranOpening.coordinated.includes('در آن دیدار'));
 console.log('PASS: forked review clarification; prior data, custom text, pending/confirmed distinction preserved.');
})().catch(e=>{console.error(e);process.exitCode=1;});
