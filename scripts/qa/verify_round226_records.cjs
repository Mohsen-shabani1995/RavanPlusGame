// Isolated logic assertions. No browser, user storage or KB writes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../prototypes/phase-01-foundation');
const {stripTypeScriptTypes}=require('node:module');
const cache=new Map();let state;
const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
function getModule(file){
 file=path.resolve(root,'src',file);if(!file.endsWith('.ts'))file+='.ts';
 if(cache.has(file))return cache.get(file);
 if(file.endsWith(path.join('state','useGameStore.ts'))){const m=new vm.SyntheticModule(['useGameStore'],function(){this.setExport('useGameStore',{getState:()=>state});},{context});cache.set(file,m);return m;}
 const js=stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'});
 const m=new vm.SourceTextModule(js,{identifier:file,context});cache.set(file,m);return m;
}
async function load(file){const m=getModule(file);if(m.status==='unlinked')await m.link((id,parent)=>getModule(path.resolve(path.dirname(parent.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
const tests=[];function check(label,fn){fn();tests.push(label);}
const runtime=await load('phaseThreeRuntime'),data=await load('phaseThreeData'),assist=await load('clinicalNoteAssist'),p1=await load('clinicalRuntime');
const p2=await load('phaseTwoClinicalRuntime'),p2data=await load('phaseTwoData.generated'),safety=await load('phaseThreeSafety'),supportFor=(await load('phaseThreeSafetyContent')).supportContentFor;
const p1data=await load('phaseOneData'),sourceModule=await load('phaseThreeSource');
const p1revision=await load('phaseOneClinical.round226');
const p1supervision=await load('phaseOneSupervision.round226');
const source={id:'review-fictional-r223',name:'بازیکن بررسی',gender:'man',history:[],agreement:{'آرش':true,'روژان':true,'فرهاد':true,'شیوا':true},niloufar:'جمع‌بندی فرضی',kamran:'هماهنگی فرضی',inheritedSkills:[],supervisionHistory:[],growthHistory:[],reviewSource:true};
function runAnswers(e,preferred=true,prior=true){const answers=[];for(const turn of e.turns){const resolved=runtime.resolveP3Turn(turn,prior,answers);const choice=resolved.choices.find(c=>c.preferred===preferred)??resolved.choices[0];answers.push(runtime.p3Answer(resolved,choice));}return answers;}
check('summary bounds observed evidence, excludes unseen and educational feedback',()=>{
 const evidence=Array.from({length:13},(_,i)=>({id:`T${i}`,title:`ارزیابی ${i}`,kind:'assessment',cue:`cue-${i}`,response:`observed-${i}`,text:`choice-${i}`}));
 const n=assist.clinicalNoteSummary({client:'آرش',focus:'مرور سوگ',evidence});
 assert.equal((n.clientReport.match(/observed-/g)||[]).length,3);assert(!n.clientReport.includes('cue-'));assert(!JSON.stringify(n).includes('observed-12'));
 assert(!n.unknowns.includes('نیازمند مرور در سوپرویژن'));
});
check('last between-session refusal supersedes earlier acceptance; consent is not execution',()=>{
 const n=assist.clinicalNoteSummary({client:'نیما',focus:'تمرین',evidence:[{id:'A',title:'قرار',cue:'',response:'بله',plan:'agreed',text:'قدم اول'},{id:'B',title:'تمرین همین جلسه',cue:'',response:'آماده‌ام',plan:'agreed',planScope:'in-session'},{id:'C',title:'قرار بعدی',cue:'',response:'نه',plan:'not-agreed',text:'قدم آخر'}]});
 assert(n.nextPlan.includes('پذیرفته‌شده ثبت نمی‌شود'));assert(!n.therapistObservation.includes('اجرای محدود در روایت ثبت شد'));
 assert(!runtime.agreedBetweenSessions([{plan:'agreed',planScope:'in-session'}]));
});
check('NIM3 execution and no-consent alternate remain distinct',()=>{
 const e=data.phaseThreeEncounters.find(e=>e.key==='NIM3'),t=e.turns.find(t=>t.id==='NIM3-R226-OBSERVE');assert(t);
 const absent=runtime.resolveP3Turn(t,true,[]),performed=runtime.resolveP3Turn(t,true,[{plan:'agreed',planScope:'in-session'}]);
 assert.equal(absent.choices.find(c=>c.preferred).intervention,'not-performed');assert.equal(performed.choices.find(c=>c.preferred).intervention,'performed');
 assert.equal(runtime.p3Answer(absent,absent.choices.find(c=>c.preferred)).intervention,'not-performed');
});
check('P1 and P2 suggestions also omit full conversation and educational feedback',()=>{
 const e1=p1data.probationEncounters.find(e=>e.client==='آرش');const n1=p1.draftFromConversation(e1,e1.nodes.map(n=>n.choices.findIndex(c=>c.preferred)));
 assert(n1.clientReport.length<e1.nodes.map(n=>n.clientLine+n.choices[0].response).join('').length);
 const base=p2data.phaseTwoEncounters.find(e=>e.client==='آرش');const e2=p2.phaseTwoEncounterForAnswers(base,undefined,undefined,{version:223,previousEncounterId:null,previousPlan:'unknown'});
 const n2=p2.phaseTwoDraft(e2,e2.nodes.map(n=>n.choices.findIndex(c=>c.preferred)),[]);
 assert(!n2.unknowns.includes('نیازمند مرور در سوپرویژن'));assert(n2.clientReport.split('«').length<=4);
});
check('P1 current handoff is actually received; old scenes and implicit consent stay unchanged',()=>{
 for(const id of ['P1-MAH-02','P1-MAH-03']){
  const base=p1data.probationEncounters.find(e=>e.id===id),original=JSON.stringify(base);
  const e=p1revision.currentPhaseOneEncounter(base),choices=e.nodes.map(n=>n.choices.findIndex(c=>!c.preferred));
  assert(e.nodes.every(n=>n.id.startsWith('R226-')));
  assert.equal(p1revision.phaseOneHandoffSummary(e,choices.slice(0,3)),null);
  const note=p1.draftFromConversation(e,choices);assert(note.therapistObservation.includes('مسئولیت'));assert(note.nextPlan.includes('همین حالا'));assert(note.nextPlan.includes('معلوم نیست'));
  assert.equal(JSON.stringify(p1revision.phaseOneEncounterForAnswers(base,base.nodes.map(n=>n.id))),original);assert.equal(JSON.stringify(base),original);
 }
 const kia=p1revision.currentPhaseOneEncounter(p1data.probationEncounters.find(e=>e.id==='P1-KIA-01'));
 assert.equal(p1revision.phaseOneExplicitPlan(kia,kia.nodes.map(n=>n.choices.findIndex(c=>c.preferred))).status,'unknown');
 assert(!kia.nodes.find(n=>n.id==='R226-K08').choices[1].response.includes('دارو'));
 const nil=p1revision.currentPhaseOneEncounter(p1data.probationEncounters.find(e=>e.id==='P1-NIL-04'));
 assert(nil.nodes.find(n=>n.id==='R226-P1-NIL-04-X1').choices[0].response.includes('کار کمتری'));
});
check('P1 supervision praise requires real limited evidence; historical text is stable',()=>{
 const base=p1data.phaseOneWeeklySupervisions[0],original=JSON.stringify(base),good=[{nodeId:'N05',choice:0},{nodeId:'N10',choice:0}],weak=[{nodeId:'N05',choice:1},{nodeId:'N10',choice:1}];
 const c=p1supervision.createPhaseOneSupervisionContext(good),w=p1supervision.createPhaseOneSupervisionContext(weak);
 assert(p1supervision.phaseOneSupervisionForAnswers(base,c).nodes.find(n=>n.id==='S1-02').choices[0].response.includes('دو رفتار محدود'));
 assert(p1supervision.phaseOneSupervisionForAnswers(base,w).nodes.find(n=>n.id==='S1-02').choices[0].response.includes('باید اجرای واقعی'));
 assert.equal(JSON.stringify(p1supervision.phaseOneSupervisionForAnswers(base)),original);assert.equal(JSON.stringify(base),original);
 assert(p1supervision.validPhaseOneSupervisionContext(c,good));assert(!p1supervision.validPhaseOneSupervisionContext(c,weak));assert(!p1supervision.validPhaseOneSupervisionContext({initialClinicalEvidence:good},good));
});
check('P1 follow-ups preserve absent prior agreement and ask fresh consent before a new plan',()=>{
 const n2=p1data.probationEncounters.find(e=>e.id==='P1-NIL-02');
 const noPrior=p1revision.phaseOneContextAtEntry(n2,[],[]),agreed=p1revision.phaseOneContextAtEntry(n2,[],[{nodeId:'N11',choice:0}]);
 assert.equal(noPrior.previousPlan,'unknown');assert.equal(agreed.previousPlan,'agreed');
 assert(p1revision.currentPhaseOneEncounter(n2,noPrior).nodes[0].choices[0].text.includes('در یادداشت در دسترس، توافق روشنی'));
 assert(p1revision.currentPhaseOneEncounter(n2,agreed).nodes[0].clientLine.includes('قرار شد'));
 const n3=p1data.probationEncounters.find(e=>e.id==='P1-NIL-03'),ctx=p1revision.phaseOneContextAtEntry(n3,[],[]),current=p1revision.currentPhaseOneEncounter(n3,ctx),weakChoices=current.nodes.map(n=>n.choices.findIndex(c=>!c.preferred));
 const rendered=p1revision.phaseOneEncounterForAnswers(n3,current.nodes.map(n=>n.id),ctx,weakChoices);
 assert(rendered.nodes.find(n=>n.id==='R226-N3-08').choices[0].text.includes('آیا با آوردن فقط یک مثال'));
 assert.equal(p1revision.phaseOneExplicitPlan(rendered,weakChoices).status,'unknown');
 const n4=p1data.probationEncounters.find(e=>e.id==='P1-NIL-04'),previous={encounterId:n3.id,nodeIds:current.nodes.map(n=>n.id),nodeChoices:weakChoices,phaseOneContext:ctx};
 const next=p1revision.phaseOneContextAtEntry(n4,[previous],[]);assert.equal(next.previousPlan,'unknown');assert(p1revision.currentPhaseOneEncounter(n4,next).nodes.find(n=>n.id==='R226-N4-02').choices[0].text.includes('در یادداشت در دسترس، توافق روشنی'));
 for(const [key,id] of [['P1-NIL-02','R226-N2-01'],['P1-NIL-03','R226-N3-03'],['P1-NIL-04','R226-N4-02'],['P1-ARA-02','R226-B02']]){
  const base=p1data.probationEncounters.find(e=>e.id===key),unknown=p1revision.phaseOneContextAtEntry(base,[],[]);
  const unresolved=p1revision.currentPhaseOneEncounter(base,unknown),declined=p1revision.currentPhaseOneEncounter(base,{...unknown,previousPlan:'not-agreed'});
  assert(unresolved.nodes.find(n=>n.id===id).choices[0].text.includes('در یادداشت در دسترس، توافق روشنی'));
  assert(!unresolved.nodes.find(n=>n.id===id).clientLine.includes('توافق روشنی نداشتیم'));
  assert.notEqual(unresolved.nodes.find(n=>n.id===id).clientLine,declined.nodes.find(n=>n.id===id).clientLine);
  assert.deepEqual(unresolved.nodes.map(n=>n.id),declined.nodes.map(n=>n.id));
 }
 assert(!p1revision.validPhaseOneContext(n4,{...next,previousEncounterId:'P1-ARA-02'}));
 assert.equal(JSON.stringify(p1revision.phaseOneEncounterForAnswers(n3,n3.nodes.map(n=>n.id),ctx,weakChoices)),JSON.stringify(n3));
});
check('P2 R226 retains old text and explicit refusal while correcting patient voice and causal claim',()=>{
 for(const key of ['FAR1','FAR2','FAR3','ARA5']){
  const base=p2data.phaseTwoEncounters.find(e=>e.dialogueKey===key),ctx={version:223,previousEncounterId:key==='FAR1'?null:base.predecessor,previousPlan:'agreed'};
  let e=p2.phaseTwoEncounterForAnswers(base,undefined,undefined,ctx),choices=[];const ids=e.nodes.map(n=>n.id);
  assert(e.nodes.every(n=>n.id.startsWith('R226-')));
  for(let i=0;i<ids.length;i++){e=p2.phaseTwoEncounterForAnswers(base,choices,ids,ctx);choices.push(0);}
  e=p2.phaseTwoEncounterForAnswers(base,choices,ids,ctx);
  assert.equal(p2.phaseTwoAgreementFromChoices(e,choices).status,'agreed');
  if(key.startsWith('FAR'))assert(!e.nodes.find(n=>n.id.endsWith('-TEACH')).choices[0].response.includes('ثبت کنید'));
  else assert(!e.nodes[0].choices[0].text.includes('نتیجه قدم‌هایی'));
  choices[choices.length-1]=1;e=p2.phaseTwoEncounterForAnswers(base,choices,ids,ctx);assert.equal(p2.phaseTwoAgreementFromChoices(e,choices).status,'not-agreed');
  const historicalIds=ids.map(id=>id.replace('R226-',key.startsWith('FAR')?'R224-':'R223-'));
  const historical=p2.phaseTwoEncounterForAnswers(base,choices,historicalIds,ctx);assert(!historical.nodes.some(n=>n.id.startsWith('R226-')));
 }
});
function fullChapter(weak){const save=runtime.freshP3(structuredClone(source),true);save.openingDone=true;save.opening=3;
 for(const e of data.phaseThreeEncounters){save.readNotices=runtime.p3Notices(save).map(n=>n.id);const prior=runtime.p3PriorAgreement(e,save),answers=runAnswers(e,!weak,prior);const actions={},works={};
  for(const answer of answers.filter(a=>safety.p3RequiresSafety(e.key,a))){const support=supportFor(answer.turnId);actions[answer.turnId]=safety.p3SafetyMode(answer.turnId);works[answer.turnId]={step:support.turns.length,choices:support.turns.map(t=>t.options.find(o=>o.acceptable).id),route:'supervisor',received:true,coordinated:true};}
  save.attempts.push({encounter:e.key,answers,priorAgreement:prior,goal:'هدف مشخص بر پایه سابقه همین مراجع',personalNote:'یادداشت شخصی برای تمرین بیشتر در آینده',note:runtime.p3NoteDraft(e,answers,actions,works),completedAt:new Date().toISOString(),safetyActions:actions,safetyWork:works});
  if(data.phaseThreeEncounters.filter(x=>x.week===e.week).every(x=>save.attempts.some(a=>a.encounter===x.key))){const evidence=runtime.p3ReviewEvidence(save,e.week);const caseIds=[...new Set(save.attempts.filter(a=>e.week===4||data.phaseThreeEncounters.find(x=>x.key===a.encounter).week===e.week).map(a=>a.encounter.slice(0,3)))];save.reviews.push({week:e.week,reviewedIds:evidence.map(x=>x.id),caseNotes:Object.fromEntries(caseIds.map(id=>[id,'یادداشت آموزشی همین پرونده و قدم بعد'])),therapistNote:'برنامه شخصی برای تمرین مهارت و بررسی شاهد',learningActions:Object.fromEntries(evidence.map(row=>[row.id,{action:'در فرصت بعد با پاسخ واقعی و توافق روشن ادامه می‌دهم.',targetEncounter:'',status:'not-observed'}])),completedAt:new Date().toISOString()});}
 }
 save.readNotices=runtime.p3Notices(save).map(n=>n.id);save.monthDone=true;return save;
}
const good=fullChapter(false),weak=fullChapter(true);
check('full 26-session preferred and supported weak paths structurally validate',()=>{assert.equal(good.attempts.length,26);for(const save of [good,weak]){for(const a of save.attempts){const e=data.phaseThreeEncounters.find(e=>e.key===a.encounter);assert(safety.p3SafetyActionsValid(e.key,a.answers,a.safetyActions,true,a.answers.length,a.safetyWork),`safety:${e.key}`);for(const [i,answer] of a.answers.entries()){const turn=runtime.resolveP3Turn(e.turns[i],a.priorAgreement,a.answers.slice(0,i));assert.equal(JSON.stringify(answer),JSON.stringify(runtime.p3Answer(turn,turn.choices.find(c=>c.id===answer.choiceId))),`answer:${e.key}:${i}`);}}runtime.validateP3(save);}});
check('monthly review retains earlier-week issues and read-only checkbox is not learning',()=>{const rows=runtime.p3ReviewEvidence(weak,4);assert(rows.some(r=>r.encounter.week===1));assert(rows.some(r=>r.encounter.week===3));assert.equal(rows.length,weak.attempts.flatMap(a=>a.answers.filter(x=>!x.preferred)).length);const broken=structuredClone(weak);delete broken.reviews[0].learningActions;assert.throws(()=>runtime.validateP3(broken));});
check('later evidence must be a real preferred response, not a fabricated mastery claim',()=>{const mix=structuredClone(good);const e=data.phaseThreeEncounters[0];mix.attempts[0].answers=runAnswers(e,false,true);const id=runtime.p3ReviewEvidence(mix,1)[0].id;const candidates=runtime.p3LearningEvidence(mix,id);assert(candidates.every(c=>c.answer.preferred&&c.encounter.session>e.session));assert.equal(runtime.p3LearningEvidence(mix,'fake-id').length,0);});
check('record provenance rejects nonexistent source turns and revisions retain reasons',()=>{const copy=structuredClone(good);copy.recordRevisions.push({encounter:copy.attempts[0].encounter,note:{...copy.attempts[0].note,remaining:'داده جدید هنوز لازم است'},reason:'تفکیک گفته از برداشت اولیه',at:new Date().toISOString()});runtime.validateP3(copy);copy.attempts[0].recordContext={observation:'مشاهده متنی',workingHypothesis:'فرضیه موقت',counterEvidence:'نیازمند پرسش بعدی',supportingTurnIds:['fabricated'],knowledgeStatus:'insufficient',actionOwner:'بازیکن',actionDue:'جلسه بعد'};assert.throws(()=>runtime.validateP3(copy));});
check('P1/P2 per-case supervision and global growth transfer separately; fixture creates none',()=>{
 const p1e=p1data.probationEncounters.find(e=>e.client==='آرش'),p2e=p2data.phaseTwoEncounters.find(e=>e.client==='آرش');
 state={phaseTwoUsesTestFixture:false,clinicalNoteSubmitted:false,probationAttempts:[{encounterId:p1e.id,record:{clientReport:'گزارش نمونه',therapistObservation:'مشاهده',provisionalUnderstanding:'فرضیه',unknowns:'نامعلوم',nextPlan:'قرار'}}],phaseTwoAttempts:[],phaseTwoSupervisions:[{week:p2e.week,growthGoal:'رشد عمومی ماه دوم'}],weeklySupervisionAttempts:[{week:p1e.week,growthGoal:'رشد عمومی ماه اول'}],nextChapterGrowthGoal:'تمرین ماه بعد',desk:{quickNotes:{[`p1-supervision-w${p1e.week}-آرش`]:'یادداشت اختصاصی آرش ماه اول',[`p2-supervision-w${p2e.week}-${p2e.caseId}`]:'یادداشت اختصاصی آرش ماه دوم',[p1e.id]:'یادداشت شخصی آرش','phase2-month-growth':'رشد پایانی ماه دوم'},addenda:[],ledger:[],revisions:{}},resumeDraft:{fullName:'بازیکن بررسی'},avatarDraft:{gender:'man'},earnedResumeSkills:[]};
 const module=sourceModule,result=module.makeP3Source(false);assert(!result.history.some(h=>h.id.includes('-SUP-')));assert.equal(result.supervisionHistory.filter(h=>h.kind==='case-supervision').length,2);assert(result.growthHistory.some(h=>h.text==='رشد عمومی ماه اول'));assert.equal(result.supervisionHistory.find(h=>h.kind==='case-learning').week,p1e.week);assert.equal(module.makeP3Source(true).growthHistory.length,0);
});
check('Nima baseline survives the concise note only as the actual selected self-report',()=>{
 const e=data.phaseThreeEncounters.find(e=>e.key==='NIM1');
 for(const preferred of [true,false]){const answers=runAnswers(e,preferred,false),baseline=answers.find(a=>a.turnId==='NIM1-05');const note=runtime.p3NoteDraft(e,answers);assert(note.report.includes(baseline.response));assert.equal((note.report.match(/«/g)||[]).length,3);if(preferred)assert(note.report.includes('۱۲۰')||note.report.includes('120'));}
});
console.log(JSON.stringify({status:'PASS',checks:tests.length,tests,limits:'Isolated runtime/content-source assertions; not browser usability or clinical validation.'},null,2));

})().catch(error=>{console.error(error);process.exitCode=1;});
