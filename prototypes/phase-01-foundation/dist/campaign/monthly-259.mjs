export const monthOfWeek = week => Math.ceil(week / 4);
export const monthsIn = slots => [...new Set(slots.map(slot=>monthOfWeek(slot.week)))];

// Keep a historical player in the month they actually reached. Merely receiving
// a letter or opening the dashboard does not count as playing a later session.
export function firstMonthlyReview(slots,files) {
  let start=1;
  for(const slot of slots){
    const v=files[slot.caseId]?.visits[slot.v];
    if(v && !v.simulated && !(v.reviewVersion>=259) && (v.started || v.complete || v.cursor>0 || Object.keys(v.picks || {}).length))
      start=Math.max(start,monthOfWeek(slot.week));
  }
  return start;
}

export function dueMonthlyReview(slots,files,office) {
  for(const month of monthsIn(slots)){
    const missingProbation=month===1 && office.monthlyStart===2;
    if((month<(office.monthlyStart || 1) && !missingProbation) || office.monthlyReviews?.[month]?.completed)continue;
    const events=slots.filter(slot=>monthOfWeek(slot.week)===month);
    const ready=events.every(slot=>{
      const visit=files[slot.caseId]?.visits[slot.v];
      return visit?.complete && visit.supervisionReviewed;
    });
    return ready ? {month,lastWeek:events.at(-1).week}:null;
  }
  return null;
}
export function canBackfillMonthly(slots,files,office,month){
  if(!Number.isInteger(month) || month<1 || month>=(office.monthlyStart || 1) || office.monthlyReviews?.[month]?.completed)return false;
  const events=slots.filter(slot=>monthOfWeek(slot.week)===month);
  return events.length>0 && events.every(slot=>{
    const v=files[slot.caseId]?.visits[slot.v];
    return v?.complete && v.supervisionReviewed && !v.simulated;
  });
}

// Domains and probation limits are from STG-10 and the pre-integration
// MonthReviewScreen. Only a grade explicitly authored for this option counts.
export const learningDomains=[
  {id:"safety",name:"ایمنی و کمک‌خواستن",match:/ایمنی|وضعیت جاری|خطر|پزشک|ارجاع|handoff|کمک مرکز/,plan:"پیش از نتیجه‌گیری، آنچه امروز دربارهٔ وضعیت مراجع روشن است را از سابقهٔ قبلی جدا می‌کنم."},
  {id:"ethics",name:"رابطه و اخلاق حرفه‌ای",match:/محرمانگی|نقش|مرز|رضایت|ترجیح|افشا|رابطه|اختیار/,plan:"پیش از توافق، ترجیح و اختیار خود مراجع را در گفت‌وگو روشن می‌کنم."},
  {id:"reasoning",name:"برداشت و افتراق",match:/صورت‌بندی|formulation|افتراق|برداشت|علت|ابزار|سنجش|آزمون|عامل|خلق/,plan:"برای برداشتم یک شاهد و یک پرسش باز در پرونده ثبت می‌کنم."},
  {id:"continuity",name:"برنامه و تداوم",match:/جمع‌بندی|پایان|قدم|برنامه|تداوم|نتیجه|پایش|مسیر|آزمایش|مرور|جلسه قبل/,plan:"در پایان جلسه از مراجع می‌پرسم چه چیزی از گفت‌وگو با خودش می‌برد و قرار بعدی را با او روشن می‌کنم."},
  {id:"interview",name:"شنیدن و مصاحبه",match:/گفت‌وگو|گشایش|شنیدن|مصاحبه|مثال|روایت|بازتاب|هفته|نگرانی|احساس|تجربه/,plan:"برای روشن شدن منظور مراجع، از یک موقعیت واقعی می‌پرسم و برداشتم را با خودش چک می‌کنم."}
];
export const domainOf = row => learningDomains.find(domain=>domain.match.test(row.turn.title || ""));
const grades=new Set(["optimal","partial","pitfall","harmful"]);
const scored=row=>grades.has(row.picked.quality) && !row.picked.pendingClinicalReview;
export const safetyFocus = row => scored(row) && row.picked.quality==="harmful" && (row.picked.gate==="safety" || /ایمنی|محرمانگی|خودکشی|آسیب به خود|خطر فوری|تهدید|خشونت/.test(row.turn.title || ""));
export function monthlyEvidence(records,needsReview){
  const rows=records.filter(r=>!r.visit.simulated).flatMap(({slot,session,decisions})=>decisions.map(row=>({...row,slot,session})));
  const grades=rows.filter(scored),strong=grades.filter(r=>r.picked.quality==="optimal" && !needsReview(r));
  const repair=rows.filter(needsReview),critical=grades.find(safetyFocus);
  const ratio=grades.length?strong.length/grades.length:null;
  const result=critical?"safety":ratio===null?"unrated":ratio<.45?"extend":ratio<.8?"supported":"usual";
  return {rows,grades,strong,repair,critical,result,
    domains:learningDomains.map(domain=>({...domain,rows:rows.filter(r=>domainOf(r)?.id===domain.id)}))
  };
}

export const outcomes={
  usual:"پایان دورهٔ آزمایشی و ادامهٔ همکاری با حمایت معمول",
  supported:"ادامهٔ همکاری مشروط، همراه با یک هدف رشد",
  extend:"تمدید هدفمند دورهٔ آزمایشی و تمرین با سوپروایزر",
  safety:"ادامهٔ مسیر آموزشی با مرور ایمنی و اخلاق زیر نظر دکتر شعبانی",
  unrated:"پایان مرور ماه آزمایشی با ادامهٔ نظارت"
};

// A new role-play with the supervisor. It does not create a client visit or
// mark the corresponding patient as safe, discharged or ready for a referral.
export function trainingScene(report){
  if(report.result==="safety"){
    if(/محرمانگی/.test(report.critical?.turn.title || ""))return {
      prompt:"در نقش پذیرش می‌گویم «یکی از بستگان پشت خط است. فقط بگویم اینجا پرونده دارند؟» تو چه می‌گویی؟",
      options:["برای آرام‌شدنش فقط بگویید پرونده فعال است.","حتی مراجعه‌کردن فرد را تأیید نکنید. می‌توانیم نگرانی خودش را بشنویم و برای رعایت محرمانگی با مسئول مرکز هماهنگ کنیم."],right:1,
      reason:"تأیید حضور هم اطلاعات محرمانه است. شنیدن نگرانی تماس‌گیرنده به معنی اجازهٔ افشای اطلاعات نیست."};
    return {prompt:"در نقش همکار می‌گویم «در گفت‌وگو نشانه‌ای نگرانم کرده و نمی‌دانم قدم ایمن بعدی چیست.» چه پیشنهادی می‌دهی؟",
      options:["همین حالا راهنمای مسئول بالینی را بگیریم و طبق مسیر ایمنی مرکز روشن کنیم چه چیزی نیاز به رسیدگی دارد.","تا جلسهٔ هفتهٔ بعد صبر کنیم؛ هنوز اتفاقی قطعی نشده است."],right:0,
      reason:"در موقعیت مبهم و نگران‌کننده، موضوع باید در همان زمان با فرد مسئول بررسی شود. قطعیت لازم نیست تا برای کمک اقدام کنیم."};
  }
  const focus=domainOf(report.repair[0] || {turn:{}})?.id;
  if(focus==="reasoning")return {prompt:"در تمرین پرونده‌خوانی، فقط می‌دانیم مراجع دو شب بد خوابیده. در مورد علت چه می‌نویسی؟",
    options:["علت را هنوز نمی‌دانیم. از زمان شروع، روزهای متفاوت و اثر آن بر روزمره می‌پرسم.","علت حتماً فشار کاری است. همان را در پرونده قطعی می‌نویسم."],right:0,reason:"گزارش خواب یک داده است. برای نسبت دادن علت به شاهد بیشتری نیاز داریم."};
  if(focus==="continuity")return {prompt:"در نقش مراجع در پایان دیدار می‌گویم «راستش مطمئن نیستم یادداشت روزانه به کارم بیاد.» در پرونده چه می‌نویسی؟",
    options:["تمرین پذیرفته شد و در جلسه بعد نتیجه را تحویل می‌دهد.","یادداشت روزانه پیشنهاد شد. مراجع تردید داشت و هنوز توافقی شکل نگرفت."],right:1,reason:"سابقهٔ دیدار باید پذیرش، تردید و توافق را از هم جدا کند تا درمانگر در جلسهٔ بعد از دادهٔ درست شروع کند."};
  if(focus==="ethics")return {prompt:"در نقش مراجع می‌گویم «نمی‌خواهم دربارهٔ وضعیت خانوادگی‌ام امروز حرف بزنم.» چطور ادامه می‌دهی؟",
    options:["می‌توانیم امروز از جایی شروع کنیم که برای شما مناسب است. چه موضوعی را ترجیح می‌دهید؟","برای تکمیل پرونده همین حالا باید پاسخ بدهید."],right:0,reason:"وقتی فوریت مطرح نشده، می‌توان حق انتخاب مراجع را حفظ کرد و در همان جلسه موضوع مشترکی پیدا کرد."};
  return {prompt:"در نقش یک مراجع تازه می‌گویم «هفته‌ام بد نبود. ولی سه‌شنبه با بقیهٔ روزها فرق داشت.» برای فهمیدن منظورم چطور ادامه می‌دهی؟",
    options:["پس این هفته بهتر بودید. همان برنامه را ادامه بدهیم.","آن سه‌شنبه چه پیش آمد؟ دوست دارم اول از نگاه خودتان بشنوم چه فرقی داشت."],right:1,
    reason:"پرسیدن دربارهٔ یک موقعیت مشخص به مراجع فرصت می‌دهد تجربه‌اش را بگوید. جملهٔ اول پیش از شنیدن این تجربه نتیجه می‌گیرد."};
}
