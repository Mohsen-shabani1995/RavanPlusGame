import { probationEncounters } from './phaseOneData';
import { currentPhaseOneEncounter } from './phaseOneClinical.round226';
import { draftFromConversation } from './clinicalRuntime';
import { phaseTwoEncounters } from './phaseTwoData.generated';
import { phaseTwoDraft, phaseTwoEncounterForAnswers } from './phaseTwoClinicalRuntime';
import { phaseThreeEncounters, p3CaseMeta } from './phaseThreeData';
import { p3EncounterFor } from './phaseThreeClinicalVersions';
import { freshP3, validateP3, p3Answer, resolveP3Turn, p3NoteDraft, p3PriorAgreement, p3Notices, p3ReviewEvidence, p3LatestNote, p3SupervisionSummary } from './phaseThreeRuntime';
import { p3RequiresSafety } from './phaseThreeSafety';
import { briefAssessmentFor } from './phaseThreeBriefAssessment';
import { buildP3PriorFinance, getPhaseThreeFinance } from './phaseThreeFinance';
import type { ClinicalNoteDraft } from './types';
import type { P3Source, P3Save, P3Answer, P3History } from './phaseThreeTypes';
import type { P4Source, P4Note, P4History, P4CaseState, P4InheritedReview, P4Growth, P4Save } from './phaseFourTypes';

export type P4ReadableStorage = Pick<Storage,'getItem'|'key'|'length'>;
const names:Record<string,string>={NIL:'نیلوفر',ARA:'آرش',ROZ:'روژان',FAR:'فرهاد',SHI:'شیوا',KAM:'کامران',MAH:'مهین',MHT:'مهتاب',RAH:'رها',KIA:'کیان',NIM:'نیما',PAR:'پریسا',SAM:'سامان',NEG:'نگار',HAM:'حمید',MAR:'مریم'};
export const p4CaseIdForName=(client:string)=>Object.entries(names).find(([,name])=>name===client.trim().split(/\s+/)[0])?.[0]??`legacy:${client}`;
export const p4FirstName=(client:string)=>names[p4CaseIdForName(client)]??client.trim().split(/\s+/)[0];
const convert=(n:ClinicalNoteDraft):P4Note=>({report:n.clientReport,understanding:[n.therapistObservation,n.provisionalUnderstanding].filter(Boolean).join('\n'),remaining:n.unknowns,nextPlan:n.nextPlan});
const clone=<T,>(v:T):T=>structuredClone(v);
const historyKind=(id:string):P4History['kind']=>id.includes('ADDENDUM')?'addendum':/CLOSURE|SUPPORT-REVIEW/.test(id)?'closure':'session';

/** Copy the completed source, never mutate/rewrite its historical answers or keys. */
export function makeP4SourceFromP3(value:P3Save,sourceChapter3Key?:string):P4Source {
 const previous=validateP3(value);
 if(!previous.monthDone)throw Error('جمع‌بندی فصل سوم هنوز ثبت نشده است؛ برای ادامه واقعی ابتدا آن را کامل کن.');
 const history:P4History[]=previous.source.history.map(h=>({id:h.id,caseId:p4CaseIdForName(h.client),client:p4FirstName(h.client),chapter:h.id.startsWith('P1')?1:2,label:h.label,note:clone(h.note),fixture:previous.fixture,kind:historyKind(h.id),provenance:'خلاصه منتقل‌شده از ذخیره فصل سوم؛ متن و مجهول‌های منبع حفظ شده‌اند.'}));
 const supervisionHistory:P4InheritedReview[]=(previous.source.supervisionHistory??[]).map(r=>({...clone(r),client:p4FirstName(r.client),caseId:p4CaseIdForName(r.client)}));
 const growthHistory:P4Growth[]=clone(previous.source.growthHistory??[]);
 for(const a of previous.attempts){
  const e=phaseThreeEncounters.find(e=>e.key===a.encounter)!;
  history.push({id:`P3-${e.key}`,caseId:e.caseId,client:e.client,chapter:3,label:`ماه سوم · جلسه ${e.session}`,note:clone(p3LatestNote(previous,a)),fixture:previous.fixture,at:a.completedAt,kind:'session',provenance:`خلاصه ثبت‌شده بازیکن؛ نسخه گفت‌وگو ${a.clinicalRevision??'r226'}.`,revisions:[{note:clone(a.note),at:a.completedAt},...previous.recordRevisions.filter(r=>r.encounter===a.encounter).map(r=>({note:clone(r.note),at:r.at,reason:r.reason}))]});
  if(a.personalNote.trim())supervisionHistory.push({id:`P3-PERSONAL-${e.key}`,caseId:e.caseId,client:e.client,chapter:3,week:e.week,label:`ماه سوم · جلسه ${e.session} · یادداشت شخصی من`,text:a.personalNote,kind:'case-learning',at:a.completedAt});
 }
 for(const r of previous.reviews){
  for(const [caseId,text] of Object.entries(r.caseNotes))if(text.trim())supervisionHistory.push({id:`P3-SUP-W${r.week}-${caseId}`,caseId,client:names[caseId]??caseId,chapter:3,week:r.week,label:`ماه سوم · سوپرویژن هفته ${r.week} · یادداشت پرونده`,text,kind:'case-supervision',at:r.completedAt});
  for(const [caseId,text] of Object.entries(r.casePlans??{}))if(text.trim())supervisionHistory.push({id:`P3-PLAN-W${r.week}-${caseId}`,caseId,client:names[caseId]??caseId,chapter:3,week:r.week,label:`ماه سوم · سوپرویژن هفته ${r.week} · برنامه پیشنهادی`,text,kind:'case-learning',at:r.completedAt});
  for(const [evidenceId,action] of Object.entries(r.learningActions??{})){
   const encounterId=evidenceId.split(':')[0],e=phaseThreeEncounters.find(e=>e.key===encounterId);if(!e)continue;
   supervisionHistory.push({id:`P3-LEARN-W${r.week}-${evidenceId}`,caseId:e.caseId,client:e.client,chapter:3,week:r.week,label:`ماه سوم · اقدام یادگیری هفته ${r.week}`,text:action.action,kind:'case-learning',at:r.completedAt});
  }
  if(r.therapistNote.trim())growthHistory.push({id:`P3-GROWTH-W${r.week}`,chapter:3,week:r.week,label:`ماه سوم · یادداشت رشد هفته ${r.week}`,text:r.therapistNote,at:r.completedAt});
 }
 for(const [caseId,consult] of Object.entries(previous.consultation))supervisionHistory.push({id:`P3-CONSULT-${caseId}`,caseId,client:names[caseId]??caseId,chapter:3,label:'ماه سوم · مشورت اختصاصی پرونده',text:`پرسش من: ${consult.question}\nراهنمایی ثبت‌شده: ${consult.reply}`,kind:'case-supervision'});
 const caseStates:Record<string,P4CaseState>={};
 for(const [caseId] of Object.entries(p3CaseMeta)){
  const last=[...previous.attempts].reverse().find(a=>a.encounter.startsWith(caseId));
  const plan=last?[...last.answers].reverse().find(a=>a.plan&&a.planScope!=='in-session'):undefined;
  caseStates[caseId]={status:'active_targeted',lastEncounterId:last?`P3-${last.encounter}`:undefined,agreement:{status:plan?.plan==='agreed'?'agreed':plan?.plan==='not-agreed'?'declined':'unknown',text:plan?.text??'',sourceId:plan?.turnId},reason:'ادامه از هدف و نیاز باقی فصل سوم؛ پذیرش برنامه، انجام یا نتیجه تمرین را ثابت نمی‌کند.'};
 }
 const nilEnded=previous.source.niloufar.startsWith('نیلوفر دوره‌ای');
 caseStates.NIL={status:nilEnded?'ended_with_return_plan':'active_shared_care',agreement:{status:'unknown',text:''},reason:previous.source.niloufar};
 caseStates.KAM={status:previous.source.kamran.includes('خلاصه‌ای را که با او مرور کرده‌اید دریافت کرده‌ام')?'transferred_with_receipt':'transfer_pending',agreement:{status:'unknown',text:''},reason:previous.source.kamran};
 caseStates.MAH={status:'disengaged_outcome_unknown',agreement:{status:'unknown',text:''},reason:'در فصل سوم حاضر نشده؛ علت و نتیجه درمان نامعلوم است. بازگشت فصل چهارم نیازمند مرور حال و توافق تازه است.'};
 for(const caseId of ['RAH','KIA','MHT'])if(history.some(h=>h.caseId===caseId))caseStates[caseId]={status:'unknown_legacy',agreement:{status:'unknown',text:''},reason:'سابقه محفوظ است؛ نبود نوبت تازه به معنی بهبود یا شکست نیست. وضعیت مسئولیت از یادداشت منبع خوانده شود.'};
 for(const id of ['HAM','MAR'])caseStates[id]={status:'active_targeted',agreement:{status:'unknown',text:''},reason:'پرونده تازه؛ نخستین دیدار فقط پس از پیام ورود و نوبت این فصل انجام می‌شود.'};
 const skills=[...previous.source.inheritedSkills,...(previous.earnedResume?['تجربه ادامه و مستندسازی درمان فردی بزرگسال و دریافت پرونده ارجاعی، تحت سوپرویژن']:[])];
 return {id:`p3:${previous.source.id}`,name:previous.source.name,gender:previous.source.gender,fixture:previous.fixture,history,supervisionHistory,growthHistory,finance:clone(getPhaseThreeFinance(previous).entries),caseStates,externalContactCounts:{NIM:3,PAR:2},niloufar:previous.source.niloufar,kamran:previous.source.kamran,skills:[...new Set(skills)],sourceChapter3Key};
}

/** A deterministic, labelled synthetic journey; does not read real browser state. */
export function makeP4FixturePriorSave():P3Save {
 const history:P3History[]=[],supervisionHistory:NonNullable<P3Source['supervisionHistory']>=[],growthHistory:NonNullable<P3Source['growthHistory']>=[];
 for(const base of probationEncounters){
  const previousEncounterId=probationEncounters.filter(e=>e.client===base.client&&e.session<base.session).at(-1)?.id??'';
  const e=currentPhaseOneEncounter(base,{version:226,previousEncounterId,previousPlan:'agreed'},[]);
  const note=e.nodes.length?draftFromConversation(e,e.nodes.map(n=>n.choices.findIndex(c=>c.preferred))):base.recordSuggestion;
  history.push({id:base.id,client:base.client,label:`ماه اول · جلسه ${base.session} · داده فرضی بررسی`,note:convert(note),fixture:true});
 }
 for(const base of phaseTwoEncounters){
  const context={version:223 as const,previousEncounterId:base.predecessor??null,previousPlan:'agreed' as const};let choices:number[]=[];
  let e=phaseTwoEncounterForAnswers(base,[],undefined,context);const ids=e.nodes.map(n=>n.id);
  for(let i=0;i<ids.length;i++){e=phaseTwoEncounterForAnswers(base,choices,ids,context);choices.push(e.nodes[i].choices.findIndex(c=>c.preferred));}
  history.push({id:e.id,client:e.client,label:`ماه دوم · جلسه ${e.session} · داده فرضی بررسی`,note:convert(phaseTwoDraft(e,choices,[])),fixture:true});
 }
 for(const chapter of [1,2])for(const week of [1,2,3,4]){
  const encounters=(chapter===1?probationEncounters:phaseTwoEncounters).filter(e=>e.week===week);
  for(const client of new Set(encounters.map(e=>e.client))){const last=encounters.filter(e=>e.client===client).at(-1)!;const h=history.find(h=>h.id===last.id)!;
   supervisionHistory.push({id:`FIX-P${chapter}-SUP-W${week}-${p4CaseIdForName(client)}`,chapter,week,client,label:`ماه ${chapter===1?'اول':'دوم'} · سوپرویژن هفته ${week} · داده فرضی`,kind:'case-supervision',text:`مرور ${last.focus}: ${h.note.understanding}\nقدم بعد باید با مراجع و در همان حدود رضایت بررسی شود: ${h.note.nextPlan}`});
   supervisionHistory.push({id:`FIX-P${chapter}-LEARN-W${week}-${p4CaseIdForName(client)}`,chapter,week,client,label:`اقدام یادگیری پرونده · هفته ${week} · داده فرضی`,kind:'case-learning',text:`در ادامه ${client}، پیش از افزودن تکلیف نتیجه یا مانعِ ${last.focus} را می‌پرسم؛ داده نپرسیده را منفی یا بهبود فرض نمی‌کنم.`});
  }
  growthHistory.push({id:`FIX-P${chapter}-GROWTH-W${week}`,chapter,week,label:`ماه ${chapter===1?'اول':'دوم'} · رشد هفته ${week} · داده فرضی`,text:`در پرونده‌های ${[...new Set(encounters.map(e=>e.client))].join('، ')}، انتخاب واقعی و پاسخ مراجع را از پیشنهاد بهترِ سوپرویژن جدا نگه می‌دارم؛ یادداشت جلسه بعد را با همین هدف مرور می‌کنم.`});
 }
 const priorFinance=buildP3PriorFinance({ledger:probationEncounters.map(e=>({id:e.id,label:`ماه اول · جلسه ${e.session} ${e.client} · فرضی`,client:e.client,day:e.day,kind:'session',gross:100,center:50,net:50,unit:'game-credit'})),completedP1Ids:probationEncounters.map(e=>e.id),completedP2Ids:phaseTwoEncounters.map(e=>e.id),reviewSource:true,standaloneReview:false});
 const p3source:P3Source={id:'inherited-review:chapter4-full-fixture-r234',name:'درمانگر نمونه',gender:'woman',history,supervisionHistory,growthHistory,agreement:Object.fromEntries(['آرش','روژان','فرهاد','شیوا'].map(n=>[n,true])),inheritedSkills:['مرور پرونده و هدف مشترک','ثبت یادداشت بالینی','استفاده از سوپرویژن'],reviewSource:true,priorFinance,
  niloufar:'نیلوفر دوره‌ای را که برای هدف محدودِ بازبینی‌های اضافه و بازگشت به زندگی بعد از کار توافق کرده بودید به پایان رساند؛ نمونه فرضی شامل جمع‌بندی مشترک، محدودیت بهبود و راه مراجعه مجدد است. این سابقه، جلسه تازه فصل چهارم نیست.',
  kamran:'کامران برای ادامه ارزیابی به دکتر شعبانی منتقل شد. خلاصه‌ای را که با او مرور کرده‌اید دریافت کرده‌ام و مسئولیت ادامه را پذیرفته‌ام. این نمونه فرضی دریافت درمان بعدی یا درآمد تازه برای بازیکن ایجاد نمی‌کند.'};
 const p3=freshP3(p3source,true);p3.openingDone=true;p3.opening=3;
 for(const slot of phaseThreeEncounters){
  const e=p3EncounterFor(slot.key,'r233')!,priorAgreement=p3PriorAgreement(e,p3),answers:P3Answer[]=[];
  for(const raw of e.turns){const t=resolveP3Turn(raw,priorAgreement,answers);answers.push(p3Answer(t,t.choices.find(c=>c.preferred)!));}
  const safetyWork=Object.fromEntries(answers.filter(a=>p3RequiresSafety(e.key,a)).map(a=>{const turns=briefAssessmentFor(a.turnId).turns;return [a.turnId,{mode:'assessment-r229' as const,step:turns.length,choices:turns.map(t=>t.options.find(o=>o.acceptable)!.id),assessmentReviewed:true}];}));
  const completedAt=new Date(Date.UTC(2026,0,e.day,12)).toISOString();
  p3.attempts.push({encounter:e.key,answers,clinicalRevision:'r233',priorAgreement,goal:`مرور هدف ${e.focus} با حفظ اختیار مراجع`,note:p3NoteDraft(e,answers,undefined,safetyWork),personalNote:`یادداشت فرضی من: در ${e.focus}، پذیرش پیشنهاد را با اجرای واقعی و اثر آن یکی نمی‌گیرم.`,completedAt,safetyWork});
  p3.readNotices=[...new Set([...p3.readNotices,...p3Notices(p3).map(n=>n.id)])];
  if(phaseThreeEncounters.filter(x=>x.week===e.week).at(-1)?.key===e.key){
   const cases=[...new Set(p3.attempts.filter(a=>e.week===4||phaseThreeEncounters.find(row=>row.key===a.encounter)?.week===e.week).map(a=>a.encounter.slice(0,3)))];
   const evidence=p3ReviewEvidence(p3,e.week);
   p3.reviews.push({week:e.week,reviewedIds:evidence.map(row=>row.id),caseNotes:Object.fromEntries(cases.map(caseId=>{const a=[...p3.attempts].reverse().find(a=>a.encounter.startsWith(caseId))!;const summary=p3SupervisionSummary(p3,a);return [caseId,`نمونه فرضی: ${summary.formulation}\n${summary.next}`];})),casePlans:Object.fromEntries(cases.map(caseId=>[caseId,p3LatestNote(p3,[...p3.attempts].reverse().find(a=>a.encounter.startsWith(caseId))!).nextPlan])),therapistNote:`یادداشت فرضی رشد هفته ${e.week}: در پرونده‌های ${cases.map(id=>names[id]).join('، ')}، شاهد انتخاب مناسب، مجهول و هدف ادامه را جدا می‌کنم؛ پایان تقویم را پایان درمان نمی‌نویسم.`,completedAt,learningActions:Object.fromEntries(evidence.map(row=>[row.id,{action:'در فرصت بعد، گزینه جایگزین را با نیاز همان مراجع و پاسخ واقعی او بررسی می‌کنم.',targetEncounter:'',status:'planned' as const}]))});
   if(e.week===4)p3.monthDone=true;
  }
 }
 return p3;
}
export function makeP4FixtureSource():P4Source {
 const out=makeP4SourceFromP3(makeP4FixturePriorSave());
 out.id='fictional-chapters-1-3-r234';
 out.history.forEach(h=>{h.provenance='داده ساختگیِ اختصاصی برای بررسی فصل چهارم؛ سابقه بازیکن واقعی نیست.';if(!h.label.includes('فرضی'))h.label+=' · داده فرضی بررسی';});
 return out;
}

export type P4SourceCandidate={key:string;name:string;fixture:boolean;completedAt:string;attempts:number};
export function p4SourceCandidates(storage:P4ReadableStorage=localStorage):P4SourceCandidate[]{
 const rows:P4SourceCandidate[]=[];
 for(let i=0;i<storage.length;i++){const key=storage.key(i);if(!key?.startsWith('ravanplus-p3-r226:')||/:before-|:backup:/.test(key))continue;
  try{const s=validateP3(JSON.parse(storage.getItem(key)??'null'));if(s.monthDone&&key===`ravanplus-p3-r226:${s.source.id}`)rows.push({key,name:s.source.name,fixture:s.fixture,completedAt:s.reviews.at(-1)!.completedAt,attempts:s.attempts.length});}catch{/* Invalid candidates are not silently used as completed journeys. */}
 }
 return rows.sort((a,b)=>a.key.localeCompare(b.key));
}
export class P4SourceSelectionError extends Error{candidates:P4SourceCandidate[];constructor(candidates:P4SourceCandidate[]){super(candidates.length?'بیش از یک پایان فصل سوم موجود است؛ مسیر موردنظر را برای ادامه انتخاب کن.':'فصل سومِ کامل‌شده پیدا نشد؛ می‌توانی از مسیر بررسی با داده فرضی وارد شوی.');this.candidates=candidates;}}
export function createP4Source(fixture:boolean,selectedP3Key?:string,storage?:P4ReadableStorage):P4Source{
 if(fixture)return makeP4FixtureSource();
 const readable=storage??globalThis.localStorage;
 const candidates=p4SourceCandidates(readable);
 const key=selectedP3Key??(candidates.length===1?candidates[0].key:undefined);
 if(!key)throw new P4SourceSelectionError(candidates);
 if(!candidates.some(c=>c.key===key))throw Error('ذخیره انتخاب‌شده فصل سوم معتبر و کامل نیست؛ داده قبلی تغییر نکرد.');
 return makeP4SourceFromP3(JSON.parse(readable.getItem(key)!),key);
}

/** Source refresh does not rewrite the inherited baseline of a started P4 run. */
export function reconcileP4Source(save:P4Save,fresh:P4Source):P4Save{
 if(save.source.id!==fresh.id||save.fixture!==fresh.fixture)return save;
 const started=save.attempts.length>0||Object.keys(save.drafts).length>0;
 const source=clone(fresh);
 if(started)source.caseStates=clone(save.source.caseStates);
 return JSON.stringify(source)===JSON.stringify(save.source)?save:{...save,source,caseStates:started?save.caseStates:clone(fresh.caseStates)};
}
