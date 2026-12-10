import {niloufarGoals258} from "./niloufar-258.mjs";
import {arash258Priorities} from "./arash-258.mjs";
import {adultGoals259} from "./adult-dialogue-259.mjs";

// Planning labels refer to the actual consultation turn; stage directions and
// excerpts of what a client is about to say don't belong on the pre-visit form.
const rayan = [
  [[2,"بپرس ترس رایان در چه موقعیت‌هایی سراغش می‌آید"],[6,"بشنو مادر هنگام بیدارشدن رایان چه می‌کند"],[7,"بررسی کن روزهای رایان در مهدکودک چطور می‌گذرد"]],
  [[2,"ببین رایان برای شروع بازی چقدر به حضور مادر نیاز دارد"],[4,"دنبال کن رایان داستان موجود ترسناک را در بازی چطور پیش می‌برد"],[9,"با مادر دربارهٔ آنچه در بازی دیدید صحبت کن"]],
  [[1,"از روی یادداشت مادر الگوی خواب رایان را مرور کن"],[6,"با مادر دربارهٔ واکنش او هنگام بیدارشدن شبانه صحبت کن"],[9,"با مادر یک پاسخ آرام به رایان را تمرین کن"]],
  [[1,"از رایان و مادرش دربارهٔ شب‌های هفتهٔ گذشته بشنو"],[3,"با رایان در بازی آرام‌کردن بدن را تمرین کن"],[8,"با مادر روشن کن چه تغییری نیاز به پیگیری دارد"]]
];
const themes = [
  [/محرمان|رضایت آگاهانه|رازدار/, "روشن کن چه اطلاعاتی بین حاضران محرمانه می‌ماند"],
  [/فقدان|دلتنگ|سوگ|فوت|داغدار/, "از تجربهٔ دلتنگی و اثرش در روزمره بپرس"],
  [/بیدار|کابوس|بی.?خواب|زمان خواب/, "از یک شب مشخص و حال روز بعد بپرس"],
  [/وارسی|چک.?کردن|اطمینان.?خواه/, "بررسی کن پیش و پس از وارسی چه اتفاقی می‌افتد"],
  [/تپش|تنگی نفس|درد جسمی|دل.?درد|سردرد/, "از حس بدنی و کاری که فرد در آن لحظه کرده بپرس"],
  [/پزشک|دارو|آزمایش/, "روشن کن دربارهٔ پیگیری پزشکی چه اطلاعاتی داریم"],
  [/تعارض|اختلاف|مشاجره|داد زدن|دعوا/, "روند یک اختلاف واقعی را از نگاه حاضران بشنو"],
  [/اجتناب|طفره|کناره.?گیر/, "ببین فرد چه موقعیتی را کنار گذاشته و این کار چه اثری داشته"],
  [/قضاوت|خجالت|شرمند|شرم/, "از موقعیتی بپرس که فرد احساس کرده زیر نگاه دیگران است"],
  [/مدرسه|تکلیف درسی|مهدکودک|معلم|همکلاسی/, "از تجربهٔ کودک در محیط آموزشی یک مثال بگیر"],
  [/همسر|شریک زندگی|نامزد/, "دیدگاه هر طرف را دربارهٔ اتفاق بینشان بشنو"],
  [/همکار|محل کار|مدیرم|رئیسم|کارفرما/, "بررسی کن مشکل در محیط کار چه شکلی پیدا می‌کند"],
  [/والدین|خانواده|پدرم|مادرم|خواهرم|برادرم/, "بپرس ارتباط با خانواده در این تجربه چه نقشی دارد"],
  [/احساس تنهایی|دوستام|دوستان|دوستم|همسالان/, "از یک ارتباط مشخص و تجربهٔ فرد در آن بپرس"],
  [/هزینه|خرج|درآمد|بدهی|پول/, "دربارهٔ نگرانی مالی و اثرش بر تصمیم‌ها بپرس"],
  [/تمرین|تکلیف بین|قرار قبلی/, "تجربهٔ تمرین را بشنو و دربارهٔ مناسب‌بودن آن گفت‌وگو کن"],
  [/خشم|عصبانی|عصبانیت/, "از یک بار عصبانی‌شدن و آنچه بعدش رخ داد بپرس"],
  [/شروع شد|از کی|از چه زمانی|اولین بار/, "روشن کن این تجربه از چه زمانی شروع شده"],
  [/جمع.?بندی|جلسه بعد|دیدار بعد|هفته آینده|هفتهٔ بعد/, "پیش از پایان، برداشت مشترک و قدم بعد را روشن کن"],
  [/مطمئن نیست|تردید|دودل/, "بشنو چه چیزی تصمیم‌گرفتن را برای مراجع دشوار کرده"],
];
const normalize = text => String(text ?? "").replace(/[يى]/g,"ی").replace(/ك/g,"ک");
export const excerptGoal = label => /^پیگیری این گفته در بخش/u.test(label);

const arashPlanTurns=[[1,4,14],[2,6,10],[2,4,9],[1,3,9],[2,4,9],[1,6,8],[3,6,8],[3,6,8]];
export function authoredPlans(session,visit){
  if(visit?.reviewVersion>=261 && session.id==="CH-01-S02"){
    return [
      {turnId:"CH-01-S02-T02",label:"ببین رایان از مادر چه می‌پرسد و مادر چطور به او پاسخ می‌دهد"},
      {turnId:"CH-01-S02-T04",label:"از زبان خود رایان بشنو در قصهٔ شیر و خرگوش چه می‌گذرد"},
      {turnId:"CH-01-S02-T09",label:"مشاهدهٔ مادر از بازی را جدا از گفتهٔ رایان ثبت کن"}
    ];
  }
  if(session.id.startsWith("AD-01-"))return niloufarGoals258(session,visit);
  if(session.id.startsWith("AD-02-")){
    const goals=arash258Priorities(session.id), numbers=arashPlanTurns[session.number-1];
    if(goals && numbers)return goals.map((label,i)=>({label,turnId:session.id+"-T"+String(numbers[i]).padStart(2,"0")}));
  }
  return adultGoals259(session,visit);
}

export function preparationGoals259(session, custom, playable) {
  if(custom?.length)return custom.filter(g=>session.turns.some(t=>t.id===g.turnId));
  if(session.id.startsWith("CH-01-") && rayan[session.number-1]){
    return rayan[session.number-1].map(([n,label])=>({turnId:session.id+"-T"+String(n).padStart(2,"0"),label}))
      .filter(g=>session.turns.some(t=>t.id===g.turnId));
  }
  const turns=session.turns.map(playable).filter(t=>t.options?.length);
  const candidates=[];
  for(const [order,turn] of turns.entries()){
    const choice=turn.options.find(o=>o.quality==="optimal");
    const cue=normalize(turn.client),action=normalize(choice?.text),title=normalize(turn.title);
    for(const [pattern,label] of themes){
      const score=(pattern.test(title)?3:0)+(pattern.test(action)?2:0)+(pattern.test(cue)?1:0);
      if(score)candidates.push({score,order,label,turnId:turn.id});
    }
  }
  candidates.sort((a,b)=>b.score-a.score || a.order-b.order);
  const picked=[];
  for(const c of candidates){
    if(!picked.some(p=>p.label===c.label || p.turnId===c.turnId))picked.push(c);
    if(picked.length===4)break;
  }
  if(picked.length<2 && turns.length){
    for(const [turn,label] of [[turns[0],"از حرف اول مراجع روشن کن امروز چه چیزی برای او مهم است"],[turns.at(-1),"برداشت مراجع از این دیدار را پیش از خداحافظی مرور کن"]]){
      if(!picked.some(p=>p.turnId===turn.id))picked.push({label,turnId:turn.id,order:turns.indexOf(turn)});
    }
  }
  return picked.sort((a,b)=>a.order-b.order).map(({label,turnId})=>({label,turnId}));
}

// Only a planning draft can change. Keep a selected objective when a current
// goal refers to the same turn. Unmatched excerpts need a fresh player choice.
export function refreshDraftGoals(visit, plans){
  const labels=[], links=[];
  for(const previous of visit.priorities || []){
    const previousId=visit.priorityLinks?.find(p=>p.label===previous)?.turnId;
    const match=plans.find(p=>p.label===previous) || (previousId && plans.find(p=>p.turnId===previousId));
    if(match && !labels.includes(match.label)){labels.push(match.label);links.push(match);}
  }
  return {priorities:labels,priorityLinks:links};
}
