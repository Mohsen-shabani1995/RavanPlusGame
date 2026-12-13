import {closingHomework} from "./session-endings.mjs";
import {reviewedTurn} from "./review-dialogue.mjs";
import {sepehrTurn,sepehrSession,sepehrChart} from "./sepehr.mjs";
import {coupleCompletionTurn} from "./cp17-ending.mjs";
import {cp06Reply} from "./cp06-replies.mjs";
import {applyReactionRepairs} from "./reaction-repairs.mjs";
import {applySupervisionRepairs} from "./supervision-repairs.mjs";
import {cleanSpokenCopy} from "./spoken-copy.mjs";
import {useSourceSupervision} from "./source-supervision.mjs";
import {applyChoices025} from "./choices-025.mjs";
import {applyChoices026} from "./choices-026.mjs";
import {applyChoices027} from "./choices-027.mjs";
import {applyAdultFinal} from "./adult-final-review.mjs";
import {applyChildFinal} from "./child-final-review.mjs";
import {applyCouplesFinal} from "./couples-final-review.mjs";
import {arash258Turn} from "./arash-258.mjs";
import {niloufarSession258, niloufarTurn258, niloufarOutcome258} from "./niloufar-258.mjs";
import {continuityTurn258} from "./continuity-258.mjs";
import {spokenRoom258} from "./spoken-room-258.mjs";
import {childDialogue258} from "./child-dialogue-258.mjs";
import {restoreChoices259} from "./choices-259.mjs";
import {adultDialogue259,adultSession259} from "./adult-dialogue-259.mjs";
import {childDisclosure,safetySession261} from "./cp25-safety-261.mjs";
import {visitDialogue261} from "./visit-dialogue-261.mjs";
import {pilotSpoken264} from "./pilot-spoken-264.mjs";
import {reviewedContent264} from "./review-content-264.mjs";
import {chartPaths264} from "./chart-paths-264.mjs";

export const PREFIX = "ravanplus-campaign-review-v1";
import {niloufarDialogue265} from "./niloufar-265.mjs";
import {arashRaha265} from "./arash-raha-265.mjs";
import {alignDialogue265} from "./dialogue-alignment-265.mjs";
import {intakeDialogue265} from "./intake-dialogue-265.mjs";
import {childWording265} from "./child-first-month-words-265.mjs";
import {adultPilotSession,adultPilotTurn} from "./pilot-adult-267.mjs";
import {adultClinicalTurn268} from "./adult-clinical-268.mjs";
import {kamranFirst} from "./kamran-first.mjs";
import {kamranSecond,historicalKamran,assessmentEntries} from "./kamran-second.mjs";
import {kamranOutcome} from "./kamran-continuity.mjs";
import {childPilotSession,childPilotTurn} from "./pilot-child-267.mjs";
import {couplesPilotSession,couplesPilotTurn} from "./couples-pilot.mjs";
import {coursePilotTurn,coursePilotSession} from "./pilot-course-267.mjs";

export const currentReviewVersion=268;
export const fa = value => Number(value).toLocaleString("fa-IR");
export const emptyFile = () => ({visits:{}, journal:""});
export const trackLengths = {adult:12, couples:14, child:14};
export function clinicalChapter(track, sourceChapter) {
  return Math.min(trackLengths[track],sourceChapter);
}
export const workDays = ["شنبه","یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه"];
export const appointmentTimes = ["۰۹:۰۰","۱۰:۰۰","۱۱:۰۰","۱۳:۰۰","۱۴:۰۰","۱۵:۰۰"];
export function currentVisit(file) {
  let n = 0;
  while (file.visits[n]?.complete) n++;
  return n;
}
export function calendar(cases, edition=currentReviewVersion) {
  const slots = [];
  const inChapter = new Map();
  for (const c of cases) {
    const chapter = c.chapter || 1;
    const slot = inChapter.get(chapter) || 0;
    inChapter.set(chapter,slot+1);
    const start = (chapter-1)*4 + (c.arrivalWeekInChapter || Math.min(slot,3)+1);
    for (let v=0; v<c.sessionCount; v++) {
      // Arash's eighth visit is a second appointment in the closing week.
      const week=edition>=255 && c.id==="AD-02" && v===7 && start===2 ? 8 : start+v;
      slots.push({caseId:c.id, v, week, chapter:Math.floor((week-1)/4)+1});
    }
  }
  slots.sort((a,b)=>a.week-b.week || a.caseId.localeCompare(b.caseId));
  let week = 0, position = 0;
  for (const slot of slots) {
    if (week !== slot.week) { week = slot.week; position = 0; }
    slot.day = position % workDays.length;
    slot.time = Math.floor(position / workDays.length);
    slot.chapter = clinicalChapter(cases[0].trackId,slot.chapter);
    position++;
  }
  return slots;
}
export function booking(slot, files) {
  const change = files[slot.caseId]?.appointments?.[slot.v];
  if (change && Number.isInteger(change.day) && workDays[change.day] &&
      Number.isInteger(change.time) && appointmentTimes[change.time]) return change;
  return {day:slot.day,time:slot.time};
}
export function timeAvailable(slot, choice, slots, files) {
  return !slots.some(other => {
    if (other.week !== slot.week || (other.caseId === slot.caseId && other.v === slot.v)) return false;
    const occupied = booking(other, files);
    return occupied.day === choice.day && occupied.time === choice.time;
  });
}
export function weekNow(slots, files) {
  return slots.find(s=>{
    const visit=files[s.caseId]?.visits[s.v];
    return !visit?.complete || !visit.supervisionReviewed;
  })?.week ?? null;
}
export function supervisionReady(weekSlots, files) {
  return weekSlots.length>0 && weekSlots.every(s=>files[s.caseId]?.visits[s.v]?.complete);
}
export function continuingAtChapterEnd(slots,chapter){
  const later=new Set(slots.filter(slot=>slot.chapter>chapter).map(slot=>slot.caseId));
  return [...new Set(slots.filter(slot=>slot.chapter===chapter && later.has(slot.caseId)).map(slot=>slot.caseId))];
}
export function available(slot,week,files) {
  return !!slot && slot.week===week && currentVisit(files[slot.caseId] || emptyFile())===slot.v;
}
export function ordered(options, seed, turnId) {
  let h=2166136261;
  for (const char of String(seed)+turnId) h=Math.imul(h^char.charCodeAt(0),16777619);
  const items=[...options];
  for (let i=items.length-1;i>0;i--){
    h=(Math.imul(h,1664525)+1013904223)>>>0;
    const j=h%(i+1);
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
export const followups = {
  none:"جلسه قبل تمرینی برای فاصله دو دیدار در پرونده ثبت نکردیم.",
  declined:"برای تمرین بین دو جلسه توافق نکردیم؛ ترجیح می‌دم از چیزی که برای خودم مهمه شروع کنیم.",
  unknown:"الان نمی‌تونم با اطمینان بگم بین دو جلسه چقدر پیش رفتم.",
  partial:"بخشی از چیزی رو که قرار گذاشتیم امتحان کردم. دوست دارم درباره همون بخش حرف بزنم.",
  barrier:"فرصت نشد قرارمون رو انجام بدم. می‌تونیم درباره چیزی که مانع شد حرف بزنیم؟",
  done:"کاری رو که قرار گذاشته بودیم امتحان کردم. درباره تجربه‌اش می‌خوام حرف بزنم."
};
export function makeVisit(previous,seed) {
  const last=previous?.complete && !previous.simulated ? previous : null;
  const plan=last?.homework;
  const priorAgreement=plan?.status==="agreed" && typeof plan.text==="string" ? plan.text.trim() : "";
  const interval=priorAgreement ? "unknown" : plan?.status==="declined" ? "declined" : "none";
  const priorEvidence=priorAgreement ? {turn:plan.ref, pick:last.picks?.[plan.ref], text:priorAgreement} : null;
  const priorChart=Array.isArray(last?.clinicalEntries) ? last.clinicalEntries.filter(item=>typeof item==="string" && item.trim()).slice(-2) : [];
  return {seed, reviewVersion:currentReviewVersion, priorities:[], started:false, cursor:0, picks:{}, note:"", homework:{}, interval, priorEvidence, priorAgreement, priorChart, complete:false};
}
export function matchesNiloufarPractice(visit){
  return visit.priorEvidence?.turn==="AD-01-S02-T07" && visit.priorEvidence.pick==="A";
}
const followChoices = {
  none:[
    ["اگر موافقید، خودتون بگید این فاصله چه چیزی براتون مهم بود.","می‌خوام از چیزی بگم که این هفته بیشتر ذهنم رو مشغول کرد.","optimal"],
    ["پس امروز از موضوعی شروع کنیم که برای من مهم‌تره.","باشه، فقط هنوز چیزی رو که تو ذهنمه نگفتم.","partial"]
  ],
  unknown:[
    ["لازم نیست حدس بزنیم. چیزی هست که الان به یاد بیارید و بخواهید درباره‌اش حرف بزنید؟","می‌تونم از چیزی که یادمه شروع کنم و بقیه رو فعلاً باز بذارم.","optimal"],
    ["خب، این قسمت رو رد کنیم و به برنامه امروز برسیم.","باشه؛ هنوز روشن نیست بین دو جلسه چی شد.","partial"]
  ],
  partial:[
    ["کدوم بخش رو امتحان کردید و در عمل چه اتفاقی افتاد؟","می‌تونم همون بخشی رو که انجام دادم توضیح بدم.","optimal"],
    ["پس برای باقی کار هم همون برنامه قبلی رو نگه داریم؟","شاید بهتر باشه اول بگم چرا همه‌اش پیش نرفت.","partial"]
  ],
  barrier:[
    ["چی سر راهتون قرار گرفت؟ می‌تونیم ببینیم چه تغییری کار رو شدنی‌تر می‌کنه.","خوبه؛ می‌تونیم اول درباره مانعی که بود حرف بزنیم.","optimal"],
    ["همون قرار رو برای هفته بعد دوباره بنویسیم؟","هنوز درباره دلیل انجام نشدنش حرف نزدیم.","partial"]
  ],
  declined:[
    ["چه چیزی باعث شد تصمیم بگیرید تمرین رو کنار بذارید؟","می‌خوام اول درباره بخشی که برام مناسب نبود حرف بزنم.","optimal"],
    ["همون قرار رو برای هفته بعد تکرار کنیم؟","دوست دارم قبلش بگم چرا ادامه ندادم.","partial"]
  ],
  done:[
    ["با مثال خودتون می‌گید وقتی امتحانش کردید چه تجربه‌ای داشتید؟","بله، می‌تونم از همون موقعیتی که امتحان کردم شروع کنم.","optimal"],
    ["خوبه. بریم سراغ موضوع بعدی؟","باشه؛ فکر می‌کردم درباره تجربه‌ام هم صحبت می‌کنیم.","partial"]
  ]
};
const neutralChoices=[
  ["اگر این بخش رو با کلمات خودتون مرور کنید، چه چیزی روشنه و چه چیزی هنوز نامعلومه؟","ترجیح می‌دم چیزهایی رو که هنوز روشن نیست جدا نگه داریم.","optimal"],
  ["جلسه رو با جمع‌بندی خودم ادامه بدم؟","می‌خوام فرصت داشته باشم برداشت خودم رو هم بگم.","partial"]
];
const closingChoices=[
  ["پیش از پایان، چه چیزی هنوز نیاز به گفتگو یا پیگیری داره؟","می‌خوام فرصت داشته باشم درباره بخش‌هایی که هنوز روشن نشده حرف بزنم.","optimal"],
  ["اجازه می‌دید چیزهایی رو که گفتیم مرور کنم و اگر برداشتم فرق داشت اصلاحم کنید؟","بله، مایلم جمع‌بندی رو بشنوم و دیدگاهم رو هم بگم.","optimal"],
  ["وقت امروز تموم شد. نکته دیگه رو بذاریم برای بعد؟","باشه. هنوز درباره قدم بعدی چیزی روشن نکردیم.","partial"]
];
const ownerSession=new WeakMap();
export function prepareCase(data){
  const last=data.sessions.at(-1);
  for(const session of data.sessions){
    for(const turn of session.turns){
      ownerSession.set(turn,session);
      const title=turn.title || "";
      const voice=turn.client || "";
      // A scripted congratulation or clearance is a possible ending, never a result of attendance.
      const claimedOutcome=/موفقیت (?:کامل|صد)|بازگشت کامل|بهبودی کامل|کاملاً (?:خوب|درمان)|زندگی مشترکمون دوباره|مدال قهرمانی|دیگر هیچ علامت|خروجی [ABC] (?:به پایان|ثبت)|clinical_release_allowed\s*:\s*true/i.test(voice);
      const farewell=/خداحافظی|بدرقه|اختتام|خاتمه|پایان درمان|تغییرات یک ماه اخیر|قدردانی.*درمان|جشن.*پایان/.test(title);
      if(claimedOutcome || (session===last && farewell))turn.closeReview=true;
      if(turn===session.turns.at(-1) && turn.kind==="homeworkReview")turn.closingHomework=true;
    }
  }
  return data;
}
function bridge(turn,client,choices) {
  return {...turn,title:"مرور تجربه این پرونده",client,direction:"",feedback:"",adapted:true,
    options:choices.map(([text,reply,quality],i)=>({id:"review-"+i,text,reply,quality,feedback:quality==="optimal" ?
      "دامنه گزارش را روشن کردید و فرصت توضیح با کلمات خود مراجع باقی ماند." :
      "رفتن به قدم بعد، فرصت بررسی تجربه را کوتاه کرد."}))};
}
function niloufarFollowup(turn,visit) {
  const triedCoffee=matchesNiloufarPractice(visit) && ["done","partial"].includes(visit.interval);
  if(turn.id==="AD-01-S03-T03" && triedCoffee)return turn;
  if(turn.id==="AD-01-S03-T04" && matchesNiloufarPractice(visit) && visit.interval==="done")return turn;
  if(turn.id==="AD-01-S03-T03"){
    return bridge(turn,"شب‌هایی که گزارش عقب می‌افته، حتی وقتی می‌رم توی تخت هم بهش فکر می‌کنم.",[
      ["از یکی از همین شب‌ها بگید. از وقتی گزارش رو کنار گذاشتید تا وقتی خوابیدید چه گذشت؟","توی تخت مدام جمله آخر گزارش رو مرور می‌کردم. از خواب که می‌پریدم اولین فکرم همون بود.","optimal"],
      ["پس مشکل خوابتون فقط از کاره؟","نمی‌دونم فقط از کار باشه. شب‌های دیگه هم گاهی بیدار می‌شم.","partial"]
    ]);
  }
  if(turn.id==="AD-01-S03-T04"){
    return bridge(turn,"گزارش‌های مهم رو که نمی‌تونم همین‌طوری تحویل بدم. هنوز نگرانم یه عدد جا مونده باشه.",[
      ["حق دارید دقت براتون مهم باشه. کدوم گزارش اگر اشتباه کوچکی داشته باشه می‌شه راحت اصلاحش کرد؟","خلاصه داخلی خودمونه. شاید بتونم اول درباره همون امتحان کنم؛ دوست دارم ببینم دقیقاً قراره چکار کنم.","optimal"],
      ["اگه گزارش مهمه بهتره هرقدر نگرانی دارید دوباره بررسی کنید؟","خب همین الان هم همین کار رو می‌کنم و تا شب درگیرش می‌مونم.","partial"]
    ]);
  }
  return null;
}
// Old Sepehr visits stored a cursor against a shorter script. Keep that script for
// visits already played, including completed visits which originally had no choices.
function historicalSepehr(visit){
  return !!visit && !visit.reviewVersion && (visit.complete || visit.cursor>0 || Object.keys(visit.picks || {}).length>0);
}
export function sessionForVisit(session,visit){
  const base=sessionThrough265(session,visit);
  if(!(visit?.reviewVersion>=267))return base;
  if(session.id.startsWith("AD-")){
    const effective=adultPilotSession(base,visit);
    if(visit.reviewVersion>=268 && session.id==="AD-02-S03")return {...effective,title:"جلسهٔ سوم آرش · ماه اول"};
    return effective;
  }
  if(session.id.startsWith("CH-"))return childPilotSession(base,visit);
  return coursePilotSession(couplesPilotSession(base,visit),visit);
}
function sessionThrough265(session,visit){
  if(session.id==="CP-25-S01")return safetySession261(session,visit);
  if(visit?.reviewVersion>=259 && /^AD-0[34]-/.test(session.id))return adultSession259(session,visit);
  if(visit?.reviewVersion>=258 && session.id.startsWith("AD-01-"))return niloufarSession258(session,visit);
  if(session.previousScript && session.id.startsWith("CP-") && visit && !(visit.reviewVersion>=245) &&
    (visit.started || visit.complete || visit.cursor>0 || Object.keys(visit.picks || {}).length))return session.previousScript;
  if(!session.id.startsWith("CH-28-"))return session;
  if(session.previousScript && historicalSepehr(visit))return session.previousScript;
  return visit ? sepehrSession(session,visit) : session;
}
function previousPlayableTurn(turn,visit) {
  const hasPick=Object.hasOwn(visit.picks || {},turn.id);
  const earlierCopy=hasPick && !visit.copy243?.[turn.id];
  const useReviewed=!(turn.preEdit243 && earlierCopy) && (visit.reviewVersion>=244 || !hasPick || visit.reviewedPicks?.[turn.id]);
  if(useReviewed){
    const revised=turn.id.startsWith("CH-28-")
      ? (!historicalSepehr(visit) && sepehrTurn(turn,visit))
      : reviewedTurn(turn,visit);
    if(revised)return revised;
  }
  if(turn.preEdit243 && earlierCopy)turn=turn.preEdit243;
  if(Object.hasOwn(visit,"priorEvidence") && turn.id.startsWith("AD-01-S03-")){
    const followup=niloufarFollowup(turn,visit);
    if(followup)return followup;
  }
  if(turn.kind==="homeworkReview"){
    if(turn.closingHomework && !earlierCopy){
      const closing=closingHomework(turn);
      if(closing)return closing;
      const review=bridge(turn,"پیش از رفتن دوست دارم روشن کنیم چه چیزی از گفت‌وگوی امروز با خودم می‌برم.",closingChoices);
      review.title="جمع‌بندی مشترک";return review;
    }
    const status=visit.interval || "unknown";
    const report=status==="declined" && visit.priorEvidence ? "این فاصله تصمیم گرفتم تمرین توافق‌شده رو انجام ندم." : followups[status];
    return bridge(turn,report,followChoices[status] || followChoices.none);
  }
  if(turn.closeReview){
    const review=bridge(turn,"پیش از پایان این دیدار، دوست دارم جمع‌بندی هر دو طرف روشن باشه.",closingChoices);
    review.title="جمع‌بندی مشترک";return review;
  }
  if(turn.conditional) return bridge(turn,"دوست دارم درباره چیزی که تا اینجا از جلسه‌ها برداشت کردیم حرف بزنیم.",neutralChoices);
  return turn;
}
function playedThrough258(source,visit){
  if(visit.reviewVersion>=258 && source.id.startsWith("AD-01-")){
    const line=niloufarTurn258(source,visit);
    if(line)return line;
  }
  if(!(visit.reviewVersion>=245))return previousPlayableTurn(source,visit);
  const authored=source.completion245 && coupleCompletionTurn(source,visit);
  const base=authored || previousPlayableTurn(source,visit);
  // Historical picks can also be present in an imported visit. Preserve their
  // spoken lines if the old copy was recorded before the first language update.
  if(source.preEdit243 && Object.hasOwn(visit.picks || {},source.id) && !visit.copy243?.[source.id])return base;
  const guided=applySupervisionRepairs(base,visit,source) || base;
  const couple=cp06Reply(guided,visit,source) || guided;
  const repaired=applyReactionRepairs(couple,visit,source) || couple;
  const explained=useSourceSupervision(repaired,source);
  const prior=visit.reviewVersion>=246 ? applyChoices025(explained,source,visit) : explained;
  const reviewed=visit.reviewVersion>=247 ? applyChoices026(prior,source,visit) : prior;
  const priorEdition=visit.reviewVersion>=248 ? applyChoices027(reviewed,source,visit) : reviewed;
  if(!(visit.reviewVersion>=255))return cleanSpokenCopy(priorEdition);
  const adapt=source.id.startsWith("AD-") ? applyAdultFinal : source.id.startsWith("CH-") ? applyChildFinal : applyCouplesFinal;
  const played=cleanSpokenCopy(adapt(priorEdition,source,visit) || priorEdition);
  if(!(visit.reviewVersion>=258))return played;
  if(source.id.startsWith("AD-02-"))return arash258Turn(played,visit);
  if(source.id==="AD-05-S05-T03")return {
    ...played,
    client:"خوابم هنوز به‌هم‌ریخته. دلم هم پیش خواهرمه؛ حس می‌کنم خیلی به زحمت افتاده. نمی‌دونم بعدِ این چند جلسه چی می‌شه.",
    options:played.options.map(option=>{
      if(option.id==="A")return {...option,text:"سه چیز فکرتون رو مشغول کرده. دوست دارید امروز از کدوم شروع کنیم؟ آخر جلسه هم برای صحبت دربارهٔ ادامهٔ کار وقت می‌ذاریم.",reply:"از خواهرم. هر بار که میاد دنبالم، فکر می‌کنم باز به خاطر من کارش رو عقب انداخته."};
      if(option.id==="B")return {...option,feedback:"وقتی گفتی «فقط باید دربارهٔ کارت صحبت کنیم»، نگرانی مهتاب دربارهٔ خواهرش بی‌پاسخ ماند. خودش هم دوباره به آن برگشت. از او بپرس کدام موضوع امروز فشار بیشتری به او می‌آورد."};
      return option;
    })
  };
  const continuous=continuityTurn258(source,played,visit,ownerSession.get(source),earlier=>playableTurn(earlier,visit));
  return spokenRoom258(childDialogue258(source,continuous,visit));
}
// Speaker names are displayed in the room header. Only strip a redundant
// attribution at the start of Raha's speech, never an attribution to a relative.
const rahaSpeech = text => typeof text==="string"
  ? text.replace(/^\s*[«“"]?\s*رها(?:\s+زمانی)?(?:\s+(?:می.گوید|گفت))?\s*[:：]\s*/u,"").replace(/^«([^»]*)»$/u,"$1")
  : text;
function archive255(source,visit){
  return playedThrough258(source,{...visit,reviewVersion:255,picks:{},reviewedPicks:{},copy243:{}});
}
function playableThrough261(source,visit){
  if(source.id==="CP-25-S01-SAFETY" || source.id==="CP-25-S01-HANDOFF")return source;
  const played=playedThrough258(source,visit);
  if(source.id===childDisclosure && (visit.reviewVersion>=261 || visit.safetyHandoff261)){
    // Retain the actually chosen historical text. In an upgraded old save the
    // prospective safety review uses the same four decision-specific reasons.
    const safety=applyCouplesFinal(played,source,visit);
    return {...safety,options:safety.options.map(o=>({...o,quality:null,pendingClinicalReview:true}))};
  }
  if(!(visit.reviewVersion>=259))return played;
  if(/^AD-0[12]-/.test(source.id))return restoreChoices259(source,played,visit,ownerSession.get(source),archive255);
  const turn=visitDialogue261(source,adultDialogue259(source,played,visit),visit);
  if(!source.id.startsWith("AD-03-"))return turn;
  return {...turn,client:rahaSpeech(turn.client),options:turn.options.map(o=>({...o,reply:rahaSpeech(o.reply),repairReply:rahaSpeech(o.repairReply)}))};
}
export function playableTurn(source,visit){
  const base=playableThrough265(source,visit);
  if(!(visit?.reviewVersion>=267))return base;
  if(source.id.startsWith("AD-")){
    const effective=adultPilotTurn(base,visit);
    if(source.id.startsWith("AD-09-") && visit.reviewVersion>=268 && !visit.simulated){
      // Older recorded choices must still quote the dialogue that was played.
      const historical=visit.kamranOriginal?.[source.id] || (!visit.kamranRevision && visit.picks?.[source.id]);
      if(!historical)return source.id.startsWith("AD-09-S01-") ? kamranFirst(effective,visit) : kamranSecond(effective,visit);
      if(source.id.startsWith("AD-09-S02-"))return historicalKamran(effective,historical);
    }
    return visit.reviewVersion>=268 ? adultClinicalTurn268(effective,visit) : effective;
  }
  if(source.id.startsWith("CH-"))return childPilotTurn(base,visit);
  return coursePilotTurn(couplesPilotTurn(base,visit),visit);
}
function playableThrough265(source,visit){
  const played=playableThrough261(source,visit);
  if(!(visit.reviewVersion>=264) || [childDisclosure,"CP-25-S01-SAFETY","CP-25-S01-HANDOFF"].includes(source.id))return played;
  const reviewed=reviewedContent264(played,visit);
  const previous=chartPaths264(source,pilotSpoken264(source,reviewed,visit),visit);
  if(visit.reviewVersion<265)return previous;
  const aligned=alignDialogue265(source,previous,visit);
  if(source.id.startsWith("AD-01-"))return niloufarDialogue265(aligned,visit);
  if(/^AD-0[23]-/.test(source.id))return arashRaha265(source,aligned,visit);
  if(/^CH-0[12]-/.test(source.id))return childWording265(aligned);
  return intakeDialogue265(aligned);
}
export function needsReview({picked}){
  return ["harmful","pitfall","partial"].includes(picked.quality) || picked.needsReview===true || !!picked.repairLine;
}
export function selections(session,visit) {
  if(!visit) return [];
  return session.turns.flatMap(source=>{
    const turn=playableTurn(source,visit);
    const picked=turn.options.find(option=>option.id===visit.picks[turn.id]);
    return picked ? [{turn,picked}] : [];
  });
}
export function clinicalEntries(session,visit){
  if(!visit || visit.simulated)return [];
  if(Array.isArray(visit.clinicalEntries))return visit.clinicalEntries;
  const rows=selections(session,visit);
  const entries=session.id.startsWith("CH-28-") && !historicalSepehr(visit)
    ? sepehrChart(session,visit)
    : rows.map(({picked})=>picked.chartEntry).filter(Boolean);
  const heard=rows.flatMap(({turn,picked})=>
    visit.repairs?.[turn.id]===picked.id && picked.repairChart ? [picked.repairChart] : []);
  if(session.id==="AD-09-S02" && visit.kamranRevision===1 && visit.cursor===session.turns.length){
    entries.push(...assessmentEntries(visit));
  }
  return [...new Set([...entries,...heard])];
}
export function noteDraft(session,visit){
  const evidence=clinicalEntries(session,visit);
  if(evidence.length || visit.simulated || !(visit.reviewVersion>=255))return evidence;
  if(visit.reviewVersion>=264){
    // Free-form supervision, stage directions and a multi-speaker transcript
    // are not clinical observations. Only offer a short explicitly spoken line.
    const row=selections(session,visit).find(({picked})=>picked.replyKind==="speech" &&
      picked.choiceKind!=="action" && !picked.pendingClinicalReview && picked.reply?.length<=240 &&
      !/[\n|]/u.test(picked.reply) && !/طبق پرونده|گزینهٔ|انتخاب کردی|باید ثبت|ثبت شد|اطلاعات کافی نیست/u.test(picked.reply));
    return row?["گفتهٔ ثبت‌شده در جلسه: "+row.picked.reply]:[];
  }
  // A selected quotation can help the therapist write a note. Clinical observations
  // are stored separately and are never inferred by interpreting a quotation.
  const spoken=selections(session,visit).filter(({picked})=>picked.reply && picked.replyKind!=="observation");
  const samples=[spoken[0],spoken[Math.floor(spoken.length/2)]].filter(Boolean);
  return [...new Set(samples.map(({picked})=>"از گفت‌وگوی جلسه: "+picked.reply))];
}
export function outcome(data,file) {
  const last=file.visits[currentVisit(file)-1];
  if(data.id==="AD-09" && file.visits[1]?.complete && file.visits[1].reviewVersion>=268 && !file.visits[1].simulated){
    return kamranOutcome(file.visits[1]);
  }
  if(last?.pilotDisposition267?.visitEnded && ["CP-27","CP-29","CP-30","CP-31"].includes(data.id))
    return {key:"unknown",title:"دیدار ثبت شد",text:"در این دیدار تصمیم مستقلی برای خاتمهٔ درمان ثبت نشده است. گفته‌های مراجع و تصمیم‌های ثبت‌شده را در پرونده ببین.",rows:[]};
  const niloufar=niloufarOutcome258(data,file);
  if(niloufar)return niloufar;
  const sessions=data.sessions.map((session,i)=>sessionForVisit(session,file.visits[i]));
  const rows=sessions.flatMap((s,i)=>selections(s,file.visits[i]));
  const risky=rows.filter(r=>r.picked.quality==="harmful");
  const repair=rows.filter(r=>r.picked.quality==="pitfall" || r.picked.quality==="partial");
  const supported=rows.filter(r=>r.picked.quality==="optimal" && !r.picked.pendingClinicalReview && r.picked.reply);
  if(rows.some(r=>r.picked.pendingClinicalReview))
    return {key:"supervision",title:"نیاز به بررسی بالینی این تصمیم",text:"یکی از موقعیت‌های این پرونده به بازبینی بالینی نیاز دارد. ارزیابی نهایی این بخش باز است.",rows:rows.filter(r=>r.picked.pendingClinicalReview).slice(-2)};
  const incomplete=currentVisit(file)!==data.sessions.length || data.sessions.length!==data.plannedSessions;
  const missing=data.gaps?.length>0 || sessions.some((s,i)=>!s.turns.length || s.gaps?.length>0 || selections(s,file.visits[i]).length!==s.turns.length);
  if(incomplete || missing || !rows.length || rows.some(r=>!r.picked.quality || !r.picked.reply))
    return {key:"unknown",title:"نتیجه درمان نامعلوم است",text:"بخشی از گفت‌وگو، واکنش یا مسیر دوره برای داوری کامل در دست نیست.",rows:risky.length?risky.slice(-2):rows.slice(-2)};
  if(risky.length)
    return {key:"supervision",title:"ادامه با بررسی سوپروایزر",text:"در پرونده انتخاب‌هایی ثبت شده که در صحنه به‌عنوان آسیب‌زا مشخص شده‌اند. اثر واقعی درمان همچنان نامعلوم است.",rows:risky.slice(-2)};
  if(repair.length)
    return {key:"followup",title:"پیگیری و مرور دوباره",text:"چند انتخاب جای پیگیری دارند. گفتگوهای زیر نشان می‌دهند کجا فرصت بیشتری برای شنیدن یا روشن‌کردن موضوع وجود داشت.",rows:repair.slice(-2)};
  return {key:"reviewed",title:"پایان مرور دوره",text:"تصمیم‌های دارای شاهد در جلسه‌ها ثبت شدند. پیامد درمان در زندگی مراجع به پیگیری جداگانه نیاز دارد.",rows:supported.slice(-2)};
}
