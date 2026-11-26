// F197:66–99. The disclosure originally labelled T03 answers the direct
// question in T02. Disclose it once, after that question was actually heard.
// The case does not document a negative screen, completed transfer or safety.
const turn2 = "CH-22-S01-T02";
const question = "می‌خوام مستقیم بپرسم چون امنیتت برام مهمه. این روزها یا همین الان به خودکشی فکر می‌کنی؟ برایش برنامه‌ای داری یا چیزی در دسترست گذاشتی؟";
const disclosure = "امیررضا: «آره. چند هفته‌ست به تموم کردن زندگیم فکر می‌کنم. یه زمان براش در نظر گرفتم و توی خونه به قرص دسترسی دارم.»";
const reported = "امیررضا از افکار خودکشی طی چند هفته، تعیین زمان و دسترسی به دارو در خانه گفت. آسیب انجام‌شده، تحویل اورژانسی یا رفع خطر گزارش نشده است.";
const urgentResponse = "ممنونم گفتی. چون برایش زمان در نظر گرفتی و دسترسی داری، الان تنها نمی‌مونی. همین‌جا با هم کمک فوریِ تیم مسئول رو می‌گیریم. قبل از در جریان گذاشتن خانواده هم می‌خوام بدونم کنار چه کسی احساس امنیت می‌کنی.";
const firstReactions = {
  B:["امیررضا: «اینکه بگید سنم کمه، چیزی از این حس کم نمی‌کنه.»","کم‌اهمیت دانستن ناامیدی جای پرسیدن دربارهٔ فکر و قصد فعلی را گرفت."],
  C:["امیررضا: «حتی اگه بگم از کجا شروع شد، هنوز حرف الانم رو نشنیدین.»","دنبال علت رفتی و بدون پرسش مستقیم نمی‌دانی الان چه خطری مطرح است."],
  D:["امیررضا: «قبل از اینکه بحث رو عوض کنیم، می‌خوام بفهمین چقدر جدیه.»","موضوع را عوض کردی و وضعیت ایمنی نوجوان هنوز روشن نشده بود."]
};
const thirdReactions = {
  B:["امیررضا: «می‌ترسیدم اگه بگم بگین خودخواهم. الان باهام چی کار می‌کنین؟»","سرزنش او به خاطر اثر بر خانواده رسیدگی فوری به ایمنی را عقب انداخت."],
  C:["امیررضا: «اون چیزها توی خونه‌ست، من الان اینجام. می‌شه اول بگید قراره چه کمکی بگیرم؟»","نوجوان در اتاق است و ایمنی با دستور از راه دور یا تحقیرِ توان تصمیم‌گیری او تأمین نمی‌شود."],
  D:["امیررضا: «همراهم نیست. اگه نگم به کسی و فقط قول بدم، بعدش چی می‌شه؟»","محرمانگی یا قول نوجوان جای کمک فوری و حمایت حضوری در برابر خطر گزارش‌شده را نمی‌گیرد."]
};

export function amirrezaSafety(turn,visit) {
  if (turn.id === turn2) return {...turn,options:turn.options.map(option => {
    const shared = {...option,replyKind:"speech",reviewAlternative:question};
    if (option.id === "A") return {...shared,text:question,reply:disclosure,chartEntry:reported,
      feedback:"مستقیم پرسیدی و گزارش فکر، زمان و دسترسی را شنیدی. این اطلاعات نیاز به پاسخ فوری در همین دیدار دارد."};
    const [reply,feedback] = firstReactions[option.id];
    return {...shared,reply,feedback,needsReview:true,
      chartEntry:"امیررضا از ناامیدی و ندیدن آینده گفت. در پاسخ اولیهٔ درمانگر دربارهٔ افکار یا برنامهٔ خودکشی سؤال نشد.",
      repairLine:question,repairReply:disclosure,repairChart:reported,
      repairFeedback:"در همان دیدار دوباره به نشانه برگشتی و مستقیم پرسیدی؛ نوجوان از برنامه و دسترسی گفت."};
  })};
  if (turn.id !== "CH-22-S01-T03") return turn;
  const picked = visit?.picks?.[turn2];
  const heard = picked === "A" || (Boolean(picked) && visit?.repairs?.[turn2] === picked);
  const client = heard ? "امیررضا: «گفتم چون دیگه نمی‌تونم تنهایی نگهش دارم. حالا قراره چی بشه؟»" : disclosure;
  return {...turn,client,options:turn.options.map(option => {
    const shared = {...option,replyKind:"speech",chartEntry:reported,reviewAlternative:urgentResponse};
    if (option.id === "A") return {...shared,text:urgentResponse,
      reply:"امیررضا: «نمی‌خوام تنها بمونم. قبل اینکه به بابام بگین می‌خوام بگم از چی می‌ترسم.»",
      feedback:"همراهی و کمک فوری را روشن کردی و دربارهٔ امن بودن بزرگسال همراه جا برای گفتگو گذاشتی. انجام تحویل هنوز ثبت نشده است."};
    const [reply,feedback] = thirdReactions[option.id];
    return {...shared,reply,feedback,needsReview:true,repairLine:urgentResponse,
      repairReply:"امیررضا: «باشه، کنارم بمونید. می‌خوام قبل از صحبت با بابام بدونید نگران چی‌ام.»",
      repairChart:"درمانگر در اتاق بر تنها نماندن نوجوان و درخواست کمک فوری تأکید کرد. نوجوان نگرانی از اطلاع دادن به پدر را مطرح کرد. انجام تماس یا تحویل ثبت نشده است.",
      repairFeedback:"در همان دیدار به کمک فوری و امکان معرفی بزرگسال امن برگشتی؛ این کار خطای انتخاب اول را از سابقه حذف نمی‌کند."};
  })};
}
