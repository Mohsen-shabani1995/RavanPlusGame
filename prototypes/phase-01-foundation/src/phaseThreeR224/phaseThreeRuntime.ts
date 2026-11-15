import {isP3PriorFinance} from './phaseThreeFinance';
import { phaseThreeEncounters, p3CaseMeta } from './phaseThreeData';
import type { P3Answer, P3Attempt, P3Choice, P3Encounter, P3Note, P3Save, P3Source, P3Turn } from './phaseThreeTypes';

export const blankP3Note = ():P3Note => ({report:'',understanding:'',remaining:'',nextPlan:''});
export const agreed = (answers:P3Answer[]) => [...answers].reverse().find(a=>a.plan)?.plan === 'agreed';
export function resolveP3Turn(turn:P3Turn, priorAgreement:boolean, answers:P3Answer[]) {
 const current = agreed(answers);
 const cue = !current && turn.withoutCurrentPlan ? turn.withoutCurrentPlan : !priorAgreement && turn.withoutPriorPlan ? turn.withoutPriorPlan : turn.cue;
 return {...turn,cue,choices:turn.choices.map(c=>({...c,
 text:!current&&c.textWithoutCurrentPlan?c.textWithoutCurrentPlan:!priorAgreement&&c.textWithoutPriorPlan?c.textWithoutPriorPlan:c.text,
 reason:!current&&c.reasonWithoutCurrentPlan?c.reasonWithoutCurrentPlan:!priorAgreement&&c.reasonWithoutPriorPlan?c.reasonWithoutPriorPlan:c.reason,
 response:!current&&c.responseWithoutCurrentPlan?c.responseWithoutCurrentPlan:!priorAgreement&&c.responseWithoutPriorPlan?c.responseWithoutPriorPlan:c.response}))};
}
export function p3Answer(turn:P3Turn, choice:P3Choice):P3Answer {
 return {turnId:turn.id,choiceId:choice.id,cue:turn.cue,text:choice.text,response:choice.response,preferred:choice.preferred,reason:choice.reason,plan:choice.plan,safety:choice.safety};
}
export function p3Progress(save:P3Save) {
 const done = new Set(save.attempts.map(a=>a.encounter));
 let week=1;
 while(week<4 && phaseThreeEncounters.filter(e=>e.week===week).every(e=>done.has(e.key)) && save.reviews.some(r=>r.week===week)) week++;
 const next=phaseThreeEncounters.find(e=>e.week===week&&!done.has(e.key));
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
 {id:'NEG',day:15,title:'پذیرش نگار',text:p3CaseMeta.NEG.referral}];
 return items.filter(n=>n.day<=day && (!['NIM','PAR'].includes(n.id)||save.attempts.some(a=>a.encounter==='SHI3')));
}
export function p3PriorAgreement(e:P3Encounter, save:P3Save) {
 if(e.predecessor) return agreed(save.attempts.find(a=>a.encounter===e.predecessor)?.answers??[]);
 return save.source.agreement[e.client]??false;
}
export function p3NoteDraft(e:P3Encounter,answers:P3Answer[]):P3Note {
 return {report:answers.map(a=>`${a.cue}\nپاسخ پس از گفت‌وگو: ${a.response}`).join('\n\n'),
 understanding:`موضوع بررسی: ${e.focus}. این یادداشت پیش‌نویسِ رخدادهای ثبت‌شده است؛ برداشت شخصی و داده مخالف را اضافه کن.`,
 remaining:answers.filter(a=>!a.preferred).map(a=>`نیازمند مرور در سوپرویژن: ${a.text}`).join('\n')||'نیازهای باقی و مواردی که هنوز نپرسیده‌ای را خودت مشخص کن؛ نبود انتخاب نامناسب به معنی نبود مجهول نیست.',
 nextPlan:`${answers.filter(a=>a.plan).map(a=>`${a.text}\n${a.response}`).join('\n')||'برنامه مشترک مشخصی ثبت نشده؛ قبل از نسبت‌دادن تکلیف باید توافق روشن شود.'}\n${e.continuity.next}`};
}
export function p3ReviewEvidence(save:P3Save,week:number) {
 return save.attempts.filter(a=>phaseThreeEncounters.find(e=>e.key===a.encounter)?.week===week)
 .flatMap(attempt=>attempt.answers.filter(a=>!a.preferred).map(answer=>({id:`${attempt.encounter}:${answer.turnId}`,attempt,answer,encounter:phaseThreeEncounters.find(e=>e.key===attempt.encounter)!})));
}
export function p3LatestNote(save:P3Save,a:P3Attempt) {return [...save.recordRevisions].reverse().find(r=>r.encounter===a.encounter)?.note??a.note;}
export function freshP3(source:P3Source,fixture:boolean):P3Save {
 return {version:1,revision:'p3-r224',fixture,source,opening:0,openingDone:false,attempts:[],drafts:{},reviews:[],readNotices:[],monthDone:false,activeView:'calendar',consultation:{},recordRevisions:[],earnedResume:false};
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
 if(s.version!==1||s.revision!=='p3-r224'||typeof s.fixture!=='boolean'||!object(s.source)||!str(s.source.id)||!s.source.id||!Array.isArray(s.source.history)||!object(s.source.agreement)||!Array.isArray(s.source.inheritedSkills)||!s.source.inheritedSkills.every(str))return fail();
 if(!['name','niloufar','kamran'].every(k=>str(s.source[k as keyof P3Source]))||!['man','woman'].includes(s.source.gender)||!Object.values(s.source.agreement).every(x=>typeof x==='boolean'))return fail();
 if(s.source.priorFinance!==undefined&&(!isP3PriorFinance(s.source.priorFinance)||s.source.priorFinance.reviewSource!==s.fixture))return fail();
 if(s.source.reviewSource!==undefined&&(typeof s.source.reviewSource!=='boolean'||s.source.reviewSource!==s.fixture))return fail();
 if((s.source.id==='review-fictional-r223'||s.source.id.startsWith('inherited-review:'))&&!s.fixture)return fail();
 const historyIds=new Set<string>();
 for(const h of s.source.history){if(!object(h)||!str(h.id)||historyIds.has(h.id)||!str(h.client)||!str(h.label)||!note(h.note)||h.fixture!==s.fixture)return fail();historyIds.add(h.id);}
 if(!Number.isInteger(s.opening)||s.opening<0||s.opening>3||!Array.isArray(s.attempts)||s.attempts.length>phaseThreeEncounters.length||!Array.isArray(s.reviews)||s.reviews.length>4||!Array.isArray(s.readNotices)||!s.readNotices.every(str)||new Set(s.readNotices).size!==s.readNotices.length||!object(s.drafts)||!object(s.consultation)||!Array.isArray(s.recordRevisions)||typeof s.monthDone!=='boolean'||typeof s.openingDone!=='boolean'||typeof s.earnedResume!=='boolean'||!['calendar','files','inbox','supervision','learning','team','finance','profile'].includes(s.activeView))return fail();

 // The transcript is an authored fact, not editable scoring metadata. Rebuild each
 // spoken turn from its actual prefix so an imported refusal cannot become consent.
 const answers=(list:P3Answer[],e:P3Encounter,prior:boolean)=>Array.isArray(list)&&list.length<=e.turns.length&&list.every((a,i)=>{
  if(!object(a))return false;
  const turn=resolveP3Turn(e.turns[i],prior,list.slice(0,i));
  const choice=turn.choices.find(c=>c.id===a.choiceId);
  if(!choice)return false;
  const expected=p3Answer(turn,choice);
  return (['turnId','choiceId','cue','text','response','preferred','reason','plan','safety'] as const).every(k=>a[k]===expected[k]);
 });
 const weeks=new Set<number>();
 for(const [i,r] of s.reviews.entries()){
  if(!object(r)||r.week!==i+1||!date(r.completedAt))return fail();
  weeks.add(r.week);
 }
 const seen=new Set<string>();
 const priorFor=(e:P3Encounter)=>e.predecessor?agreed(s.attempts.find(a=>seen.has(a.encounter)&&a.encounter===e.predecessor)?.answers??[]):s.source.agreement[e.client]??false;
 const arrived=(e:P3Encounter)=>!['NIM','PAR','SAM','NEG'].includes(e.caseId)||s.readNotices.includes(e.caseId);
 for(const [i,a] of s.attempts.entries()){
  const e=phaseThreeEncounters[i];
  if(!object(a)||a.encounter!==e.key||(e.week>1&&!weeks.has(e.week-1))||a.priorAgreement!==priorFor(e)||!answers(a.answers,e,a.priorAgreement)||a.answers.length!==e.turns.length||a.answers.some(x=>x.safety)||!note(a.note)||Object.values(a.note).some(v=>v.trim().length<4)||!str(a.goal)||a.goal.trim().length<8||!str(a.personalNote)||a.personalNote.trim().length<12||!date(a.completedAt)||!arrived(e))return fail();
  seen.add(a.encounter);
 }
 const weekDone=(week:number)=>phaseThreeEncounters.filter(e=>e.week===week).every(e=>seen.has(e.key));
 for(const week of weeks)if(!weekDone(week))return fail();
 const progress=p3Progress(s);
 const delivered=new Set(p3Notices(s).map(n=>n.id));
 if(s.readNotices.some(id=>!delivered.has(id)))return fail();
 if(Object.keys(s.drafts).length>1)return fail();
 for(const [key,d] of Object.entries(s.drafts)){
  const e=progress.next;
  if(!e||key!==e.key||!object(d)||d.encounter!==key||d.priorAgreement!==priorFor(e)||!answers(d.answers,e,d.priorAgreement)||!note(d.note)||!str(d.goal)||!str(d.personalNote)||typeof d.reviewed!=='boolean'||!Number.isInteger(d.node)||d.node<0||d.node>e.turns.length||d.node>d.answers.length||d.answers.length>d.node+1||!['chart','session','note'].includes(d.view)||!arrived(e))return fail();
  if(d.view==='chart'&&(d.node!==0||d.answers.length!==0))return fail();
  if(d.view!=='chart'&&(!d.reviewed||d.goal.trim().length<8))return fail();
  if(d.view==='note'&&(d.node!==e.turns.length||d.answers.length!==e.turns.length))return fail();
  if(d.answers.some((a,i)=>a.safety&&(i<d.node||d.view==='note')))return fail();
 }
 const review=(r:unknown,week:number,completed:boolean)=>{
  if(!object(r)||r.week!==week||!Array.isArray(r.reviewedIds)||!r.reviewedIds.every(str)||new Set(r.reviewedIds).size!==r.reviewedIds.length||!textMap(r.caseNotes)||!str(r.therapistNote)||(r.casePlans!==undefined&&!textMap(r.casePlans)))return false;
  const evidence=new Set(p3ReviewEvidence(s,week).map(row=>row.id));
  const ids=new Set(s.attempts.filter(a=>week===4||phaseThreeEncounters.find(e=>e.key===a.encounter)?.week===week).map(a=>a.encounter.slice(0,3)));
  if(r.reviewedIds.some(id=>!evidence.has(id))||Object.keys(r.caseNotes).some(id=>!ids.has(id))||(r.casePlans&&Object.keys(r.casePlans).some(id=>!ids.has(id))))return false;
  return !completed||([...evidence].every(id=>(r.reviewedIds as string[]).includes(id))&&[...ids].every(id=>((r.caseNotes as Record<string,string>)[id]??'').trim().length>=10)&&(r.therapistNote as string).trim().length>=10);
 };
 for(const r of s.reviews)if(!review(r,r.week,true))return fail();
 if(s.reviewDrafts!==undefined){
  if(!object(s.reviewDrafts))return fail();
  for(const [key,r] of Object.entries(s.reviewDrafts)){const week=Number(key);if(![1,2,3,4].includes(week)||String(week)!==key||!weekDone(week)||(!weeks.has(week)&&!(progress.week===week&&progress.due))||!review(r,week,false))return fail();}
 }
 if(s.monthDone!==weeks.has(4)||(s.earnedResume&&!s.monthDone))return fail();
 for(const [id,v] of Object.entries(s.consultation))if(!Object.hasOwn(p3CaseMeta,id)||!object(v)||!str(v.question)||!str(v.reply))return fail();
 for(const r of s.recordRevisions)if(!object(r)||!seen.has(r.encounter)||!note(r.note)||!date(r.at))return fail();
 return s;
}
export function p3ChoiceOrder(turn:P3Turn) {
 let hash=2166136261;for(const c of turn.id)hash=Math.imul(hash^c.charCodeAt(0),16777619);
 const offset=(hash>>>0)%turn.choices.length;
 return turn.choices.map((_,i)=>(i+offset)%turn.choices.length);
}
