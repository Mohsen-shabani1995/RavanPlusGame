// Explicitly fictional review data. No user storage or knowledge-base writes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../prototypes/phase-01-foundation');
const {stripTypeScriptTypes}=require('node:module');
const cache=new Map();let state;
const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function getModule(file){file=path.resolve(root,'src',file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);
 if(file.endsWith(path.join('state','useGameStore.ts'))){const m=new vm.SyntheticModule(['useGameStore'],function(){this.setExport('useGameStore',{getState:()=>state});},{context});cache.set(file,m);return m;}
 const m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=getModule(file);if(m.status==='unlinked')await m.link((id,parent)=>getModule(path.resolve(path.dirname(parent.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const p1=await load('phaseOneData'),revision=await load('phaseOneClinical.round226'),initial=await load('initialClinical226'),clinical=await load('clinicalRuntime'),assist=await load('clinicalNoteAssist');
 const sourceModule=await load('phaseThreeSource'),runtime=await load('phaseThreeRuntime'),finance=await load('phaseThreeFinance');
 state={phaseTwoUsesTestFixture:true,clinicalNoteSubmitted:false,probationAttempts:[],phaseTwoAttempts:[],phaseTwoSupervisions:[],weeklySupervisionAttempts:[],nextChapterGrowthGoal:'',desk:{quickNotes:{},addenda:[],ledger:[],revisions:{}},resumeDraft:{fullName:'محسن'},avatarDraft:{gender:'man'},earnedResumeSkills:[]};
 const source=sourceModule.makeP3Source(true);
 source.id='inherited-review:2026-11-14-r226-full-history';source.name='محسن';source.gender='man';source.reviewSource=true;
 const convert=n=>({report:n.clientReport,understanding:`${n.therapistObservation}\n${n.provisionalUnderstanding}`,remaining:n.unknowns,nextPlan:n.nextPlan});
 const choices=[];
 for(let i=0;i<11;i++){const n=initial.initialClinicalNodesFor(choices)[i],choice=n.preferred;choices.push({nodeId:n.id,choice,preferred:true,contentRevision:initial.initialClinicalRevision,snapshot:initial.initialClinicalSnapshot(n,choice)});}
 assert(initial.validInitialClinicalHistory(choices));
 const initialNote=assist.clinicalNoteSummary({client:'نیلوفر',focus:'شناخت نگرانی و اثر آن بر کار و خواب، همراه با برنامه بررسی زیر نظر سوپروایزر',evidence:choices.map(a=>({id:a.nodeId,title:a.snapshot.prompt||a.nodeId,cue:a.snapshot.patientLine,response:a.snapshot.response,text:a.snapshot.therapistText,kind:['N04','N06','N07'].includes(a.nodeId)?'assessment':'opening'})),plan:{status:'agreed',text:choices.at(-1).snapshot.therapistText},openQuestions:['صورت‌بندی فعلی موقت است؛ دامنه نشانه‌ها و علل احتمالی در ادامه بررسی می‌شود.']});
 const first=[{id:'P1-NIL-01',client:'نیلوفر',label:'ماه اول · جلسه ۱ · نمونه فرضی برای بررسی',note:convert(initialNote),fixture:true}];
 const prior=[];
 for(const base of p1.probationEncounters.filter(e=>e.id!=='P1-NIL-01')){
  const entry=revision.phaseOneContextAtEntry(base,prior,choices),selected=[];let e=revision.currentPhaseOneEncounter(base,entry,selected);
  for(let i=0;i<e.nodes.length;i++){e=revision.currentPhaseOneEncounter(base,entry,selected);const found=e.nodes[i].choices.findIndex(c=>c.preferred);selected.push(found<0?0:found);}
  e=revision.currentPhaseOneEncounter(base,entry,selected);const note=clinical.draftFromConversation(e,selected);
  prior.push({encounterId:e.id,nodeIds:e.nodes.map(n=>n.id),nodeChoices:selected,phaseOneContext:entry,record:note});
  first.push({id:e.id,client:e.client,label:`ماه اول · جلسه ${e.session} · نمونه فرضی برای بررسی`,note:convert(note),fixture:true});
 }
 source.history=[...first,...source.history];
 const guidance={
 'نیلوفر':'تغییر در نگرانی و بازبینی اضافه را با مثال خود نیلوفر و اثرش بر زندگی مرور کن؛ پایان هدف مشترک با درمان کامل همه نگرانی‌ها یکی نیست. سابقه پایان و راه بازگشت را حفظ کن.',
 'آرش':'سوگ پدر و اثر آن بر زندگی و رابطه‌ها را در بافت زمانی خودش دنبال کن. در جلسه بعد، تجربه واقعی قدم مورد توافق و مانعش را بشنو؛ انجام تمرین یا بهبود را از قبل فرض نکن.',
 'رها':'دلیل مراجعه و هدف خود رها را از دیگر پرونده‌ها جدا نگه دار؛ اطلاعات ناکافی را مشخص کن و ادامه یا پیگیری را به تصمیم ثبت‌شده وابسته کن.',
 'مهتاب':'تغییر وضعیت و نیاز به حمایت جاری را در اولویت قرار بده. ادامه مراقبت با دکتر شعبانی است؛ پایان بخش بازیکن به معنی ترخیص یا بهبود نیست.',
 'کیان':'شکایت و اثر آن بر کارکرد را با مثال روشن دنبال کن؛ نیاز به بررسی جسمی را با تفسیر روان‌شناختی جایگزین نکن. برنامه بعدی به توافق واقعی وابسته باشد.',
 'روژان':'ترس از ارزیابی دیگران، توجه به خود و رفتارهای ایمنی را در موقعیت مشخص بررسی کن. تمرین بعدی را با رضایت و پیش‌بینی خود او تنظیم کن و نتیجه را در دیدار بعد بشنو.',
 'فرهاد':'حمله‌های ترس و اجتناب را به موقعیت شروع و برداشت از حس‌های بدنی وصل کن. از فرض‌کردن سانحه یا تشخیص بدون شاهد پرهیز کن؛ آمادگی و رضایت برای تمرین باید روشن باشد.',
 'شیوا':'مشکل و هدف خاص شیوا را محور قرار بده؛ گفته، برداشت موقت و داده نامعلوم را جدا ثبت کن. قدم بعدی را با ترجیح و مانع خود او هماهنگ کن.',
 'مهین':'خلق پایین و دشواری خانوادگی را در کنار کارکرد، شرایط جسمی و خواسته خودش بررسی کن. فعالیت کوچکِ قابل انجام را جای اجبار به شادبودن بگذار؛ محرمانگی خانوادگی محفوظ است.',
 'کامران':'ادامه ارزیابی با دکتر شعبانی و هماهنگی پذیرش پیگیری می‌شود. تحویل خلاصه، پذیرفتن نوبت و انجام درمان سه رویداد جدا هستند؛ هنوز نتیجه جلسه آینده معلوم نیست.'
 };
 source.supervisionHistory=[];
 for(const chapter of [1,2])for(const client of new Set(source.history.filter(h=>h.id.startsWith(`P${chapter}-`)).map(h=>h.client))){
  const h=source.history.filter(h=>h.client===client&&h.id.startsWith(`P${chapter}-`)).at(-1);
  const text=guidance[client]||'هدف و داده باقی‌مانده همین پرونده را مرور کن و نتیجه آینده را از قبل فرض نکن.';
  source.supervisionHistory.push({id:`FIXTURE-P${chapter}-SUP-${client}`,chapter,week:4,client,label:`ماه ${chapter===1?'اول':'دوم'} · یادداشت سوپرویژن ${client} · نمونه فرضی`,text:`یادداشت آموزشی فرضی برای آزمون انتقال پرونده: ${text}`,kind:'case-supervision'});
  source.supervisionHistory.push({id:`FIXTURE-P${chapter}-LEARN-${client}`,chapter,week:4,client,label:`ماه ${chapter===1?'اول':'دوم'} · برنامه یادگیری ${client} · نمونه فرضی`,text:`برای دیدار یا مرور بعد، گفته مراجع را از فرضیه خودم جدا ثبت می‌کنم و بررسی می‌کنم قدم بعدی واقعاً با او توافق شده باشد. موضوع نیازمند پیگیری در این پرونده: ${h.note.remaining}`,kind:'case-learning'});
 }
 source.growthHistory=[{id:'FIXTURE-P1-GROWTH',chapter:1,week:4,label:'ماه اول · یادداشت رشد فرضی',text:'در شروع هر دیدار، حال فعلی و هدف مراجع را می‌پرسم؛ در پایان، فهم مشترک و قدم کوچک مورد توافق را مرور می‌کنم. این هدف تمرین است و گواه تسلط نیست.'},{id:'FIXTURE-P2-GROWTH',chapter:2,week:4,label:'ماه دوم · یادداشت رشد فرضی',text:'در فصل سوم از یادداشت قبلی و راهنمایی سوپرویژن شروع می‌کنم؛ انجام تمرین و بهبود را پیش‌فرض نمی‌گیرم. دلیل تصمیم و داده مخالف یا نامعلوم را جدا ثبت خواهم کرد.'}];
 source.priorFinance=finance.buildP3PriorFinance({ledger:first.map(h=>({id:h.id,label:`${h.label} · اعتبار فرضی`,kind:'session',gross:100,center:50,net:50,unit:'game-credit'})),completedP1Ids:first.map(h=>h.id),completedP2Ids:source.history.filter(h=>h.id.startsWith('P2-')).map(h=>h.id),reviewSource:true,standaloneReview:false});
 const save=runtime.freshP3(source,true);runtime.validateP3(save);assert.equal(save.attempts.length,0);assert.equal(save.opening,0);assert.equal(save.openingDone,false);
 const output=path.join(root,'qa/round-226/phase3-start-with-prior-history.json');assert(!fs.existsSync(output),'Existing review fixture is not overwritten');fs.writeFileSync(output,JSON.stringify(save,null,2)+'\n');
 console.log(JSON.stringify({output,validated:true,sourceId:source.id,p1History:first.length,p2History:source.history.length-first.length,supervisionNotes:source.supervisionHistory.filter(x=>x.kind==='case-supervision').length,learningNotes:source.supervisionHistory.filter(x=>x.kind==='case-learning').length,growthNotes:source.growthHistory.length,priorFinanceEntries:source.priorFinance.entries.length,phase3Attempts:save.attempts.length,opening:save.opening,openingDone:save.openingDone}));
})().catch(error=>{console.error(error);process.exitCode=1;});
