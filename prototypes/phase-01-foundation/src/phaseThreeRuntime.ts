import {p3SafetyActionsValid,p3PendingSafety,p3SafetyClinicalSummary,p3SupportMistakes,p3SupportWorkValid} from './phaseThreeSafety';
import {isP3PriorFinance} from './phaseThreeFinance';
import {clinicalNoteSummary} from './clinicalNoteAssist';
import { phaseThreeEncounters, p3CaseMeta } from './phaseThreeData';
import { p3ClinicalRevisionValid, p3EncounterForSave } from './phaseThreeClinicalVersions';
import type { P3Answer, P3Attempt, P3Choice, P3Encounter, P3Note, P3Save, P3Source, P3Turn } from './phaseThreeTypes';

export const blankP3Note = ():P3Note => ({report:'',understanding:'',remaining:'',nextPlan:''});
export const agreed = (answers:P3Answer[]) => [...answers].reverse().find(a=>a.plan)?.plan === 'agreed';
export const agreedBetweenSessions = (answers:P3Answer[]) => [...answers].reverse().find(a=>a.plan&&a.planScope!=='in-session')?.plan === 'agreed';
export function resolveP3Turn(turn:P3Turn, priorAgreement:boolean, answers:P3Answer[]) {
 const current = agreed(answers);
 const cue = !current && turn.withoutCurrentPlan ? turn.withoutCurrentPlan : !priorAgreement && turn.withoutPriorPlan ? turn.withoutPriorPlan : turn.cue;
 return {...turn,cue,choices:turn.choices.map(c=>({...c,
 intervention:!current&&c.interventionWithoutCurrentPlan?c.interventionWithoutCurrentPlan:c.intervention,
 text:!current&&c.textWithoutCurrentPlan?c.textWithoutCurrentPlan:!priorAgreement&&c.textWithoutPriorPlan?c.textWithoutPriorPlan:c.text,
 reason:!current&&c.reasonWithoutCurrentPlan?c.reasonWithoutCurrentPlan:!priorAgreement&&c.reasonWithoutPriorPlan?c.reasonWithoutPriorPlan:c.reason,
 response:!current&&c.responseWithoutCurrentPlan?c.responseWithoutCurrentPlan:!priorAgreement&&c.responseWithoutPriorPlan?c.responseWithoutPriorPlan:c.response}))};
}
export function p3Answer(turn:P3Turn, choice:P3Choice):P3Answer {
 return {turnId:turn.id,choiceId:choice.id,cue:turn.cue,text:choice.text,response:choice.response,preferred:choice.preferred,reason:choice.reason,plan:choice.plan,planScope:choice.planScope,intervention:choice.intervention,safety:choice.safety};
}
export function p3Progress(save:P3Save) {
 const done = new Set(save.attempts.map(a=>a.encounter));
 let week=1;
 while(week<4 && phaseThreeEncounters.filter(e=>e.week===week).every(e=>done.has(e.key)) && save.reviews.some(r=>r.week===week)) week++;
 const slot=phaseThreeEncounters.find(e=>e.week===week&&!done.has(e.key));
 const next=slot?p3EncounterForSave(slot.key,save):undefined;
 const weekDone=phaseThreeEncounters.filter(e=>e.week===week).every(e=>done.has(e.key));
 const due=weekDone&&!save.reviews.some(r=>r.week===week);
 const day=next?.day ?? [5,12,19,28][week-1];
 return {week,next,done,weekDone,due,day};
}
export function p3Notices(save:P3Save) {
 const {day}=p3Progress(save);
 const items=[{id:'welcome',day:1,title:'آغاز ماه سوم',text:'چهار پرونده ادامه‌دار از همان یادداشت‌های قبلی ادامه پیدا می‌کنند. نیلوفر در فهرست جلسات این فصل نیست.'},
 {id:'NIM',day:4,title:'ارجاع نیما',text:p3CaseMeta.NIM.referral},
 {id:'PAR',day:4,title:'ارجاع پریسا',text:p3CaseMeta.PAR.referral},
 {id:'mahin',day:5,title:'پیگیری عدم حضور مهین',text:'مهین در وقت امروز حاضر نشده است. پذیرش از راه خصوصیِ قبلاً مجاز، پیام کوتاه برای هماهنگی فرستاده؛ هنوز پاسخی ثبت نشده. علت را نمی‌دانیم، پرونده بسته یا درمان‌شده نیست و مسئول پیگیری مرکز است.'},
 {id:'SAM',day:8,title:'پذیرش سامان',text:p3CaseMeta.SAM.referral},
 {id:'NEG',day:15,title:'پذیرش نگار',text:p3CaseMeta.NEG.referral},
 ...save.attempts.filter(a=>['SAM1','SAM2','SAM3'].includes(a.encounter)&&save.readNotices.includes(`supervisor-report-${a.encounter}`)).map(a=>{
  const e=phaseThreeEncounters.find(row=>row.key===a.encounter)!;
  return {id:`supervisor-report-${a.encounter}`,day:e.day,title:`گزارش جلسه ${e.session} سامان برای دکتر شعبانی`,
   text:`یادداشت ثبت‌شده این جلسه در پرونده سامان برای مرور دکتر شعبانی قرار گرفت. این پیام به معنی انجام مشورت یا دریافت پاسخ او نیست. پرسش‌های باز و تصمیم‌های نیازمند اصلاح در سوپرویژن همین هفته مرور می‌شوند. برنامه‌ای که ثبت کردی: ${p3LatestNote(save,a).nextPlan}`};
 })];
 return items.filter(n=>n.day<=day && (!['NIM','PAR'].includes(n.id)||save.attempts.some(a=>a.encounter==='SHI3')));
}
export function p3PriorAgreement(e:P3Encounter, save:P3Save) {
 if(e.predecessor) return agreedBetweenSessions(save.attempts.find(a=>a.encounter===e.predecessor)?.answers??[]);
 return save.source.agreement[e.client]??false;
}
export function p3NoteDraft(e:P3Encounter,answers:P3Answer[],safetyActions?:P3Attempt['safetyActions'],safetyWork?:P3Attempt['safetyWork']):P3Note {
 const lastPlan=[...answers].reverse().find(a=>a.plan&&a.planScope!=='in-session');
 const n=clinicalNoteSummary({client:e.client,focus:e.focus,guided:true,followUp:e.continuity.next,
  plan:{status:lastPlan?.plan??'unknown',text:lastPlan?.text},
  safetyPending:p3PendingSafety(e.key,answers,safetyActions,safetyWork).length>0,
  evidence:answers.map(a=>{const turn=e.turns.find(t=>t.id===a.turnId);const summaryPriority=({'NIM1-05':10,'NIM1-02':8,'NIM1-03':7} as Record<string,number>)[a.turnId];return {...a,id:a.turnId,title:turn?.title??'',kind:turn?.kind,summaryPriority};})});
 const support=p3SafetyClinicalSummary(e.key,safetyActions,safetyWork);
 const nimaBaseline=e.key==='NIM1'&&answers.some(a=>a.choiceId==='NIM1-05-a')?'\nخط پایه: برآورد قبلی خود مراجع حدود ۱۲۰ تا ۱۵۰ دقیقه وارسی در روز بود؛ امروز گفت هنوز تقریباً همان مقدار است و زمان‌گیری دقیق نکرده است. این خودگزارش تقریبی است، نه سنجش استاندارد یا شاهد بهبود.':'';
 const routine=Object.values(safetyWork??{}).some(w=>w.mode==='routine-r228');
 const priorFullSupport=Object.entries(safetyActions??{}).some(([id])=>safetyWork?.[id]&&p3SupportWorkValid(safetyWork[id],true,id));
 const followup=support&&priorFullSupport?(routine?'\nارزیابی امروز و برنامه حمایت برای مرور پس از جلسه با دکتر شعبانی ثبت شود؛ هماهنگی پیگیری هنوز باز است. اجرای کمک در خانه و دریافت پاسخ او فرض نمی‌شود.':'\nطبق هماهنگی ثبت‌شده این جلسه، پیگیری حمایت با مسئول بالینی مرکز در روز کاری بعد ساعت ۱۰ هماهنگ شد؛ اجرای اقدامات در خانه هنوز گزارش نشده است.') : '';
 return {report:n.clientReport+nimaBaseline+(support?`\n\nحمایت همین جلسه: ${support}`:""),understanding:[n.therapistObservation,n.provisionalUnderstanding].filter(Boolean).join('\n'),remaining:n.unknowns,nextPlan:n.nextPlan+followup};
}
export function p3ReviewEvidence(save:P3Save,week:number) {
 return save.attempts.filter(a=>week===4||phaseThreeEncounters.find(e=>e.key===a.encounter)?.week===week)
 .flatMap(attempt=>{
  const encounter=p3EncounterForSave(attempt.encounter,save)!;
  return [
   ...attempt.answers.filter(a=>!a.preferred).map(answer=>({id:`${attempt.encounter}:${answer.turnId}`,attempt,answer,encounter,correctText:undefined as string|undefined})),
   ...p3SupportMistakes(attempt).map(row=>({...row,attempt,encounter})),
  ];
 });
}
// A no-error run still has observable learning evidence. Select a real choice,
// never invent a repaired mistake or turn a score into general clinical mastery.
export function p3StrengthEvidence(save:P3Save,caseId:string,week:number) {
 const attempts=save.attempts.filter(a=>a.encounter.startsWith(caseId)&&(week===4||phaseThreeEncounters.find(e=>e.key===a.encounter)?.week===week));
 for(const attempt of [...attempts].reverse()){
  const encounter=p3EncounterForSave(attempt.encounter,save)!;
  const answer=[...attempt.answers].reverse().find(a=>a.preferred&&['formulation','intervention','assessment'].includes(encounter.turns.find(t=>t.id===a.turnId)?.kind??''));
  if(answer)return {encounter,answer};
 }
 return undefined;
}
export function p3LatestNote(save:P3Save,a:P3Attempt) {return [...save.recordRevisions].reverse().find(r=>r.encounter===a.encounter)?.note??a.note;}
export function p3SupervisionSummary(save:P3Save,a:P3Attempt){
 const e=p3EncounterForSave(a.encounter,save)!;
 const review=a.answers.find(answer=>e.turns.find(t=>t.id===answer.turnId)?.kind==='review');
 const formulation=a.answers.find(answer=>e.turns.find(t=>t.id===answer.turnId)?.kind==='formulation');
 const lastPlan=[...a.answers].reverse().find(answer=>answer.plan&&answer.planScope!=='in-session');
 const prior=save.attempts.filter(other=>{const prev=phaseThreeEncounters.find(row=>row.key===other.encounter);return prev?.caseId===e.caseId&&prev.session<e.session;}).at(-1);
 return {review:review?`در مرور این فاصله شنیدی: «${review.response}»`:'در این گفت‌وگو، نوبت مستقلی برای مرور فاصله قبلی ثبت نشده است؛ نبود داده را نتیجه مثبت حساب نکن.',
  formulation:formulation?`هنگام بررسی فهم مسئله، مراجع گفت: «${formulation.response}». این پاسخ را با فرضیه و داده مخالف خودت مقایسه کن؛ قبول توضیح درمانگر را فرض نکن.`:'داده کافی برای تأیید یک صورت‌بندی مشترک از این بخش استخراج نمی‌کنیم.',
  previousPlan:prior?p3LatestNote(save,prior).nextPlan:save.source.history.filter(h=>h.client===e.client&&!h.id.includes('SUP')).at(-1)?.note.nextPlan??'در این مسیر، برنامه پیشین ثبت‌شده‌ای در دسترس نیست.',
  next:lastPlan?.plan==='agreed'?`قدم ثبت‌شده: ${lastPlan.text}\nپاسخ مراجع: «${lastPlan.response}»\nدر مرور بعد، انجام واقعی، مانع و اثر این قدم بر هدف خودش را جدا بپرس؛ توافق، نتیجه درمان نیست.`:'در این جلسه توافق بین دو دیدار روشن نشده است. پیگیری بعدی با حال فعلی، هدف خود مراجع و مانع توافق شروع شود؛ تکلیف انجام‌شده فرض نشود.'};
}
export function freshP3(source:P3Source,fixture:boolean):P3Save {
 return {version:1,revision:'p3-r226',fixture,source,opening:0,openingDone:false,attempts:[],drafts:{},reviews:[],readNotices:[],monthDone:false,activeView:'calendar',consultation:{},recordRevisions:[],earnedResume:false};
}
export function validateP3(value:unknown):P3Save {
 const fail=():never=>{throw Error('فایل فصل سوم ناقص یا ناسازگار است؛ پیشرفت فعلی جایگزین نشد.');};
 const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const str=(x:unknown)=>typeof x==='string'&&x.length<=250000;
 const date=(x:unknown)=>str(x)&&Number.isFinite(Date.parse(x as string));
 const note=(n:unknown)=>object(n)&&['report','understanding','remaining','nextPlan'].every(k=>str(n[k]));
 const textMap=(m:unknown):m is Record<string,string>=>object(m)&&Object.values(m).every(str);
 if(!object(value))return fail();
 const s=value as unknown as P3Save;
 if(s.version!==1||s.revision!=='p3-r226'||typeof s.fixture!=='boolean'||!object(s.source)||!str(s.source.id)||!s.source.id||!Array.isArray(s.source.history)||!object(s.source.agreement)||!Array.isArray(s.source.inheritedSkills)||!s.source.inheritedSkills.every(str))return fail();
 if(!['name','niloufar','kamran'].every(k=>str(s.source[k as keyof P3Source]))||!['man','woman'].includes(s.source.gender)||!Object.values(s.source.agreement).every(x=>typeof x==='boolean'))return fail();
 if(s.source.priorFinance!==undefined&&(!isP3PriorFinance(s.source.priorFinance)||s.source.priorFinance.reviewSource!==s.fixture))return fail();
 if(s.source.reviewSource!==undefined&&(typeof s.source.reviewSource!=='boolean'||s.source.reviewSource!==s.fixture))return fail();
 if((s.source.id==='review-fictional-r223'||s.source.id.startsWith('inherited-review:'))&&!s.fixture)return fail();
 const historyIds=new Set<string>();
 for(const h of s.source.history){if(!object(h)||!str(h.id)||historyIds.has(h.id)||!str(h.client)||!str(h.label)||!note(h.note)||h.fixture!==s.fixture)return fail();historyIds.add(h.id);}
 for(const key of ['supervisionHistory','growthHistory'] as const){const rows=s.source[key];if(rows!==undefined){if(!Array.isArray(rows))return fail();const ids=new Set<string>();for(const row of rows){if(!object(row)||!str(row.id)||ids.has(row.id)||!Number.isInteger(row.chapter)||row.chapter<1||row.chapter>2||!str(row.label)||!str(row.text)||(row.week!==undefined&&(!Number.isInteger(row.week)||row.week<1||row.week>4))||(row.at!==undefined&&!date(row.at)))return fail();if(key==='supervisionHistory'&&(!str((row as unknown as Record<string,unknown>).client)||!['case-supervision','case-learning'].includes((row as unknown as Record<string,unknown>).kind as string)))return fail();ids.add(row.id);}}}
 if(!Number.isInteger(s.opening)||s.opening<0||s.opening>3||!Array.isArray(s.attempts)||s.attempts.length>phaseThreeEncounters.length||!Array.isArray(s.reviews)||s.reviews.length>4||!Array.isArray(s.readNotices)||!s.readNotices.every(str)||new Set(s.readNotices).size!==s.readNotices.length||!object(s.drafts)||!object(s.consultation)||!Array.isArray(s.recordRevisions)||typeof s.monthDone!=='boolean'||typeof s.openingDone!=='boolean'||typeof s.earnedResume!=='boolean'||!['calendar','files','inbox','supervision','learning','team','finance','profile'].includes(s.activeView))return fail();

 // The transcript is an authored fact, not editable scoring metadata. Rebuild each
 // spoken turn from its actual prefix so an imported refusal cannot become consent.
 const answers=(list:P3Answer[],e:P3Encounter,prior:boolean)=>Array.isArray(list)&&list.length<=e.turns.length&&list.every((a,i)=>{
  if(!object(a))return false;
  const turn=resolveP3Turn(e.turns[i],prior,list.slice(0,i));
  const choice=turn.choices.find(c=>c.id===a.choiceId);
  if(!choice)return false;
  const expected=p3Answer(turn,choice);
  return (['turnId','choiceId','cue','text','response','preferred','reason','plan','planScope','intervention','safety'] as const).every(k=>a[k]===expected[k]);
 });
 const weeks=new Set<number>();
 for(const [i,r] of s.reviews.entries()){
  if(!object(r)||r.week!==i+1||!date(r.completedAt))return fail();
  weeks.add(r.week);
 }
 const seen=new Set<string>();
 const priorFor=(e:P3Encounter)=>e.predecessor?agreedBetweenSessions(s.attempts.find(a=>seen.has(a.encounter)&&a.encounter===e.predecessor)?.answers??[]):s.source.agreement[e.client]??false;
 const safetyFields=(a:P3Attempt|P3Save['drafts'][string])=>
  (a.safetyActions===undefined||(object(a.safetyActions)&&Object.values(a.safetyActions).every(v=>['assessed-supported','consulted-supported'].includes(v))))&&
  (a.safetyWork===undefined||(object(a.safetyWork)&&Object.values(a.safetyWork).every(v=>object(v)&&Number.isInteger(v.step)&&v.step>=0&&Array.isArray(v.choices)&&v.choices.every(str)&&(v.route===undefined||['supervisor','alternate'].includes(v.route))&&(v.received===undefined||typeof v.received==='boolean')&&(v.coordinated===undefined||typeof v.coordinated==='boolean'))));
 const recordContext=(a:P3Attempt|P3Save['drafts'][string])=>{const c=a.recordContext;return c===undefined||(object(c)&&['observation','workingHypothesis','counterEvidence','actionOwner','actionDue'].every(k=>str(c[k as keyof typeof c]))&&['provisional','insufficient'].includes(c.knowledgeStatus)&&Array.isArray(c.supportingTurnIds)&&new Set(c.supportingTurnIds).size===c.supportingTurnIds.length&&c.supportingTurnIds.every(id=>a.answers.some(answer=>answer.turnId===id)));};
 const arrived=(e:P3Encounter)=>!['NIM','PAR','SAM','NEG'].includes(e.caseId)||s.readNotices.includes(e.caseId);
 for(const [i,a] of s.attempts.entries()){
  if(!object(a)||!p3ClinicalRevisionValid(a.clinicalRevision))return fail();
  const e=p3EncounterForSave(phaseThreeEncounters[i].key,s)!;
  if(!object(a)||a.encounter!==e.key||(e.week>1&&!weeks.has(e.week-1))||a.priorAgreement!==priorFor(e)||!answers(a.answers,e,a.priorAgreement)||a.answers.length!==e.turns.length||!p3SafetyActionsValid(e.key,a.answers,a.safetyActions,true,a.answers.length,a.safetyWork)||!note(a.note)||Object.values(a.note).some(v=>v.trim().length<4)||!str(a.goal)||a.goal.trim().length<8||!str(a.personalNote)||a.personalNote.trim().length<12||!date(a.completedAt)||!arrived(e))return fail();
  seen.add(a.encounter);
  if(!safetyFields(a)||!recordContext(a))return fail();
 }
 const weekDone=(week:number)=>phaseThreeEncounters.filter(e=>e.week===week).every(e=>seen.has(e.key));
 for(const week of weeks)if(!weekDone(week))return fail();
 const progress=p3Progress(s);
 const delivered=new Set(p3Notices(s).map(n=>n.id));
 if(s.readNotices.some(id=>!delivered.has(id)))return fail();
 if(Object.keys(s.drafts).length>1)return fail();
 for(const [key,d] of Object.entries(s.drafts)){
  if(!object(d)||!p3ClinicalRevisionValid(d.clinicalRevision))return fail();
  const e=progress.next;
  if(!e||key!==e.key||!object(d)||d.encounter!==key||d.priorAgreement!==priorFor(e)||!answers(d.answers,e,d.priorAgreement)||!note(d.note)||!str(d.goal)||!str(d.personalNote)||typeof d.reviewed!=='boolean'||!Number.isInteger(d.node)||d.node<0||d.node>e.turns.length||d.node>d.answers.length||d.answers.length>d.node+1||!['chart','session','note'].includes(d.view)||!arrived(e))return fail();
  if(d.view==='chart'&&(d.node!==0||d.answers.length!==0))return fail();
  if(d.view!=='chart'&&(!d.reviewed||d.goal.trim().length<8))return fail();
  if(d.view==='note'&&(d.node!==e.turns.length||d.answers.length!==e.turns.length))return fail();
  if(!p3SafetyActionsValid(e.key,d.answers,d.safetyActions,d.view==='note',d.node,d.safetyWork))return fail();
  if(!safetyFields(d)||!recordContext(d))return fail();
 }
 const review=(r:unknown,week:number,completed:boolean)=>{
  if(!object(r)||r.week!==week||!Array.isArray(r.reviewedIds)||!r.reviewedIds.every(str)||new Set(r.reviewedIds).size!==r.reviewedIds.length||!textMap(r.caseNotes)||!str(r.therapistNote)||(r.casePlans!==undefined&&!textMap(r.casePlans)))return false;
  const evidence=new Set(p3ReviewEvidence(s,week).map(row=>row.id));
  const ids=new Set(s.attempts.filter(a=>week===4||phaseThreeEncounters.find(e=>e.key===a.encounter)?.week===week).map(a=>a.encounter.slice(0,3)));
  if(r.reviewedIds.some(id=>!evidence.has(id))||Object.keys(r.caseNotes).some(id=>!ids.has(id))||(r.casePlans&&Object.keys(r.casePlans).some(id=>!ids.has(id))))return false;
  if(r.learningActions!==undefined){if(!object(r.learningActions))return false;for(const [id,action] of Object.entries(r.learningActions)){if(!evidence.has(id)||!object(action)||!str(action.action)||!str(action.targetEncounter)||!['planned','needs-practice','not-observed','evidence-linked'].includes(action.status as string))return false;
    const original=p3ReviewEvidence(s,week).find(row=>row.id===id)!;
    const target=phaseThreeEncounters.find(e=>e.key===action.targetEncounter);
    if(action.targetEncounter&&(!target||target.caseId!==original.encounter.caseId||target.session<=original.encounter.session))return false;
    if(action.evidenceId!==undefined&&!str(action.evidenceId))return false;
    if(action.status==='evidence-linked'&&!p3LearningEvidence(s,id,week).some(row=>row.id===action.evidenceId))return false;
  }}
  const actions=r.learningActions as Record<string,{action:string}>|undefined;
  return !completed||([...evidence].every(id=>(r.reviewedIds as string[]).includes(id)&&(actions?.[id]?.action??'').trim().length>=8)&&[...ids].every(id=>((r.caseNotes as Record<string,string>)[id]??'').trim().length>=10)&&(r.therapistNote as string).trim().length>=10);
 };
 for(const r of s.reviews)if(!review(r,r.week,true))return fail();
 if(s.reviewDrafts!==undefined){
  if(!object(s.reviewDrafts))return fail();
  for(const [key,r] of Object.entries(s.reviewDrafts)){const week=Number(key);if(![1,2,3,4].includes(week)||String(week)!==key||!weekDone(week)||(!weeks.has(week)&&!(progress.week===week&&progress.due))||!review(r,week,false))return fail();}
 }
 if(s.monthDone!==weeks.has(4)||(s.earnedResume&&!s.monthDone))return fail();
 for(const [id,v] of Object.entries(s.consultation))if(!Object.hasOwn(p3CaseMeta,id)||!object(v)||!str(v.question)||!str(v.reply))return fail();
 for(const r of s.recordRevisions)if(!object(r)||!seen.has(r.encounter)||!note(r.note)||!date(r.at)||(r.reason!==undefined&&!str(r.reason)))return fail();
 return s;
}
// A later selected response is evidence for review, never proof of clinical mastery.
export function p3LearningEvidence(save:P3Save,id:string,throughWeek=4){
 const original=save.attempts.flatMap(a=>a.answers.map(answer=>({id:`${a.encounter}:${answer.turnId}`,a,answer}))).find(row=>row.id===id);
 if(!original)return [];
 const encounter=p3EncounterForSave(original.a.encounter,save)!;
 const kind=encounter.turns.find(t=>t.id===original.answer.turnId)?.kind;
 return save.attempts.flatMap(a=>{const e=p3EncounterForSave(a.encounter,save)!;if(e.caseId!==encounter.caseId||e.session<=encounter.session||e.week>throughWeek)return [];
  return a.answers.filter(answer=>answer.preferred&&e.turns.find(t=>t.id===answer.turnId)?.kind===kind).map(answer=>({id:`evidence:${a.encounter}:${answer.turnId}`,encounter:e,answer}));});
}
export function p3ChoiceOrder(turn:P3Turn) {
 let hash=2166136261;for(const c of turn.id)hash=Math.imul(hash^c.charCodeAt(0),16777619);
 const offset=(hash>>>0)%turn.choices.length;
 return turn.choices.map((_,i)=>(i+offset)%turn.choices.length);
}
