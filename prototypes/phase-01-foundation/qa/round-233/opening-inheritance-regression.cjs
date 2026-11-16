const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {stripTypeScriptTypes}=require('node:module');
const root=path.resolve(__dirname,'../../src'),cache=new Map();
const context=vm.createContext({console,structuredClone,Date,Map,Set,JSON,Object,Array,Number,String,Boolean,Math,Error,RegExp});
let state;
function mod(file){file=path.resolve(root,file);if(!file.endsWith('.ts'))file+='.ts';if(cache.has(file))return cache.get(file);let m;
 if(file.endsWith(path.join('state','useGameStore.ts')))m=new vm.SyntheticModule(['useGameStore'],function(){this.setExport('useGameStore',{getState:()=>state});},{identifier:file,context});
 else m=new vm.SourceTextModule(stripTypeScriptTypes(fs.readFileSync(file,'utf8'),{mode:'transform'}),{identifier:file,context});cache.set(file,m);return m;}
async function load(file){const m=mod(file);if(m.status==='unlinked')await m.link((id,p)=>mod(path.resolve(path.dirname(p.identifier),id)));if(m.status==='linked')await m.evaluate();return m.namespace;}
(async()=>{
 const initial=await load('initialClinical226');let openingRuns=0;
 for(let weak=-1;weak<11;weak++){
  const attempts=[];for(let i=0;i<11;i++){const node=initial.initialClinicalNodesFor(attempts)[i];assert(node);const choice=i===weak?1:node.preferred;attempts.push({nodeId:node.id,choice,preferred:initial.initialChoiceIsPreferred(node.id,choice,attempts),contentRevision:initial.initialClinicalRevision,snapshot:initial.initialClinicalSnapshot(node,choice)});assert(initial.validInitialClinicalHistory(attempts));}
  const tampered=structuredClone(attempts);tampered[0].snapshot.therapistText+=' تغییر ثبت‌نشده';assert(!initial.validInitialClinicalHistory(tampered));openingRuns++;
 }
 const {probationEncounters:p1}=await load('phaseOneData'),{phaseTwoEncounters:p2}=await load('phaseTwoData.generated');
 const {freshDesk}=await load('deskModel'),source=await load('phaseThreeSource');
 const note={clientReport:'گزارش واقعی فرضی',therapistObservation:'مشاهده محدود',provisionalUnderstanding:'فرضیه موقت',unknowns:'داده نامعلوم',nextPlan:'برنامه توافق‌شده'};
 const desk=freshDesk();state={phaseTwoUsesTestFixture:false,clinicalNoteSubmitted:true,clinicalNoteDraft:note,resumeDraft:{fullName:'بازیکن فرضی'},avatarDraft:{gender:'man'},probationAttempts:[],phaseTwoAttempts:[],phaseTwoSupervisions:[],weeklySupervisionAttempts:[],nextChapterGrowthGoal:'هدف رشد ماه اول',earnedResumeSkills:[],desk};
 const expectedSup=[],expectedLearning=[];
 for(let week=1;week<=4;week++){
  state.phaseTwoSupervisions.push({week,growthGoal:`رشد فصل دوم هفته ${week}`});state.weeklySupervisionAttempts.push({week,growthGoal:`رشد فصل اول هفته ${week}`});
  for(const client of new Set(p1.filter(e=>e.week===week).map(e=>e.client))){const text=`یادداشت سوپرویژن اول ${week} ${client}`;desk.quickNotes[`p1-supervision-w${week}-${client}`]=text;expectedSup.push(text);}
  for(const [caseId,client] of new Map(p2.filter(e=>e.week===week).map(e=>[e.caseId,e.client]))){const text=`یادداشت سوپرویژن دوم ${week} ${client}`,action=`اقدام یادگیری ${week} ${client}`;desk.quickNotes[`p2-supervision-w${week}-${caseId}`]=text;desk.quickNotes[`p2-learning-w${week}-${caseId}`]=action;expectedSup.push(text);expectedLearning.push(action);}
 }
 desk.quickNotes['phase2-month-growth']='هدف رشد ماه دوم';desk.quickNotes['P1-NIL-01']='یادداشت شخصی آغاز';
 desk.revisions['P1-NIL-01']=[{record:{...note,clientReport:'خلاصه بالینی بازبینی‌شده'}}];
 desk.addenda.push({id:'synthetic',client:'نیلوفر',encounterId:'P1-NIL-01',revisions:[{text:'نسخه اولیه مکمل'},{text:'آخرین نسخه مکمل'}]});
 const inherited=source.makeP3Source(false);
 for(const text of expectedSup)assert(inherited.supervisionHistory.some(r=>r.text===text&&r.kind==='case-supervision'));
 for(const text of expectedLearning)assert(inherited.supervisionHistory.some(r=>r.text===text&&r.kind==='case-learning'));
 assert.equal(inherited.growthHistory.length,10);assert.equal(inherited.history.find(h=>h.id==='P1-NIL-01').note.report,'خلاصه بالینی بازبینی‌شده');
 assert.equal(inherited.history.find(h=>h.id==='PRIOR-ADDENDUM-synthetic').note.report,'آخرین نسخه مکمل');assert(inherited.supervisionHistory.some(r=>r.text==='یادداشت شخصی آغاز'));
 const original={source:inherited,attempts:[],drafts:{}};const fresh={...structuredClone(inherited),agreement:{آرش:true}};
 assert.equal(source.reconcileP3Source(original,fresh).source.agreement['آرش'],true);
 const started={...original,drafts:{example:{answers:[]}}};const amended={...fresh,growthHistory:[...fresh.growthHistory,{id:'new',text:'یادداشت تازه'}]};const reconciled=source.reconcileP3Source(started,amended);
 assert.equal(reconciled.source.agreement['آرش'],false);assert.equal(reconciled.source.growthHistory.at(-1).text,'یادداشت تازه');assert.equal(source.reconcileP3Source(started,{...fresh,id:'other-source'}),started);
 const result={passed:true,checkedAt:new Date().toISOString(),separateOpeningTurns:11,openingProfiles:openingRuns,inheritedCaseSupervisionNotes:expectedSup.length,inheritedCaseLearningNotes:expectedLearning.length,inheritedGrowthNotes:10,latestClinicalRevisionAndAddendum:true,alreadySpokenAgreementPinned:true,limits:'Synthetic pure-logic checks only; no browser saves or private player data accessed; no clinical validation claim.'};fs.writeFileSync(path.join(__dirname,'opening-inheritance-regression-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
})().catch(e=>{console.error(e);process.exitCode=1;});
