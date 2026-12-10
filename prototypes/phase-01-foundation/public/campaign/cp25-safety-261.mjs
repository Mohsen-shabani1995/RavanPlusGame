// Educational follow-through on the parent disclosure in F139:67–87.
// Neither child is present; the source contains no verified subsequent assessment.
const firstSession="CP-25-S01";
export const childDisclosure=firstSession+"-T03";
const pendingMessage="بررسی ایمنی سارا و پارسا باز است. تا روشن‌شدن وضعیت هر دو کودک نزد تیم صلاحیت‌دار، نوبت مشترک بعدی بهنام و سپیده برگزار نمی‌شود.";
export {pendingMessage};

const checkSafety={
  id:firstSession+"-SAFETY", title:"رسیدگی فوری به گزارش والدین", cueLabel:"توقف گفت‌وگوی مشترک",
  client:"گفت‌وگو دربارهٔ جدایی متوقف می‌شود. سپیده از حرف سارا و آسیب پارسا خبر داده است. هیچ‌کدام از دو کودک در اتاق نیستند.",
  options:[{
    id:"check-now",text:"اول می‌خوام بدونم سارا و پارسا همین حالا کجا هستند، چه کسی کنارشونه و پارسا برای آسیبش به چه مراقبتی نیاز داره. هم‌زمان از مسئول بالینی مرکز کمک می‌گیرم.",
    reply:"درمانگر رسیدگی فوری را با مسئول بالینی مرکز هماهنگ می‌کند. برای هر کودک باید وضعیت فعلی، نیاز پزشکی و حمایت در دسترس جداگانه بررسی شود. در صورت خطر فوری، کمک اورژانسی در اولویت است.",
    replyKind:"observation",quality:null,pendingClinicalReview:true,
    chartEntry:"گفت‌وگوی مشترک متوقف شد. درمانگر پیگیری فوری وضعیت هر دو کودک و نیاز به مراقبت فوری را با مسئول بالینی مطرح کرد. پاسخ مستقیم کودکان یا نتیجهٔ ارزیابی در دست نیست.",
    feedback:"سخن مادر را جدی گرفتی و پرسش را به وضعیت فعلی هر کودک برگرداندی. هماهنگی را می‌توان ثبت کرد؛ برای ثبت نتیجه به گزارش تیم ارزیاب نیاز داریم."
  }]
};
const handoff={
  id:firstSession+"-HANDOFF", title:"تحویل گزارش برای پیگیری", cueLabel:"ثبت و پیگیری ایمنی",
  client:"دکتر شعبانی برای پیگیری به گزارشی نیاز دارد که روشن کند چه کسی چه گفته، چه اقدامی انجام شده و چه چیزی هنوز معلوم نیست.",
  options:[{
    id:"report",choiceKind:"action",text:"گفتهٔ سپیده دربارهٔ هر کودک و اقدام فوری مرکز را جدا ثبت می‌کنم و وضعیت نامعلومِ ارزیابی را در گزارش به دکتر شعبانی می‌آورم.",
    reply:"گزارش برای پیگیری دکتر شعبانی در پرونده ثبت شد. نتیجهٔ ارزیابی کودکان هنوز در پرونده نیست.",
    replyKind:"observation",quality:null,pendingClinicalReview:true,
    chartEntry:"گزارش با ذکر سپیده به‌عنوان منبع به دکتر شعبانی تحویل شد. بررسی تخصصی هر کودک باز است و فعلاً دیدار مشترک دیگری تعیین نمی‌شود.",
    feedback:"گزارش روشن می‌کند چه کسی خبر داده و مرکز چه کرده است. تا وقتی نتیجه‌ای به پرونده نرسیده، ایمن‌شدن یا بهبود هیچ‌کدام را ثبت نمی‌کنیم."
  }]
};

export function safetySession261(session,visit){
  if(session.id!==firstSession || !(visit?.reviewVersion>=261 || visit?.safetyHandoff261))return session;
  const disclosure=session.turns.findIndex(turn=>turn.id===childDisclosure);
  if(disclosure<0)return session;
  return {...session,safetyHandoff261:true,turns:[...session.turns.slice(0,disclosure+1),checkSafety,handoff]};
}

export function resumeSafety261(visit){
  if(!visit || visit.complete || visit.simulated || visit.reviewVersion>=261 || visit.safetyHandoff261)return false;
  // Keep the recorded options, notes and copy revision from the old room.
  // Resume immediately after the last contiguous valid decision, even from an old wrap screen.
  visit.safetyHandoff261=true;
  const sequence=[firstSession+"-T01",firstSession+"-T02",childDisclosure];
  const missing=sequence.findIndex(id=>!visit.picks?.[id]);
  visit.cursor=Math.min(visit.cursor??0,missing<0?sequence.length:missing);
  return true;
}

export function childSafetyPending(file){
  const first=file?.visits?.[0];
  return !!first && !first.simulated && !!first.picks?.[childDisclosure];
}

export function scheduledAfterSafety(slots,file){
  if(!childSafetyPending(file))return slots;
  return slots.filter(slot=>slot.caseId!=="CP-25" || slot.v===0 || file.visits[slot.v]?.complete);
}
