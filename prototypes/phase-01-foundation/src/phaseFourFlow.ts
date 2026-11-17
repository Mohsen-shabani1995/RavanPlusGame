import {p4Encounters, p4Cases} from './phaseFourContent';
import {p4IsEligible} from './phaseFourDialogue';
import {p4HasPublishedPain} from './phaseFourProfessional';
import type {P4Encounter,P4Save,P4Draft,P4Note,P4Answer} from './phaseFourTypes';

export const p4ReviewDays=[5,12,19,27,33,40,47,56];
export const p4Week=(day:number)=>Math.min(8,Math.max(1,p4ReviewDays.findIndex(d=>day<=d)+1||8));
export const p4Day=(day:number)=>`${['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'][(Math.max(1,day)-1)%7]} · روز ${day.toLocaleString('fa-IR')}`;
export type P4Next = {kind:'session';day:number;time:string;encounter:P4Encounter}|{kind:'supervision';day:number;time:string;week:number}|{kind:'privacy';day:number;time:string};
export function p4Progress(save:P4Save){
 const done=new Set(save.attempts.map(a=>a.encounterId));
 const queue:P4Next[]=p4Encounters.filter(e=>!done.has(e.id)&&p4IsEligible(e,save)).map(e=>({kind:'session',day:e.day,time:e.time,encounter:e}));
 p4ReviewDays.forEach((day,i)=>{if(!save.reviews.some(r=>r.week===i+1&&r.completedAt))queue.push({kind:'supervision',day,time:'16:30',week:i+1});});
 if(!save.privacy?.completedAt)queue.push({kind:'privacy',day:31,time:'15:30'});
 queue.sort((a,b)=>a.day-b.day||a.time.localeCompare(b.time));
 const next=queue[0],day=next?.day??56;
 return {next,day,week:p4Week(day),done:!next,sessionCount:save.attempts.length};
}
export function p4Notices(save:P4Save){
 const {day}=p4Progress(save);
 const continuing=Object.values(p4Cases).filter(c=>c.arrivalDay===0&&['active_targeted','active_shared_care','spaced_review','unknown_legacy'].includes(save.source.caseStates[c.id]?.status)).map(c=>c.name).join('، ');
 const notices=[{id:'P4-WELCOME',day:0,title:'نوبت‌های ادامه درمان در این دوره',sender:'سارا · پذیرش',text:`${continuing?`برای ${continuing} نوبت‌های ادامه درمان در برنامه این دوره قرار گرفته است. این‌ها مراجعان قبلی تو هستند؛ پیش از هر دیدار آخرین یادداشت و برنامه همان فرد را مرور کن.`:'پرونده‌های قبلی و وضعیت نوبت‌هایشان را در تقویم و پرونده‌ها مرور کن.'} نیلوفر نوبت ادامه در برنامه تو ندارد و جمع‌بندی پایان دوره‌اش در پرونده محفوظ است. ادامه کار کامران با دکتر شعبانی است. مهین و دیگر پرونده‌های قدیمیِ بدون نوبت فعلاً در تقویم تو نیستند؛ نبودن نوبت به‌تنهایی نتیجه درمان را مشخص نمی‌کند. اگر کسی برای بازگشت تماس بگیرد یا مراجع تازه‌ای معرفی شود، همان زمان پیام جداگانه می‌فرستم.`},
 ...(p4MedicalRequest(save)&&day>=16?[{id:'P4-FAR-MEDICAL',day:16,title:'خلاصه پیگیری پزشکی فرهاد رسیده است',sender:'سارا · پذیرش',caseId:'FAR',text:'پاسخ درخواست با رضایت فرهاد به مرکز رسیده است. پیش از استفاده در برنامه درمان، متن و حدود آن را مرور کن.'}]:[]),
 {id:'P4-MAH-RETURN',day:4,title:'درخواست بازگشت مهین',sender:'سارا · پذیرش',caseId:'MAH',text:'مهین برای برگشت به جلسات با مرکز تماس گرفته است. پیش از دیدار، چهار جلسه قبلی و آخرین وضعیت پیگیری را مرور کن. علت وقفه را از خودش می‌شنویم.'},
 {id:'P4-PROFILE',day:18,title:'معرفی مسئولانه فعالیت حرفه‌ای',sender:'دکتر شعبانی',text:'متن کوتاهی آماده کن که حوزه کارت، کار زیر سوپرویژن و راه درخواست از مرکز را دقیق بگوید. در بخش «معرفی حرفه‌ای» می‌توانی پیش‌نویس را بنویسی و در مرور هفتگی بررسی کنی.'},
 {id:'P4-HAM-ARRIVAL',day:24,title:'درخواست نخستین نوبت حمید',sender:'سارا · پذیرش',caseId:'HAM',text:p4HasPublishedPain(save,24)?'حمید پس از دیدن معرفی عمومی کارت، درباره درد و اثرش بر کار درخواست داده است. اطلاعات پذیرش و وضعیت پیگیری پزشکی او را پیش از جلسه بخوان.':'حمید از مسیر پذیرش مرکز، برای درد و اثرش بر کار درخواست داده است. اطلاعات اولیه و وضعیت پیگیری پزشکی در پرونده اوست. این درخواست به انتشار معرفی از طرف تو نسبت داده نمی‌شود.'},
 {id:'P4-MAR-ARRIVAL',day:32,title:'معرفی مریم از مسیر داخلی مرکز',sender:'سارا · پذیرش',caseId:'MAR',text:'مریم برای ارزیابی بازکاری و سخت‌گیری در کار ترجمه معرفی شده است. اطلاعات پذیرش را پیش از دیدار بخوان؛ هنوز از این شکایت، تشخیص قطعی نتیجه نمی‌گیریم.'},
 ...p4ReviewDays.map((d,i)=>({id:`P4-SUP-NOTICE-${i+1}`,day:Math.max(1,d-1),title:`سوپرویژن هفته ${(i+1).toLocaleString('fa-IR')}`,sender:'سارا · پذیرش',text:`${p4Day(d)}، ساعت ۱۶:۳۰ با دکتر شعبانی مرور داریم. تصمیم‌ها و یادداشت‌های همین بازه را با خودت می‌بری.`}))];
 return notices.filter(n=>n.day<=day).sort((a,b)=>b.day-a.day);
}
export function p4MedicalRequest(save:P4Save){return save.attempts.find(a=>p4Encounters.find(e=>e.id===a.encounterId)?.caseId==='FAR'&&p4Encounters.find(e=>e.id===a.encounterId)!.day<16&&a.answers.some(x=>x.effects?.medicalRequestConsent===true&&x.effects?.medicalRequestLogged===true));}
export function p4VisibleCases(save:P4Save){const day=p4Progress(save).day;return Object.values(p4Cases).filter(c=>c.arrivalDay<=day);}
export const p4BlankNote=():P4Note=>({report:'',understanding:'',remaining:'',nextPlan:''});
export const p4NoteLabels:Record<keyof P4Note,string>={report:'گزارش و مشاهده این جلسه',understanding:'برداشت موقت و دلیل آن',remaining:'موضوع‌های باز و اطلاعات لازم',nextPlan:'برنامه و توافق جلسه بعد'};
export function p4NoteSuggestion(e:P4Encounter,d:P4Draft):P4Note{
 const unique=(rows:string[])=>[...new Set(rows.filter(Boolean))];
 const reports=unique(d.answers.filter(a=>['review','assessment','continuity','opening','clinical_work'].includes(a.phase)).map(a=>a.patientText)).slice(0,3);
 const agreements=d.answers.filter(a=>/agreement|closing/.test(a.phase)).slice(-2).map(a=>a.patientText);
 return {report:`در این دیدار ${e.client} گفت: ${reports.map(t=>`«${t}»`).join('؛ ')}.`,understanding:`موضوع بررسی امروز: ${e.focus}. برداشت من باید به گزارش همین جلسه تکیه کند و همچنان قابل بازبینی است.\n${d.personalNote}`,remaining:'اطلاعاتی که در این دیدار روشن نشد و مانع یا نیاز باقی را با زبان خودم مشخص می‌کنم.',nextPlan:agreements.length?`در جمع‌بندی از مراجع شنیدم: ${agreements.map(t=>`«${t}»`).join('؛ ')}.\nفقط توافق واقعی را در برنامه بعد نگه می‌دارم.`:'توافق روشنی در گفت‌وگوی ثبت‌شده پیدا نشد؛ قدم بعد و مانع توافق را باید روشن کنم.'};
}
export function p4ChoiceOrder<T extends {id:string}>(rows:T[],seed:string){const hash=(s:string)=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);return [...rows].sort((a,b)=>hash(seed+a.id)-hash(seed+b.id));}
export function p4SnapshotText(a:P4Answer){return `${a.therapistText}\n${a.patientText}`;}
