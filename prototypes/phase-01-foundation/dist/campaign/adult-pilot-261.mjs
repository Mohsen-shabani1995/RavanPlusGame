// The opening asks for the patient's account. The subsequent question and
// chart can use that account only after it was actually heard.
const rahaOpening="AD-03-S02-T01";
const rahaReview="AD-03-S02-T03";
const kianOpening="AD-04-S02-T01";
const kianFollowup="AD-04-S02-T03";
const askRaha="raha-ask-about-note";
const askKian="kian-ask-about-followup";

const rahaReports={
  done:{
    reply:"همون یک بار رو نوشتم. نوشته‌م همراهمه؛ پشت در بودم، شک کردم و برگشتم.",
    chart:"رها گفت یک نمونه از وارسی در را نوشته و یادداشت را همراه آورده است.",
    cue:"توی یادداشتم نوشتم که چند قدم از در دور شده بودم. چیزی که ننوشتم اینه که اون لحظه با خودم چی گفتم.",
    ask:"همون چند قدم رو توی نوشته‌تون پیدا کنیم؟ وقتی خواستید برگردید، چه فکری از ذهنتون گذشت؟",
    answer:"فکر کردم شاید صدای قفل مال در همسایه بوده. با اینکه کلید توی دستم بود، برگشتم در رو کشیدم.",
    feedback:"از یک یادداشت معین شروع کردی و اجازه دادی رها فکر همان لحظه را به آن اضافه کند.",
    finding:"رها در نمونهٔ ثبت‌شده، شک به صدای قفل را پیش از برگشتن به در توصیف کرد."
  },
  partial:{
    reply:"سه‌شنبه وقتی برگشتم قفل در رو چک کنم، فقط نوشتم «برگشتم». برای کار دیرم شده بود و بقیه‌ش موند.",
    chart:"رها گفت سه‌شنبه برگشتن به در را نوشته و فرصت نکرده بقیهٔ آن نمونه را ثبت کند.",
    cue:"از سه‌شنبه توی نوشته‌م فقط همون «برگشتم» مونده. از در که چند قدم دور شدم، شک دوباره اومد.",
    ask:"همون یک کلمه برای شروع کافیه. کدوم قسمتِ اون لحظه توی نوشته جا مونده و هنوز یادتونه؟",
    answer:"اینکه وقتی در رو دوباره کشیدم چند لحظه خیالم راحت شد. به پله‌ها که رسیدم باز شک کردم.",
    feedback:"رها بخشی از قرار را انجام داده بود. پرسش تو تجربهٔ جاافتاده را روشن کرد و لازم نشد بقیهٔ هفته را حدس بزنی.",
    finding:"در نمونهٔ ناقص سه‌شنبه، رها آرامش کوتاه پس از وارسی و برگشتن شک روی پله‌ها را شرح داد."
  },
  barrier:{
    reply:"اون صبح دیرم شده بود. می‌خواستم بنویسم چی شد ولی وقتی رسیدم سر کار دیگه یادداشتش نکردم.",
    chart:"رها گفت به‌دلیل دیررسیدن، یادداشت توافق‌شده را این بار ننوشته است.",
    cue:"از اون صبح نوشته‌ای ندارم. فقط یادمه چند قدم پایین رفتم و باز برگشتم سمت در.",
    ask:"اگه برگه‌ای هم نباشه می‌شه از همون چیزی که یادتونه حرف بزنیم. اون موقع بیشتر درگیر دیر رسیدن بودید یا قفل در؟",
    answer:"هر دو. می‌دونستم دیرم شده، ولی فکرِ باز موندن در نمی‌ذاشت راهم رو ادامه بدم.",
    feedback:"مانع نوشتن را از نخواستنِ تمرین جدا کردی. خود رها توضیح داد فشار وقت و شک هم‌زمان حاضر بودند.",
    finding:"رها در روایت شفاهی‌اش از فشار دیررسیدن و نگرانی از بازماندن در گفت."
  },
  declined:{
    reply:"این بار خودم تصمیم گرفتم ننویسم. موقع نوشتن هی برمی‌گردم ببینم جمله‌م رو درست نوشتم یا نه.",
    chart:"رها گفت فعلاً نخواسته نمونه را بنویسد و خودِ نوشته را هم چندباره وارسی می‌کند.",
    cue:"ترجیح می‌دم الان برگه‌ای بین ما نباشه. می‌تونم بگم وقتی چند قدم از در دور می‌شم چی توی سرم می‌گذره.",
    ask:"باشه، برگه رو کنار می‌ذاریم. دوست دارید اینجا دربارهٔ پشت در بگید یا اول از سختیِ خودِ نوشتن حرف بزنیم؟",
    answer:"اول پشت در. وقتی دستم می‌ره سمت کلید حس می‌کنم اگه برنگردم بعداً هر اتفاقی بیفته تقصیر منه.",
    feedback:"پیشنهاد قبلی را تحمیل نکردی. رها خودش موضوع را انتخاب کرد و نگرانی از مسئولیت را توضیح داد.",
    finding:"رها گفت فعلاً گفت‌وگوی شفاهی را ترجیح می‌دهد و از احساس مسئولیت پشت در گفت."
  },
  unknown:{
    reply:"راستش الان یادم نیست اون اتفاق رو روی کاغذ آوردم یا فقط توی ذهنم مرورش کردم.",
    chart:"رها دربارهٔ نوشته‌شدن نمونه مطمئن نبود؛ انجام یا انجام‌نشدن آن روشن نشد.",
    cue:"یادم نیست چی نوشته باشم. ولی اون چند قدم که رفتم و دوباره برگشتم سمت در، یادمه.",
    ask:"پس فعلاً وضعیت یادداشت رو باز می‌ذاریم. از همون صحنه، کدوم بخش رو با اطمینان یادتونه؟",
    answer:"یادمه در رو کشیدم. تعداد دفعات رو نمی‌دونم، ولی شکم بعدش هم برگشت.",
    feedback:"بخش به‌یادمانده را از جزئیات نامعلوم جدا کردی. حدس دربارهٔ تعداد دفعات وارد پرونده نشد.",
    finding:"در روایت شفاهی، رها وارسی در و برگشتن شک را به یاد داشت؛ تعداد دفعات روشن نبود."
  }
};
const reportStates=Object.keys(rahaReports);

function hasRahaAgreement(v){
  return v.prior259Confirmed && v.priorEvidence?.turn==="AD-03-S01-T15" &&
    v.priorEvidence.pick==="A" && !!v.priorAgreement;
}

function offeredRahaReport(v){
  if(Object.hasOwn(rahaReports,v.interval) && v.interval!=="unknown")return rahaReports[v.interval];
  // The seed selects a fictional account once per visit. Asking again or
  // reloading replays the same line. It is not evidence until the patient speaks.
  return Number.isSafeInteger(v.seed) && v.seed>=0
    ? rahaReports[reportStates[v.seed%reportStates.length]] : rahaReports.unknown;
}

function appendSpeech(turn,id,text,reply,feedback,chartEntry){
  const option={id,text,reply,feedback,chartEntry,quality:null,choiceKind:"speech",replyKind:"speech"};
  return {...turn,options:[...turn.options,option]};
}

export function adultPilotDialogue261(turn,visit){
  if(turn.id===rahaOpening && hasRahaAgreement(visit)){
    const report=offeredRahaReport(visit);
    return appendSpeech(turn,askRaha,"می‌تونید راحت بگید، حتی اگه از پیشنهاد من خوشتون نیومده. اون قراری که برای نوشتن یک بارِ وارسی گذاشتیم، برای شما چطور بود؟",
      report.reply,"برای تجربهٔ واقعی رها جا گذاشتی. در یادداشت جلسه فقط همون چیزی رو ثبت کن که از خودش شنیدی.",report.chart);
  }
  if(turn.id===rahaReview && hasRahaAgreement(visit) && visit.picks?.[rahaOpening]===askRaha){
    // For saves carrying only a previous interval label, do not infer the
    // Tuesday, a quoted word, or the patient's motive from that label.
    const report=offeredRahaReport(visit);
    return appendSpeech({...turn,client:report.cue},"raha-follow-her-account",report.ask,
      report.answer,report.feedback,report.finding);
  }
  if(turn.id===kianOpening && visit.kianFollowupDiscussed){
    return appendSpeech(turn,askKian,"دفعهٔ پیش گفتید بعد از اورژانس قرار بوده با پزشک پیگیری کنید. از اون موقع تا امروز چه خبر؟",
      "هنوز برای پیگیری وقت نگرفتم. هر بار می‌خوام زنگ بزنم، می‌ترسم بگن باید بررسی دیگه‌ای انجام بدم.",
      "گزارش اورژانس مربوط به همان روز بود. با پرسیدن قدم بعدی، کیان خودش گفت هنوز وقت نگرفته و از چی می‌ترسه.",
      "به گفتهٔ کیان بعد از اورژانس هنوز برای پیگیری وقت نگرفته است. او از نگرانی هنگام تماس برای گرفتن وقت گفت.");
  }
  if(turn.id===kianFollowup && visit.kianFollowupDiscussed && visit.picks?.[kianOpening]===askKian){
    const options=turn.options.map(o=>o.id==="review-0" ? {...o,
      text:"پس هنوز وقت پیگیری نگرفتید. دربارهٔ چیزی که اورژانس همون روز گفت و سؤالی که برای مراجعهٔ بعدی دارید، چی براتون روشنه؟",
      reply:"اون روز گفتن چیز حادی پیدا نکردن. ولی هنوز می‌خوام از پزشک بپرسم اگه اون حالت برگرده چه پیگیری‌ای لازمه."}:o);
    return appendSpeech({...turn,options,client:"گفتم هنوز وقت نگرفتم؛ بیشتر از این می‌ترسم که پزشک یه چیز نگران‌کننده بگه. با این ترسم چه کار می‌تونیم بکنیم؟"},
      "kian-explore-visit-worry","همین ترس رو می‌تونیم با هم بررسی کنیم. اون لحظه که می‌خواید برای وقت زنگ بزنید، چه فکری منصرفتون می‌کنه؟",
      "با خودم می‌گم اگه بگن یه مشکلی دارم چی؟ بعد گوشی رو می‌ذارم زمین. چند دقیقه راحت می‌شم ولی بعد دوباره همون فکر میاد.",
      "به مانعی که کیان گفته بود برگشتی و اثر عقب‌انداختن تماس رو شنیدی. ارزیابی جسمی و تصمیم دربارهٔ آزمایش همچنان با پزشک است.",
      "کیان نگرانی از شنیدن خبر نگران‌کننده و آرامش کوتاه پس از عقب‌انداختن تماس با پزشک را شرح داد.");
  }
  return turn;
}
