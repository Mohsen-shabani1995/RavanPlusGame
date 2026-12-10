// A planning prompt is shown only if the session contains a matching client turn.
// The same turn ID is carried to the consultation and the supervisor's review.
const topics = [
  [/سوگ|داغدار|فوت|از دست دادن|دلتنگ/, "شنیدن تجربهٔ فقدان"],
  [/خواب|کابوس|بیدار/, "بررسی خواب و اثر آن در طول روز"],
  [/تپش|پزشک|جسمی|آزمایش|دارو/, "روشن کردن آنچه دربارهٔ سلامت جسمی می‌دانیم"],
  [/اجتناب|فرار می|دوری می|ترسیدم/, "شناخت موقعیتی که نزدیک شدن به آن سخت است"],
  [/چک.?کردن|وارسی|اطمینان.?خواه/, "بررسی آنچه پیش و پس از وارسی رخ می‌دهد"],
  [/عصبانی|خشم|دعوا|داد زدم|دعوام/, "دنبال کردن یک اختلاف از نگاه فرد حاضر"],
  [/مدرسه|معلم|تکلیف مدرسه|کلاس/, "شنیدن آنچه در مدرسه اتفاق می‌افتد"],
  [/مادرم|پدرم|خانواده|والدین/, "روشن کردن نقش خانواده در تجربهٔ مراجع"],
  [/پول|درآمد|خرج|مالی/, "شنیدن نگرانی دربارهٔ پول و تصمیم‌های مشترک"],
  [/محل کار|رئیس|گزارش|شرکت/, "بررسی اثر مشکل در یک موقعیت کاری"],
  [/بدن|دل.?درد|نفس/, "شنیدن توصیف مراجع از تجربهٔ بدنی"],
  [/دوستم|دوستان|دوستام|دوستای|با دوست|همکار|تنهایی|احساس تنهایی/, "شناخت یک موقعیت در رابطه با دیگران"],
  [/شرم|خجالت|قضاوت/, "فهمیدن نگرانی از نگاه دیگران"],
  [/تمرین|امتحان کردم|قرار بود/, "مرور تجربهٔ انجام یا انجام‌ندادن تمرین"],
  [/نمی.?خوام|نمی.?خواهم|مطمئن نیستم/, "شنیدن تردید مراجع پیش از پیشنهاد قدم بعد"],
];
const fa = number => number.toLocaleString("fa-IR");

export function sessionPriorities(session, custom, playable) {
  if (custom?.length) return custom;
  const choices = [], taken = new Set();
  const turns = session.turns.map(playable);
  for (const turn of turns) {
    const topic = topics.find(([pattern,label]) => !taken.has(label) && pattern.test(turn.client));
    if (!topic) continue;
    choices.push({label:topic[1], turnId:turn.id});
    taken.add(topic[1]);
    if (choices.length === 4) break;
  }
  // For a session without named topics, show the actual speaker's words so that
  // choosing a priority still refers to a concrete conversation, not a generic checklist.
  for (const turn of turns) {
    if (choices.length >= 3) break;
    if (!turn.client || choices.some(item => item.turnId === turn.id)) continue;
    const line = turn.client.replace(/^[^:：]{1,35}[:：]\s*/u,"").replace(/[«»]/g,"").trim();
    if (!line) continue;
    const excerpt = line.length > 78 ? line.slice(0,78).replace(/\s+\S*$/u,"")+"…" : line;
    choices.push({label:"پیگیری این گفته در بخش "+fa(turns.indexOf(turn)+1)+" · «"+excerpt+"»", turnId:turn.id});
  }
  return choices;
}

export const immediateSupervision = (slot,visit) => Boolean(slot && visit && !visit.simulated && (
  (slot.week<=4 && visit.reviewVersion>=258) ||
  (slot.caseId==="CP-25" && slot.v===0 && (visit.reviewVersion>=261 || visit.safetyHandoff261))
));

export function waitingForSupervisor(slots,files,week) {
  return slots.find(slot => {
    const visit = files[slot.caseId]?.visits[slot.v];
    return slot.week===week && immediateSupervision(slot,visit) && visit.complete && !visit.supervisionReviewed;
  });
}

export function supervisionChoices(chronological,needsReview) {
  const flagged = chronological.filter(needsReview);
  const undecided = chronological.filter(row => !needsReview(row) && (!row.picked.quality || row.picked.pendingClinicalReview));
  const rest = chronological.filter(row => !needsReview(row) && row.picked.quality && !row.picked.pendingClinicalReview);
  return {flagged, undecided, rows:[...flagged,...undecided,...rest]};
}
