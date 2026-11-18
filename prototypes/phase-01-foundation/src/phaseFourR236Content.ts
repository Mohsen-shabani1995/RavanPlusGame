import arash from './phaseFourAuthoredR236/case-arash.json';
import shiva from './phaseFourAuthoredR236/case-shiva.json';
import rozhan from './phaseFourAuthoredR236/case-rozhan.json';
import farhad from './phaseFourAuthoredR236/case-farhad.json';
import nima from './phaseFourAuthoredR236/case-nima.json';
import parisa from './phaseFourAuthoredR236/PAR.json';
import saman from './phaseFourAuthoredR236/SAM.json';
import negar from './phaseFourAuthoredR236/NEG.json';
import mahin from './phaseFourAuthoredR236/MAH.json';
import hamid from './phaseFourAuthoredR236/HAM.json';
import maryam from './phaseFourAuthoredR236/MAR.json';
import schedule from './phaseFourAuthoredR236/SCHEDULE-R233.json';
import due from './phaseFourAuthoredR236/PHASE5-DUE-BRIDGE.json';
import type { P4CaseId, P4CaseMeta, P4Encounter } from './phaseFourTypes';

export const p4Authored: Record<P4CaseId, Record<string, any>> = {ARA:arash,SHI:shiva,ROZ:rozhan,FAR:farhad,NIM:nima,PAR:parisa,SAM:saman,NEG:negar,MAH:mahin,HAM:hamid,MAR:maryam};
const aliases:Record<string,P4CaseId> = {ARASH:'ARA',SHIVA:'SHI',ROZHAN:'ROZ',FARHAD:'FAR',NIM:'NIM',PAR:'PAR',SAM:'SAM',NEG:'NEG',MAH:'MAH',HAM:'HAM',MAR:'MAR'};
export const p4DueBridges = due.bridges;
export const p4Encounters:P4Encounter[] = schedule.slots.map(slot => {
  const caseId=aliases[slot.caseId];
  const raw=p4Authored[caseId].sessions.find((s:Record<string,any>)=>s.id===slot.id);
  if (!raw) throw new Error(`Missing chapter-four authored encounter: ${slot.id}`);
  return {id:slot.id,caseId,client:slot.name,day:slot.day,time:slot.time,durationMinutes:45 as const,conditional:slot.kind!=='base',focus:slot.focus,raw};
}).sort((a,b)=>a.day-b.day || a.time.localeCompare(b.time));
export const p4EncounterById = Object.fromEntries(p4Encounters.map(e=>[e.id,e])) as Record<string,P4Encounter>;

const identities:Record<P4CaseId,{image:string;intake:string;details:Record<string,string>}> = {
 ARA:{image:'phase1-arash-session-states-v1.png',intake:'آرش برای ادامه کار روی سوگ پدر، افت خلق و اثر آن بر زندگی روزمره می‌آید. یادداشت‌های پیشین و قرار واقعی آخرین جلسه پیش از شروع مرور می‌شوند.',details:{سن:'۳۸ سال',شغل:'مسئول برنامه‌ریزی شرکت پخش',تأهل:'متأهل',فرزندان:'ثبت نشده'}},
 SHI:{image:'phase2-shiva-therapy-room-v3.png',intake:'شیوا برای ادامه بررسی خواب، فرصت استراحت و پاسخ‌گویی کاری می‌آید. دفترچه و تجربه واقعی او، نه تعداد جلسات، مسیر بعد را تعیین می‌کند.',details:{سن:'۴۱ سال',شغل:'مدیر فروش منطقه‌ای',تأهل:'در پرونده قبلی مرور شود',فرزندان:'ثبت نشده'}},
 ROZ:{image:'phase2-rozhan-therapy-room-v1.png',intake:'روژان برای ادامه کار روی ترس از قضاوت در موقعیت‌های اجتماعی، توجه به خود و مرور ذهنی پس از گفت‌وگو می‌آید.',details:{سن:'۲۸ سال',شغل:'کارشناس طراحی محصول',تأهل:'در پرونده قبلی مرور شود',فرزندان:'ثبت نشده'}},
 FAR:{image:'phase2-farhad-therapy-room-v3.png',intake:'فرهاد با ترس از حمله‌های پانیک و محدودشدن رفت‌وآمد در درمان است. نتیجه پیگیری پزشکی و هر تغییر تازه باید با زمان و منبع خودش خوانده شود.',details:{سن:'۳۵ سال',شغل:'کارشناس مالی',تأهل:'در پرونده قبلی مرور شود',فرزندان:'ثبت نشده'}},
 NIM:{image:'phase3-nima-therapy-room-v1.png',intake:'نیما برای ادامه درمان وسواسِ مسئولیت و وارسی اسناد منتقل شده است. سه تماس درمانگر قبلی جدا از تماس‌های بازیکن ثبت‌اند؛ کنترل لازم شغلی با وارسی اضافه یکی نیست.',details:{سن:'۳۱ سال',شغل:'کارشناس کنترل اسناد شرکت مهندسی',تأهل:'متأهل',فرزندان:'ثبت نشده',شروع:'حدود ۱۸ ماه پیش؛ تشدید در سه ماه پیش از پذیرش'}},
 PAR:{image:'phase3-parisa-therapy-room-v2.png',intake:'پریسا برای ادامه ارزیابی و درمان نشانه‌های مرتبط با حادثه، احساس تقصیر و اجتناب می‌آید. اختیار او برای نزدیک‌شدن به خاطره و توقف تمرین حفظ می‌شود.',details:{سن:'۳۵ سال',شغل:'هماهنگ‌کننده پروژه شرکت معماری',تأهل:'مجرد',سکونت:'کرج',سوابق:'سوابق جسمی و دارویی کامل نیازمند تکمیل'}},
 SAM:{image:'phase3-saman-therapy-room-v1.png',intake:'سامان برای بازگشت نشانه‌های خلقی پس از یک دوره بهترشدن مراجعه کرده است. سیر دوره‌ها، کارکرد و درمان‌های قبلی در پرونده باقی می‌مانند.',details:{سن:'۴۳ سال',شغل:'دبیر ادبیات دبیرستان',تأهل:'متأهل',فرزندان:'یک دختر ۱۲ ساله',دارو:'نام و مقدار داروهای قدیمی هنوز کامل نیست'}},
 NEG:{image:'phase3-negar-therapy-room-v2.png',intake:'نگار برای نگرانی درباره سلامت، وارسی بدن و اطمینان‌خواهی در درمان است. نامه پزشکی اطلاعات همان زمان است و تغییر تازه جسمی مستقل بررسی می‌شود.',details:{سن:'۳۲ سال',شغل:'مربی زبان',تأهل:'مجرد',هم‌خانه:'خواهر',سوابق:'تعداد فرزند و سوابق کامل جسمی و دارویی ثبت نشده'}},
 MAH:{image:'phase2-mahin-therapy-room-v1.png',intake:'مهین پس از فاصله‌ای در مراجعه بازمی‌گردد. تجربه این فاصله، افت خلق و نگرانی‌های خانوادگی از زبان خودش دوباره بررسی می‌شود؛ نتیجه درمان در غیاب او معلوم فرض نمی‌شود.',details:{سن:'۵۰ سال',شغل:'خانه‌دار',تأهل:'متأهل',فرزندان:'فرزندان بزرگسال؛ تعداد دقیق ثبت نشده'}},
 HAM:{image:'phase4-hamid-therapy-room-v1.png',intake:'حمید برای کمک به زندگی با درد کمر و فشار شغلی مراجعه می‌کند. نامه شش هفته پیش فقط وضعیت همان زمان را توصیف می‌کند؛ درد او واقعی است.',details:{سن:'۴۷ سال',شغل:'تعمیرکار لوازم خانگی',تأهل:'متأهل',فرزندان:'یک پسر ۱۷ ساله',سوابق:'فهرست دارو و توصیه‌های واقعی با رضایت تکمیل می‌شود'}},
 MAR:{image:'phase4-maryam-therapy-room-v1.png',intake:'مریم با معرفی داخلی برای بازکاری زیاد، معیارهای سخت‌گیرانه و دشواری رد درخواست‌های کاری آمده است. سابقه شدت‌گرفتن در دو سال اخیر بررسی می‌شود.',details:{سن:'۳۲ سال',شغل:'مترجم و ویراستار آزاد',تأهل:'مجرد',هم‌خانه:'خواهر',سوابق:'سابقه جسمی، دارویی و مشکلات بیرون کار نیازمند تکمیل'}},
};
export const p4Cases = Object.fromEntries(Object.entries(p4Authored).map(([id,raw])=>[id,{id,name:raw.displayName,...identities[id as P4CaseId],focus:raw.formulation.workingProblem ?? raw.formulation.primary ?? p4Encounters.find(e=>e.caseId===id)!.focus,arrivalDay:id==='MAH'?4:id==='HAM'?24:id==='MAR'?32:0}])) as Record<P4CaseId,P4CaseMeta>;
export const p4CaseById = p4Cases;
