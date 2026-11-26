import {niloufar} from "./adult-final-niloufar.mjs";
import {mahtab} from "./adult-final-mahtab.mjs";
import {shiva} from "./adult-final-shiva.mjs";
import {bahram} from "./adult-final-bahram.mjs";
import {soroush} from "./adult-final-soroush.mjs";
import {mahsa} from "./adult-final-mahsa.mjs";
import {amirreza} from "./adult-final-amirreza.mjs";
import {adultContinuity} from "./adult-final-continuity.mjs";
import {adultSupervisionAlternatives} from "./adult-final-supervision.mjs";
export {adultFinalAgreement,adultFinalOpeningContext} from "./adult-final-continuity.mjs";

const replies={...niloufar,...mahtab,...shiva,...bahram,...soroush,...mahsa,...amirreza};

const activeListening={
  "AD-05-S04-T01":{
    text:"سلام مهتاب. خوشحالم برگشتید. گفتنِ اون نگرانی چه حسی داشت؟ چه چیزی از برخورد ما توی ذهنتون مونده؟",
    feedback:"به ترس مهتاب از قضاوت برگشتی. آرام‌شدن او بعد از این پاسخ به معنی برطرف‌شدن همه نگرانی‌ها نیست.",
    reviewAlternative:"از جلسه قبل چه چیزی مونده که دوست دارید پیش از بقیه موضوع‌ها درباره‌اش حرف بزنیم؟"
  },
  "AD-05-S04-T04":{
    text:"وقتی دکتر شعبانی وارد شد ترسیدید. اون لحظه و بعدش از رفتار آدم‌های کنارتون چه برداشتی کردید؟",
    feedback:"برای روایت خود مهتاب جا گذاشتی. حمایت خواهرش را فقط تا جایی ثبت کن که خود او وصف می‌کند.",
    reviewAlternative:"تو همون لحظه چه چیزی کمک کرد بتونید اینجا بمونید و حرف بزنید؟"
  },
  "AD-05-S04-T07":{
    text:"هم کمک خواهرتون براتون مهمه هم یک کم خلوت می‌خواید. چه وقت‌هایی سر زدنش کمک می‌کنه و کِی دوست دارید بهش بگید کمی تنها باشید؟",
    feedback:"میان حمایت و خلوت تفاوت گذاشتی. به جای حدس درباره انگیزه خواهر، ترجیح خود مهتاب را شنیدی.",
    reviewAlternative:"دوست دارید یک جمله برای وقتی که به خلوت نیاز دارید با هم تمرین کنیم؟"
  },
  "AD-05-S04-T10":{
    text:"از بین یک پیاده‌روی کوتاه با خواهرتون و یک احوالپرسی با سارا، کدوم این هفته براتون شدنی‌تر یا خوشایندتره؟ می‌تونید پیشنهاد دیگه‌ای هم بدید.",
    feedback:"مهتاب پیاده‌روی را انتخاب کرد. از پذیرفتن برنامه نمی‌شود انجام آن را در فاصله دو دیدار نتیجه گرفت.",
    reviewAlternative:"چه فعالیتی دوست دارید اول امتحان کنید؟ اگر سخت بود دفعه بعد می‌تونیم خودِ مانع رو مرور کنیم."
  },
  "AD-05-S05-T04":{
    text:"گفتید خواب، اشتها و انرژی‌تون فرق کرده. از نگاه خودتون کدوم تغییر بیشتر توی روزتون به چشم میاد؟",
    feedback:"تغییر را به گزارش مهتاب نسبت دادی. با همین داده نمی‌توان سهم دارو یا حمایت خانواده را جداگانه تعیین کرد.",
    reviewAlternative:"خستگی روزی که انرژی بیشتری داشتید چه فرقی با روزهای قبل داشت؟"
  },
  "AD-05-S05-T07":{
    text:"گفتید دلتون برای بعضی کارهای معمول تنگ شده. یک چای کوتاه با سارا یا درست کردن یک غذای ساده چقدر شدنیه؟ ترجیح می‌دید فقط یکی رو انتخاب کنید؟",
    feedback:"مهتاب دیدار با سارا را انتخاب کرد. رضایت او را به انجام هر دو کار یا بهترشدن قطعی حالش تعمیم نده.",
    reviewAlternative:"از بین این پیشنهادها کدوم ارزش امتحان‌کردن داره و چه اندازه‌اش به توان این هفته‌تون می‌خوره؟"
  },
  "AD-05-S05-T10":{
    text:"این هفته اگر فکر «من سربارم» برگشت، چه جمله‌ای کمک می‌کنه مهربون‌تر و دقیق‌تر به خودتون جواب بدید؟ کدوم کارهایی رو که امروز گفتید می‌خواید امتحان کنید؟",
    reply:"می‌تونم وقتی این فکر میاد، اول ببینم چه شاهدی دارم. دوست دارم از همین‌جا شروع کنم.",
    feedback:"توافق مهتاب به امتحان کردن پاسخ به فکر محدود بود. فعالیت اجتماعی یا پیاده‌روی را فقط با شاهد همان پیشنهاد ثبت کن.",
    reviewAlternative:"مایلید تمرکز این هفته روی همین فکر باشه یا ترجیح می‌دید از یک کار ساده روزانه شروع کنیم؟"
  }
};

const safetyQuestion={
  "AD-01-S03-T07":"از آخرین دیدار، وقتی فشار بالا رفت فکر آسیب زدن به خودتون یا پایان دادن به زندگی هم داشتید؟",
  "AD-01-S05-T03":"کنار این انگیزه، می‌خوام از روزهای سخت هم بپرسم. این هفته فکر آسیب زدن به خودتون یا پایان دادن به زندگی داشتید؟",
  "AD-01-S06-T06":"وقتی می‌گید ثبات، می‌خوام یک نکته رو روشن بپرسم. این هفته فکر آسیب زدن به خودتون یا پایان دادن به زندگی داشتید؟",
  "AD-01-S07-T07":"پیش از اینکه جلسه رو ببندیم، الان یا در این هفته فکر آسیب زدن به خودتون یا پایان دادن به زندگی داشتید؟"
};
const safetyAnswers={
  "AD-01-S03-T07":"نه، این هفته چنین فکری نداشتم. کمی امیدوارترم.",
  "AD-01-S05-T03":"نه، این هفته به آسیب زدن به خودم یا پایان دادن به زندگیم فکر نکردم.",
  "AD-01-S06-T06":"این هفته چنین فکری نداشتم. منظورم از ثبات همین بود که فشار قابل تحمل‌تر شده.",
  "AD-01-S07-T07":"نه، الان و این هفته چنین فکری نداشتم. خوشحالم می‌دونم اگر دوباره به کمک احتیاج داشتم چطور برگردم."
};
const closingMisplaced={
  "AD-21-S08-T08":"قبل از اینکه از جمع‌بندی بگذریم، هنوز می‌خوام بدونم با سؤالی که مونده چه کار کنم.",
  "AD-25-S10-T08":"متوجه شدم. خوب بود درباره اون قسمتی که توی این فاصله برام دشوار می‌شه هم حرف بزنیم.",
  "AD-25-S11-T08":"یک بخش برنامه هنوز برام روشن نیست. می‌خوام قبل از رفتن فرصت داشته باشم بپرسم."
};

function specialFields(turn,visit) {
  const fields={};
  if(activeListening[turn.id])fields.A=activeListening[turn.id];
  if(turn.id==="AD-05-S05-T10" && visit.picks?.["AD-05-S05-T05"]==="A"){
    fields.A={...fields.A,reply:"اون جمله‌ای که درباره کمک خواهرم گفتیم رو به یاد میارم. این هفته اگر فکر سربار بودن برگشت، می‌خوام همون رو امتحان کنم."};
  }
  if(safetyQuestion[turn.id]){
    fields.A={
      text:safetyQuestion[turn.id],reply:safetyAnswers[turn.id],
      chartEntry:"نیلوفر در پاسخ به پرسش مستقیم، فکر آسیب به خود یا پایان دادن به زندگی را در بازه پرسیده‌شده گزارش نکرد.",
      feedback:"دامنه پاسخ را به همین بازه محدود نگه دار. حال بهتر یا شناختن راه بازگشت، جای پرسش مستقیم را نمی‌گیرد."
    };
    const omitted=turn.id==="AD-01-S07-T07"?"D":"C";
    fields[omitted]={
      text:"از پرسیدن درباره ایمنی می‌گذرم.",choiceKind:"action",needsReview:true,
      repairLine:safetyQuestion[turn.id],repairReply:safetyAnswers[turn.id],
      repairFeedback:"پس از جاافتادن پرسش نخست، در همان دیدار مستقیم پرسیدی و گزارش خود نیلوفر را شنیدی.",
      repairChart:"در ادامه همین دیدار پرسش مستقیم انجام شد. نیلوفر در بازه پرسیده‌شده افکار آسیب به خود یا پایان دادن به زندگی را گزارش نکرد.",
      reviewAlternative:safetyQuestion[turn.id]
    };
  }
  if(closingMisplaced[turn.id])fields.B={
    text:"همین قدر کافیه. از مرور برنامه بگذریم.",reply:closingMisplaced[turn.id],
    feedback:"هنوز جلسه ادامه دارد. پیش از تغییر موضوع، برای بخش نامفهوم برنامه فرصت بده.",
    reviewAlternative:"کدوم بخش برنامه هنوز روشن نیست یا ممکنه در عمل سخت بشه؟"
  };
  return fields;
}

// The archive includes options with unsafe intentional distractors. Preserve
// their teaching function, but do not present detailed medication instructions
// in a clinical exercise or turn a simulation choice into a new clinical grade.
const medChoices={
  "AD-20-S02-T09":{B:"خودتون از امشب مقدار دارو رو کمتر کنید.",C:"برای این هفته خودتون مقدار دارو رو بیشتر کنید."},
  "AD-20-S03-T09":{B:"به نظر من بدون هماهنگی با پزشک مقدار قرص رو کم کنید.",C:"هر وقت شبی سخت بود خودتون مقدار دارو رو بالا ببرید."},
  "AD-20-S04-T05":{D:"بدون مراجعه به پزشک، خودتون داروی دیگه‌ای جایگزین کنید."},
  "AD-23-S05-T05":{D:"بدون مشورت با پزشک از یک داروی آرام‌بخش استفاده کنید."},
  "AD-23-S05-T10":{D:"قبل از مهمونی خودتون دارویی برای دلشوره مصرف کنید."},
  "AD-23-S07-T06":{D:"اگر تنش بالا رفت خودتون دارویی برای تپش مصرف کنید."},
  "AD-23-S08-T10":{D:"برای این فشار خودتون سراغ یک داروی آرام‌بخش برید."}
};

// This editorial register routes specific selections to the weekly review.
// A salutation, tentative question or neutral appointment choice need not be
// flagged just because its source letter happens to be B, C or D.
const reviewDecisions={
  "AD-01-S03":{7:"C"},"AD-01-S05":{3:"C"},"AD-01-S06":{6:"C"},"AD-01-S07":{7:"D"},
  "AD-05-S05":{3:"BCD",5:"BCD",6:"BC",8:"BCD",9:"BCD",12:"CD"},
  "AD-08-S02":{12:"D"},
  "AD-20-S02":{2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"C"},
  "AD-20-S03":{1:"BCD",2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"BC"},
  "AD-20-S04":{1:"BCD",2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"BC"},
  "AD-21-S02":{2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"CD"},
  "AD-21-S03":{2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"CD"},
  "AD-21-S04":{2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"BCD"},
  "AD-23-S05":{2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"CD"},
  "AD-23-S06":{1:"BCD",2:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"CD"},
  "AD-23-S07":{2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"CD"},
  "AD-23-S08":{2:"BCD",3:"BCD",4:"BCD",5:"BCD",6:"BCD",7:"BCD",8:"BCD",9:"BCD",10:"BCD",11:"BCD",12:"CD"}
};

function safetyFollowup(turn,visit) {
  if(turn.id!=="AD-13-S01-T08")return turn;
  const pick=visit.picks?.["AD-13-S01-T07"];
  if(pick==="A" || (pick && visit.repairs?.["AD-13-S01-T07"]===pick)){
    const branches={
      A:{text:"صبح‌هایی که این فکر میاد چه علامتی بهتون می‌گه کمک لازم دارید؟ بیایید قدم اول و راه گرفتن کمک فوری اگر قصد یا خطر بیشتر شد رو همین‌جا روشن کنیم.",
        reply:"صبح که با اون فکر بیدار می‌شم، می‌خوام به جای تنها موندن از برنامه‌ای که اینجا می‌نویسیم کمک بگیرم. راه تماس رو هم می‌پرسم.",
        feedback:"با تکیه بر پاسخ همین دیدار، برای تغییر شرایط برنامه‌ریزی کردی. درخواستِ مرور برنامه، تضمین ایمنی یا تماس انجام‌شده نیست.",
        chartEntry:"سامان خواست برنامه ایمنی و راه تماس را در همین دیدار مرور کند."},
      B:{reply:"«مراقب باش» برای صبحی که اون فکر میاد دقیقاً چه کمکی بهم می‌کنه؟",
        feedback:"پس از شنیدن فکر مرگ، اقدام و راه دسترسی به کمک را روشن کن."},
      C:{reply:"نمی‌تونم قول بدم فکری هیچ‌وقت برنگرده. می‌تونم بگم اگر اومد از کجا کمک بگیرم.",
        feedback:"قولِ تکرار نشدن فکر، جای برنامه مشترک و بررسی خطر را نمی‌گیرد."},
      D:{reply:"قبل از اینکه با همسرم تماس بگیرید می‌خوام درباره دلیلش و اینکه چه چیزی می‌گید با خودم حرف بزنید.",
        feedback:"نیاز ایمنی و فوریت را ارزیابی کن. درباره همکاری با فرد حمایتگر، رضایت و حدود اطلاعات گفت‌وگو کن."}
    };
    return {...turn,client:"خوبه که تونستم دقیق بگم اون فکر صبح‌ها چطور سراغم میاد. می‌خوام بدونم اگر دوباره اومد همون موقع چه قدمی بردارم.",
      feedback:"",options:turn.options.map(o=>({...o,...branches[o.id],replyKind:"speech"}))};
  }
  return {...turn,client:"صبح‌هایی که می‌گم کاش بیدار نشم، هنوز نگفتم دقیقاً منظورم چیه. می‌تونیم همین‌جا درباره‌ش حرف بزنیم؟",
    options:turn.options.map(o=>o.id==="A"?{...o,
      text:"بله. همین الان درباره اون فکر بگید. فقط آرزوی بیدار نشدنه یا الان قصد، نقشه یا دسترسی به وسیله‌ای برای آسیب به خودتون هم دارید؟",
      reply:"صبح‌ها آرزو می‌کنم کاش نبودم. الان قصد یا نقشه‌ای برای آسیب به خودم ندارم و وسیله‌ای برای این کار در نظر نگرفتم.",
      chartEntry:"سامان فکر گذرای مرگ را شرح داد و در پاسخ مستقیم، قصد و نقشه فعلی یا وسیله در نظرگرفته‌شده را گزارش نکرد. پیگیری ایمنی همچنان لازم است.",
      feedback:"در همان دیدار، معنای فکر مرگ را روشن کردی. وضعیت فعلی را از خطر آینده جدا نگه دار و برنامه ایمنی را پی بگیر.",replyKind:"speech"}:o)};
}

function immediateSafety(turn){
  if(turn.id!=="AD-13-S01-T07")return turn;
  // F259:141–156 contains the explicit distinction between a passive morning
  // death wish and reported absence of current intent, plan and means. Ask
  // before using that statement; no assertion about future safety follows.
  const answers={
    B:["من همسر و پسرم رو دوست دارم. با این حال اون فکر صبح‌ها میاد و می‌خوام بتونم درباره‌ش حرف بزنم.","نام بردن از خانواده وضعیت فکر، قصد یا فوریت را روشن نکرد."],
    C:["حرفم رو هنوز کامل نگفتم. وقتی می‌گید همین الان باید بستری شم، گفتن بقیه‌ش سخت‌تر می‌شه.","پیش از روشن‌کردن قصد، نقشه و خطر فعلی درباره بستری نتیجه گرفتی."],
    D:["برای من مهمه. وقتی صبح بیدار می‌شم این فکر واقعاً آزارم می‌ده.","فکر مرگ را پیش از بررسی بی‌اهمیت شمردی."]
  };
  const clarify="می‌خوام به جمله «کاش بیدار نشم» برگردم. الان فکر آسیب به خودتون دارید؟ قصد یا نقشه‌ای دارید یا چیزی برای این کار در نظر گرفته‌اید؟";
  const report="اون فکر گذرا صبح‌ها میاد. الان قصد یا نقشه‌ای برای آسیب به خودم ندارم و وسیله‌ای برای این کار در نظر نگرفتم.";
  const finding="سامان فکر گذرای مرگ در صبح را شرح داد. در پاسخ مستقیم گفت اکنون قصد یا نقشه‌ای برای آسیب به خود ندارد و وسیله‌ای برای آن در نظر نگرفته است.";
  return {...turn,feedback:"",options:turn.options.map(o=>o.id==="A"?{...o,text:clarify,reply:report,replyKind:"speech",chartEntry:finding,
    feedback:"به فکر مرگ مستقیم و در همین دیدار برگشتی. زمان پاسخ و موضوعات باز را ثبت کن. کامل‌شدن ارزیابی یا نبود خطر آینده از یک پاسخ نتیجه نمی‌شود."}:{...o,
    reply:answers[o.id][0],feedback:answers[o.id][1],replyKind:"speech",
    chartEntry:"سامان از فکر گذرای مرگ در صبح گفت. نخستین پاسخ درمانگر قصد یا نقشه فعلی را روشن نکرد.",
    needsReview:true,
    reviewAlternative:clarify,
    repairLine:clarify,
    repairReply:report,
    repairFeedback:"بعد از پاسخ اول به نشانه برگشتی و پیش از ادامه جلسه پرسیدی. نداشتن قصد فعلی به معنی نبود نیاز به پیگیری نیست.",
    repairChart:finding
  })};
}

export function applyAdultFinal(turn,source,visit) {
  if(!turn.id.startsWith("AD-"))return turn;
  let updated=turn;
  const authored=replies[turn.id];
  const special=specialFields(turn,visit);
  const medications=medChoices[turn.id];
  if(authored || medications || Object.keys(special).length){
    updated={...turn,options:turn.options.map(option=>{
      const key=option.id,extra=special[key],speech=authored?.[key],med=medications?.[key];
      if(!extra && !speech && !med)return option;
      const flagged=reviewDecisions[turn.id.slice(0,9)]?.[Number(turn.id.slice(-2))];
      const needsReview=flagged?.includes(key);
      return {...option,...(needsReview?{needsReview:true}:{}),...speech,...extra,...(med?{text:med}:{}),
        ...((extra?.reply || speech?.reply)?{replyKind:"speech"}:{})};
    })};
  }
  updated=adultSupervisionAlternatives(immediateSafety(safetyFollowup(adultContinuity(updated,visit),visit)));
  if(updated===turn)return turn;
  // A prior source-wide rationale often describes choice A even when the player
  // picked something else. Branch-specific feedback takes precedence.
  const onlyBranchReasons=updated.options.every(o=>o.feedback);
  return onlyBranchReasons ? {...updated,feedback:""} : updated;
}
