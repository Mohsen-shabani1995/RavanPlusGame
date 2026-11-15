import { phaseThreeEncounters, p3CaseMeta } from './phaseThreeData';
import type { P3Answer, P3Attempt, P3Choice, P3Encounter, P3Note, P3Save, P3Source, P3Turn } from './phaseThreeTypes';

export const blankP3Note = ():P3Note => ({report:'',understanding:'',remaining:'',nextPlan:''});
export const agreed = (answers:P3Answer[]) => [...answers].reverse().find(a=>a.plan)?.plan === 'agreed';
export function resolveP3Turn(turn:P3Turn, priorAgreement:boolean, answers:P3Answer[]) {
 const current = agreed(answers);
 const cue = !current && turn.withoutCurrentPlan ? turn.withoutCurrentPlan : !priorAgreement && turn.withoutPriorPlan ? turn.withoutPriorPlan : turn.cue;
 return {...turn,cue,choices:turn.choices.map(c=>({...c,
 text:!current&&c.textWithoutCurrentPlan?c.textWithoutCurrentPlan:!priorAgreement&&c.textWithoutPriorPlan?c.textWithoutPriorPlan:c.text,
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
 {id:'NIM',day:4,title:'ارجاع نیما بهرامی',text:p3CaseMeta.NIM.referral},
 {id:'PAR',day:4,title:'ارجاع پریسا کاویانی',text:p3CaseMeta.PAR.referral},
 {id:'mahin',day:5,title:'پیگیری عدم حضور مهین',text:'مهین در وقت امروز حاضر نشده است. پذیرش از راه خصوصیِ قبلاً مجاز، پیام کوتاه برای هماهنگی فرستاده؛ هنوز پاسخی ثبت نشده. علت را نمی‌دانیم، پرونده بسته یا درمان‌شده نیست و مسئول پیگیری مرکز است.'},
 {id:'SAM',day:8,title:'پذیرش سامان فرهمند',text:p3CaseMeta.SAM.referral},
 {id:'NEG',day:15,title:'پذیرش نگار امینی',text:p3CaseMeta.NEG.referral}];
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
 return {version:1,revision:'p3-r223',fixture,source,opening:0,openingDone:false,attempts:[],drafts:{},reviews:[],readNotices:[],monthDone:false,activeView:'calendar',consultation:{},recordRevisions:[],earnedResume:false};
}
export function validateP3(value:unknown):P3Save {
 const fail=():never=>{throw Error('فایل فصل سوم ناقص یا ناسازگار است؛ پیشرفت فعلی جایگزین نشد.');};
 if(!value||typeof value!=='object') return fail();
 const s=value as P3Save;
 if(s.version!==1||s.revision!=='p3-r223'||typeof s.fixture!=='boolean'||!s.source||typeof s.source.id!=='string'||!Array.isArray(s.source.history)||!s.source.agreement||!Array.isArray(s.source.inheritedSkills)) return fail();
 const str=(x:unknown)=>typeof x==='string'&&x.length<=250000;
 const note=(n:P3Note)=>n&&['report','understanding','remaining','nextPlan'].every(k=>str(n[k as keyof P3Note]));
 const answer=(a:P3Answer,e:P3Encounter)=>a&&e.turns.some(t=>t.id===a.turnId&&t.choices.some(c=>c.id===a.choiceId))&&['cue','text','response','reason'].every(k=>str(a[k as keyof P3Answer]))&&typeof a.preferred==='boolean'&&(!a.plan||['agreed','not-agreed'].includes(a.plan));
 if(!Number.isInteger(s.opening)||s.opening<0||s.opening>3||!Array.isArray(s.attempts)||s.attempts.length>26||!Array.isArray(s.reviews)||s.reviews.length>4||!Array.isArray(s.readNotices)||!s.readNotices.every(str)||!s.drafts||!s.consultation||!Array.isArray(s.recordRevisions)||typeof s.monthDone!=='boolean'||typeof s.openingDone!=='boolean'||typeof s.earnedResume!=='boolean')return fail();
 const seen=new Set<string>();
 for(const a of s.attempts){const e=phaseThreeEncounters.find(e=>e.key===a.encounter);if(!e||seen.has(a.encounter)||!Array.isArray(a.answers)||a.answers.length!==e.turns.length||!a.answers.every((x,i)=>answer(x,e)&&x.turnId===e.turns[i].id)||!note(a.note)||!str(a.goal)||!str(a.personalNote)||!str(a.completedAt)||typeof a.priorAgreement!=='boolean')return fail();seen.add(a.encounter);}
 for(const [key,d] of Object.entries(s.drafts)){const e=phaseThreeEncounters.find(e=>e.key===key);if(!e||d.encounter!==key||!Array.isArray(d.answers)||d.answers.length>e.turns.length||!d.answers.every((a,i)=>answer(a,e)&&a.turnId===e.turns[i].id)||!note(d.note)||!str(d.goal)||!str(d.personalNote)||typeof d.priorAgreement!=='boolean'||typeof d.reviewed!=='boolean'||!Number.isInteger(d.node)||d.node<0||d.node>e.turns.length||!['chart','session','note'].includes(d.view))return fail();}
 const weeks=new Set<number>();for(const r of s.reviews){if(![1,2,3,4].includes(r.week)||weeks.has(r.week)||!Array.isArray(r.reviewedIds)||!r.reviewedIds.every(str)||!r.caseNotes||!Object.values(r.caseNotes).every(str)||!str(r.therapistNote)||!str(r.completedAt))return fail();weeks.add(r.week);}
 for(const h of s.source.history)if(!h||!str(h.id)||!str(h.client)||!str(h.label)||!note(h.note)||typeof h.fixture!=='boolean')return fail();
 for(const v of Object.values(s.consultation))if(!v||!str(v.question)||!str(v.reply))return fail();
 for(const r of s.recordRevisions)if(!seen.has(r.encounter)||!note(r.note)||!str(r.at))return fail();
 if(!['name','gender','niloufar','kamran'].every(k=>str(s.source[k as keyof P3Source]))||!Object.values(s.source.agreement).every(x=>typeof x==='boolean'))return fail();
 return s;
}
export function p3ChoiceOrder(turn:P3Turn) {
 let hash=2166136261;for(const c of turn.id)hash=Math.imul(hash^c.charCodeAt(0),16777619);
 const offset=(hash>>>0)%turn.choices.length;
 return turn.choices.map((_,i)=>(i+offset)%turn.choices.length);
}
