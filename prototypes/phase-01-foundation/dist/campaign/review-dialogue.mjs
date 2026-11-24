import {companionChoices, draftReactions, reviewedScenes, rozhanOpeningTurns, rozhanReports} from "./review-dialogue-data.mjs";

// A selected exchange must support the specific agreement before its fictional outcome can be shown.
const agreements = {
  "AD-06-S03-T03": ["AD-06-S02-T11"],
  "AD-06-S04-T03": ["AD-06-S03-T11"],
  "AD-06-S07-T03": ["AD-06-S06-T09"]
};
const intervalStates = {done:"completed", partial:"partial", barrier:"not_done", declined:"declined", unknown:"unknown"};

const agendas = {
  "AD-06-S03-T03": {
    title:"موقعیت‌هایی که حرف زدن در آن‌ها سخت می‌شود",
    opening:"روژان: «پرسیدن یک سؤال برای من با ارائه دادن جلوی همه فرق داره. دلم می‌خواد از همین فرق شروع کنیم.»",
    question:"اگر دوست دارید از یکی از این موقعیت‌ها شروع کنیم. کدومش بیشتر به تجربهٔ خودتون نزدیکه؟",
    volunteered:"روژان: «از سؤال پرسیدن شروع کنیم. از ارائهٔ کامل برام راحت‌تره.»",
    a:"از هر چیزی که الان در ذهن‌تون هست شروع کنیم. کدوم موقعیت براتون راحت‌تره؟",
    b:"خب همون موقعیت‌ها رو بگید.",
    c:"بدون برگهٔ مکتوب نمی‌شه ترتیبِ سختی موقعیت‌ها رو مشخص کرد.",
    d:"چون تکلیف رو کامل نیاوردید یعنی انگیزهٔ کافی ندارید.",
    support:"به جای قضاوت دربارهٔ انگیزه، از تجربهٔ خود روژان شروع کردی و به او حق انتخاب دادی.",
    short:"پرسیدن فهرست، روشن نمی‌کند چه چیزی آن موقعیت‌ها یا خودِ نوشتن را برای روژان دشوار کرده است.",
    rigid:"وابسته کردن گفت‌وگو به برگه راه بررسی آنچه روژان به یاد می‌آورد را می‌بندد.",
    correction:"از میزان نوشتن نمی‌توان دربارهٔ انگیزهٔ روژان نتیجه گرفت. همان بخشی را که خودش گزارش کرد مرور کن.",
    states:{
      completed:["روژان سه موقعیت با دشواری متفاوت آورد.","سؤال پرسیدن راحت‌تره؛ ارائه جلوی همه از همه سخت‌تره.","سه مورد نوشتم؛ از همون‌ها بگم؟","من برگه رو همین‌جا دارم؛ فکر کردم می‌خواید درباره‌اش حرف بزنیم."],
      partial:["روژان دو مورد از سه موقعیت را نوشت.","یکی‌ش پرسیدن سؤاله، دومی نظر دادن توی جمع. دوست دارم از اولی بگم.","همون دو تایی رو که نوشتم می‌گم.","یعنی با این دوتایی که نوشتم نمی‌شه شروع کنیم؟"],
      not_done:["روژان چیزی ننوشته بود و سه موقعیت را به یاد داشت.","از بین اون سه تا، سؤال پرسیدن کم‌فشارتره.","برگه ندارم ولی می‌تونم از چیزی که یادمه بگم.","یادم هست. یعنی چون ننوشتم نمی‌شه درباره‌شون حرف بزنم؟"],
      declined:["روژان گفت نوشتن برایش اضطراب‌آور شده و آن را کنار گذاشته است.","وقتی مجبور نیستم اول بنویسم، راحت‌تر می‌تونم از سؤال پرسیدن بگم.","می‌تونم یکی رو شفاهی بگم.","پس باید قبل از اینکه دربارهٔ دلشوره‌م حرف بزنیم دوباره بنویسم؟"],
      unknown:["روژان گفت دفترش در شرکت مانده است. محتوای یادداشت بررسی نشد.","همه‌ش رو یادم نیست، ولی سؤال پرسیدن یادمه؛ از همون شروع کنیم؟","اون‌هایی رو که یادم مونده می‌تونم بگم.","دفترم شرکت مونده، ولی یکی‌شون رو یادمه."]
    }
  },
  "AD-06-S04-T03": {
    title:"تجربهٔ حرف زدن در جلسهٔ تیم",
    opening:"روژان: «توی جمعِ تیم، اینکه کی توی اتاق نشسته روی حرف زدنم اثر می‌ذاره.»",
    question:"یه موقعیت آشنا به ذهنتون میاد که حضور کسی توی جمع، تصمیم‌تون رو عوض کرده باشه؟",
    volunteered:"روژان: «بله، وقتی جمع عوض می‌شه اول حواسم می‌ره سمت اینکه بقیه چه فکری می‌کنن.»",
    a:"از همون‌جایی که یادتونه بگید. چه اتفاقی افتاد یا چه چیزی باعث شد آزمودن این کار سخت بشه؟",
    b:"خب، این هفته در مجموع خوب بود یا بد؟",
    c:"بهتره از اول تکرارش کنید تا این بار کامل انجام بشه.",
    d:"اینکه وسطش مکث کردید یعنی هنوز به اندازهٔ کافی تمرین نکردید.",
    support:"از موقعیتی که واقعاً پیش آمد پرسیدی. این کمک می‌کند تفاوت پیش‌بینی، رفتار روژان و واکنش مشاهده‌شده روشن شود.",
    short:"قضاوت کلیِ خوب یا بد، تفاوت بین فرصت، مانع و واکنش واقعی جمع را روشن نمی‌کند.",
    rigid:"قبل از پیشنهاد تکرار، بپرس کدام بخش واقعاً اتفاق افتاد و چه چیزی در موقعیت عوض شد.",
    correction:"پیش از تعبیر مکث یا ناکافی دانستن تمرین، ببین آیا روژان اصلاً مکثی گزارش کرده و چه معنایی برای خودش داشته است.",
    states:{
      completed:["روژان از بیان نظر با سه تیتر در جمع پنج‌نفره و پاسخ همکارش گفت.","همکارم به حرفم جواب داد. با اینکه قلبم تند می‌زد حرفم رو گفتم.","هم سخت بود، هم تونستم نظرم رو بگم.","این بار واقعاً نظرم رو تا آخر گفتم."],
      partial:["روژان صحبت را آغاز کرد و پس از مکث، ادامه را به همکارش سپرد.","وسطش مکث کردم و بقیه‌ش رو سپردم به همکارم. همون لحظه فکر کردم همه منتظرن.","هم شروع کردم، هم وسطم گیر کردم.","می‌شه اول بگم چرا وسط حرفم ادامه رو سپردم به همکارم؟"],
      not_done:["با ورود مدیر ارشد شرایط جمع عوض شد و روژان صحبت نکرد.","مدیر که اومد جمع برای من عوض شد. همون موقع تصمیم گرفتم حرف نزنم.","با اومدن مدیر اصلاً شبیه چیزی که قرار گذاشته بودیم نبود.","با همون مدیر هم باید تکرارش کنم؟"],
      declined:["روژان گفت پیش از جلسه به دلیل احساس آمادگی ناکافی تصمیم گرفت تمرین را انجام ندهد.","قبل از جلسه منصرف شدم. بیشتر از همه فکرِ قضاوت شدن اذیتم کرد.","تصمیم گرفتم این بار امتحانش نکنم.","اول می‌تونم بگم چرا هنوز برای همون قدم آماده نبودم؟"],
      unknown:["روژان گفت در جلسه حرف زده و جزئیات را به یاد نمی‌آورد.","اینکه حرف زدم یادمه، ولی دقیقاً یادم نیست بقیه چی گفتن.","نمی‌دونم چه نمره‌ای بهش بدم؛ جزئیاتش یادم نیست.","نمی‌دونم کدوم قسمتش رو باید تکرار کنم؛ یادم نیست دقیقاً چه شد."]
    }
  },
  "AD-06-S07-T03": {
    title:"ماندن در گفت‌وگو با همکار کمتر آشنا",
    opening:"روژان: «با همکاری که کمتر می‌شناسم، گاهی بیشتر حواسم به جواب خودمه تا به سؤالی که واقعاً می‌پرسه.»",
    question:"همون لحظه‌ای که حواستون می‌ره سمت جواب خودتون، چی دربارهٔ واکنش همکارتون پیش‌بینی می‌کنید؟",
    volunteered:"روژان: «فکر می‌کنم اگه برای جواب دادن مکث کنم، ممکنه خیال کنه بلد نیستم.»",
    a:"همون بخشی رو مرور کنیم که واقعاً پیش اومد. کجا تونستید در گفت‌وگو بمونید یا چی مانع شد؟",
    b:"اگر بخواید فقط به اضطرابتون نمره بدید، از ده چند بود؟",
    c:"به نظرم همین‌جا می‌تونیم تمرین‌های گفت‌وگو رو تموم کنیم.",
    d:"اگر دوباره واگذار کردید یعنی جلسات قبلی بی‌اثر بوده است.",
    support:"گزارش روژان را از حدس خودت جدا کردی. توجه به اینکه چه اتفاقی افتاد یا چه مانعی پیش آمد، به تصمیم مشترک برای ادامه کمک می‌کند.",
    short:"نمره به‌تنهایی نمی‌گوید جلسه برگزار شد یا روژان کدام بخش را خودش انجام داد. همان تجربه را به زبان او مرور کن.",
    rigid:"پایان دادن به تمرین‌ها به شواهد چند موقعیت و نظر خود روژان نیاز دارد. از تجربهٔ همین هفته شروع کن.",
    correction:"واگذاریِ احتمالی در آینده، تلاش هفته‌های قبل را بی‌اثر نمی‌کند. بین پیش‌بینی و آنچه واقعاً اتفاق افتاد فرق بگذار.",
    states:{
      completed:["روژان گفت با سه تیتر به سؤال همکارش توجه کرد و بخش خودش را بدون واگذاری گفت.","سؤال همکارم دربارهٔ کار بود. وقتی به خودش گوش دادم، تونستم بخش خودم رو بگم.","استرس داشتم، ولی این دفعه حرفم رو خودم تموم کردم.","دوست دارم دربارهٔ اینکه این دفعه چی کمک کرد هم حرف بزنیم."],
      partial:["روژان سؤال همکار را شنید و در پایان دو جمله از یادداشتش خواند.","آخرش دو جمله رو از روی یادداشت خوندم. تا قبل از اون داشتم به سؤالش گوش می‌دادم.","نگران بودم، ولی فقط نمره همهٔ اتفاق رو نمی‌گه.","هنوز دوست دارم ببینم چرا آخرش رفتم سراغ نوشته‌م."],
      not_done:["جلسهٔ کاری لغو و به هفتهٔ بعد موکول شد.","جلسه برگزار نشد. هنوز فرصتش پیش نیومده بفهمم چه می‌شه.","برای خود جلسه نمی‌تونم نمره بدم؛ برگزار نشد.","اما هنوز اون جلسه رو نداشتیم که ببینیم چی می‌شه."],
      declined:["روژان گفت روز جلسه اضطراب بالا رفت و خواست همکارش به جای او گزارش دهد.","همون روز که مضطرب شدم، از مدیر خواستم همکارم گزارش رو بده.","نمره‌اش بالا بود؛ همون موقع بود که خواستم یکی دیگه بگه.","ترجیح می‌دم بفهمم چه شد که منصرف شدم."],
      unknown:["روژان گفت در جلسه شرکت کرد و جزئیات را به یاد نداشت.","تو جلسه بودم، اما دقیق یادم نیست کدوم بخش رو خودم گفتم.","الان نمی‌تونم عدد دقیقی بگم.","جزئیات این دفعه یادم نیست. از کجا بفهمیم وقت تموم کردنشه؟"]
    }
  }
};

function outcomeState(id, visit) {
  const proof = visit.priorEvidence;
  if (proof?.pick !== "A" || !agreements[id].includes(proof.turn)) return null;
  return intervalStates[visit.interval] ?? null;
}

export function reviewedInterval(sessionId, visit) {
  const id = sessionId + "-T03";
  if (!Object.hasOwn(agendas, id)) return null;
  const state = outcomeState(id, visit);
  if (state) return {client:rozhanReports[id][state][0], source:"F085 / F152"};
  return {client:visit.priorEvidence
    ? "جزئیات این تمرین از قرار ثبت‌شده روشن نیست. می‌خوام خودم بگم این هفته چه چیزی برام مهم بود."
    : "این بار می‌خوام از چیزی شروع کنم که این هفته دربارهٔ حرف زدن در جمع ذهنم رو مشغول کرده."};
}

function contextualReview(turn, visit) {
  const id = turn.id, scene = agendas[id], state = outcomeState(id, visit);
  const base = {...turn, title:scene.title, direction:"", feedback:"", adapted:true};
  if (!state) {
    // A missing or different prior agreement cannot establish a specific homework outcome.
    return {...base, client:scene.opening, options:[
      {id:"review-0", text:scene.question, reply:scene.volunteered, replyKind:"speech", quality:"optimal",
        feedback:"از تجربه‌ای که خود روژان مطرح کرد پرسیدی. نتیجهٔ تمرینی که درباره‌اش شاهدی نداری هنوز روشن نیست.",
        chartEntry:"روژان تجربهٔ حرف زدن در جمع را مطرح کرد. نتیجهٔ تمرین مشخصی از جلسهٔ قبل ثبت نشد."},
      {id:"review-1", text:"می‌خواید همین الان بریم سراغ برنامهٔ بعدی؟", reply:"روژان: «ترجیح می‌دم قبلش یه کم دربارهٔ همین موضوع حرف بزنم.»",
        replyKind:"speech", quality:"partial", feedback:"روژان هنوز می‌خواست از تجربه‌اش حرف بزند. پیش از تغییر موضوع از او یک مثال بخواه.",
        chartEntry:"روژان خواست پیش از تغییر موضوع، دربارهٔ تجربهٔ خودش حرف بزند."}
    ]};
  }
  const [client, correctedReply] = rozhanReports[id][state];
  const [baseline, a, b, c] = scene.states[state];
  const entries = {
    A:[scene.a, "روژان: «" + a + "»", scene.support, "تجربه و مانع به روایت خود روژان بررسی شد."],
    B:[scene.b, "روژان: «" + b + "»", scene.short, "روژان در پاسخ به سؤال کوتاه، دربارهٔ همان موقعیت توضیح داد."],
    C:[scene.c, "روژان: «" + c + "»", scene.rigid, "روژان دربارهٔ پاسخ درمانگر تردید نشان داد."],
    D:[scene.d, correctedReply, scene.correction, "روژان به تعبیر درمانگر از تمرین واکنش نشان داد."]
  };
  return {...base, client, options:turn.options.map(option=>{
    const [text, reply, feedback, note] = entries[option.id];
    return {...option, text, reply, replyKind:"speech", feedback:baseline + " " + feedback, chartEntry:baseline + " " + note};
  })};
}

export function reviewedTurn(turn, visit) {
  if (Object.hasOwn(agendas, turn.id)) return contextualReview(turn, visit);
  const scene = reviewedScenes[turn.id] ?? rozhanOpeningTurns[turn.id], replies = draftReactions[turn.id];
  if (!scene && !replies) return null;
  // In this opening Mahtab explicitly reports following the walking plan. Her
  // reassuring progress cannot be inferred from simple attendance or a different agreement.
  if (turn.id === "AD-05-S05-T01" && !(visit.interval === "done" &&
      visit.priorEvidence?.turn === "AD-05-S04-T10" && visit.priorEvidence.pick === "A")) return null;
  const {options:optionEdits, ...fields} = scene ?? {};
  // Several source-level rationales evaluate A regardless of the choice or
  // describe internal simulation values. Present the actual selection's feedback.
  return {...turn, ...fields, feedback:"", options:turn.options.map(option=>{
    const edit = optionEdits?.[option.id] ?? replies?.[option.id];
    if (edit) return {...option, ...edit, replyKind:"speech"};
    // Companion alternatives in these source turns have teaching annotations where
    // a spoken response should be. Keep those annotations with the chosen decision.
    const companion = companionChoices[turn.id]?.[option.id];
    if (companion) {
      const quoteAt = option.text.indexOf("«");
      const text = quoteAt > 0 ? option.text.slice(quoteAt) : option.text;
      const [reply, feedback, chartEntry] = companion;
      return {...option, text, reply, replyKind:"speech", feedback, chartEntry};
    }
    return option;
  })};
}
