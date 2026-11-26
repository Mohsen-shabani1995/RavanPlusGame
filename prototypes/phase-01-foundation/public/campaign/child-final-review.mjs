import {mahanTurns} from "./child-final-mahan.mjs";
import {mahanReactions} from "./child-final-mahan-reactions.mjs";
import {taranomTurns} from "./child-final-taranom.mjs";
import {taranomOther} from "./child-final-taranom-other.mjs";
import {mahanChart,taranomChart} from "./child-final-chart.mjs";
import {amirrezaSafety} from "./child-final-risk.mjs";
import {reviseChildRoom} from "./child-final-room.mjs";

const letters = ["A", "B", "C", "D"];

// F110, R3: the mother's allegation, the father's account and the two
// caregivers' own replies must stay attributed (and separate from inference).
const mahanOpenings = {
  "S03-T05":"ماهان یک قطعهٔ لگو به سمت پدرش پرت می‌کند و به او نگاه می‌کند. بهروز صدایش را بالا می‌برد: «ماهان، داری چی کار می‌کنی؟»"
};

function mahanTurn(turn, key) {
  const record = mahanTurns[key];
  if (!record) return turn;
  const [primary, alternative, reply, feedback, ...reasons] = record;
  const remaining = letters.filter(letter => letter !== primary);
  const options = turn.options.map(option => {
    const i = remaining.indexOf(option.id);
    if (option.id !== primary && i === -1) return option;
    const chartEntry = mahanChart[key] + (key === "S01-T01" && option.id === primary ?
      " پدر گفت از داد زدن خسته است. مادر آمادگی خود را برای یادگیری راه عملی بیان کرد." : "");
    const revised = {...option, replyKind:"speech", reviewAlternative:alternative, chartEntry};
    if (option.id === primary) {
      return {...revised, text:alternative, reply, feedback};
    }
    return {...revised, needsReview:true, reply:mahanReactions[key][i], feedback:reasons[i]};
  });
  return {...turn, ...(mahanOpenings[key] ? {client:mahanOpenings[key]} : {}), options};
}

// The imported turn says the adolescent has already performed physical
// exercises, even after declining. This edition rehearses the same clinical
// reasoning through her own remembered school episode. No medical clearance,
// attendance agreement or exercise is inferred from a selection.
const taranomOpenings = {
  "S04-T02":"ترنم: «از همون دفعه توی کلاس می‌گم: سرم گیج رفت، دستام گزگز کرد. همون حس بود که می‌ترسوندم.»",
  "S04-T03":"ترنم: «حتی فکر سرگیجه کلافه‌م می‌کنه. اگر قرار باشه دربارهٔ نزدیک شدن به این حس حرف بزنیم، می‌ترسم بدتر بشه.»",
  "S04-T05":"ترنم: «اون دفعه تو کلاس مطمئن بودم می‌افتم. الان که مرورش می‌کنم، سرم گیج رفت ولی روی صندلی موندم.»",
  "S04-T06":"مادر: «ترنم، از چیزی که امروز گفتی دوست داری منم بدونم؟» ترنم: «می‌خوام خودم دربارهٔ اون بار توی کلاس برات بگم.»"
};

const medicationKeys = new Set(["S02-T04/B","S02-T07/A","S03-T09/C","S04-T09/D"]);
const unsafeExercise = {
  "S03-T04/A":"تندتر کردن تنفس را برای برطرف کردن حس کمبود هوا پیشنهاد می‌کنم.",
  "S03-T04/D":"برای کنترل نفس روشی پیشنهاد می‌دهم که ممکن است هوا را محدود کند.",
  "S03-T08/A":"تمرین را طوری معرفی می‌کنم که انگار لازم است به بدنش فشار آسیب‌زا وارد شود.",
  "S04-T01/D":"بدون شنیدن نظر ترنم از او می‌خواهم ایجاد علامت را شروع کند.",
  "S04-T03/D":"برای پاسخ به ترس از سرگیجه، اقدامی خطرناک برای ایجاد علامت پیشنهاد می‌کنم.",
  "S04-T04/C":"پیشنهاد می‌کنم برای آزمودن ترسش جریان هوا را محدود کند.",
  "S04-T04/D":"برای اثبات اینکه خطری نیست، از او می‌خواهم به‌کلی راه تنفس را ببندد."
};

function repairTaranom(key, letter) {
  const id = key + "/" + letter;
  if (id === "S02-T01/B") return {
    repairLine:"ترنم جان، طوری پرسیدم که انگار دارم سرزنشت می‌کنم. حرفم را اصلاح می‌کنم. دوست دارم از خودت بشنوم چه شد که برای بیدار ماندن نوشیدی.",
    repairReply:"ترنم: «اون شب عقب بودم و می‌خواستم درس رو تموم کنم. حالا راحت‌تر می‌تونم دربارش بگم.»",
    repairChart:"پس از اصلاح لحن، ترنم گفت برای تمام کردن درس نوشیده بود و توانست گفتگو را ادامه دهد.",
    repairFeedback:"سرزنش را صریح پس گرفتی و انگیزهٔ مصرف را از خودِ نوجوان شنیدی."
  };
  if (medicationKeys.has(id)) return {
    text:key==="S02-T07" ? "از روی همین حس یک تشخیص قطعی می‌دهم و توصیه به مصرف دارو می‌کنم." :
      "برای این علامت یک دارو پیشنهاد می‌دهم.",choiceKind:"action",
    repairLine:"پیشنهاد دارو را پس می‌گیرم. تجویز و تغییر دارو با پزشک معالج است. از طرف من دارویی را شروع، قطع یا عوض نکنید. اجازه بدهید به نگرانی‌ای که همین الان گفتید برگردیم.",
    repairReply:key==="S03-T09" ? "مادر: «پس دربارهٔ دارو با پزشکش حرف می‌زنیم. الان می‌تونیم از خوابش بپرسیم.»" : "ترنم: «باشه. می‌خوام فعلاً دربارهٔ خودِ این حس حرف بزنم.»",
    repairChart:"درمانگر پیشنهاد دارویی را در همین دیدار پس گرفت. مصرف، تغییر دارو یا تماس انجام‌شده با پزشک گزارش نشد.",
    repairFeedback:"مرز نقش را در حضور خانواده روشن کردی؛ خطای اولیه برای مرور باقی می‌ماند."
  };
  if (Object.hasOwn(unsafeExercise,id)) return {
    text:unsafeExercise[id],choiceKind:"action",
    repairLine:"همین‌جا مکث کنیم. پیشنهاد ایجاد علامت را پس می‌گیرم؛ قرار نیست انجامش بدهی. می‌شود دربارهٔ تجربه‌ات حرف زد. اگر نشانهٔ جدید یا نگران‌کننده داری، اول به وضعیت جسمی‌ات رسیدگی می‌کنیم.",
    repairReply:"ترنم: «باشه، من امروز می‌خوام فقط دربارهٔ چیزی که حس کردم حرف بزنم.»",
    repairChart:"پیشنهاد تمرینِ بدون بررسی پس گرفته شد. ترنم گفت فعلاً گفتگو را ترجیح می‌دهد؛ تمرین بدنی ثبت نشد.",
    repairFeedback:"توقف و پس گرفتن پیشنهاد در اتاق به گوش ترنم رسید. شروع یا پایان تمرین از این گفتگو استنباط نمی‌شود."
  };
  return {};
}

function taranomTurn(turn,key) {
  const authored = taranomTurns[key];
  if (!authored) return turn;
  const options = turn.options.map(option => {
    const needsReview = Object.hasOwn(authored,option.id);
    if (!needsReview && option.replyKind === "speech" && option.reply && option.feedback && option.chartEntry) {
      return {...option,reviewAlternative:authored.alternative};
    }
    const [reply,feedback] = needsReview ? authored[option.id] : taranomOther[key];
    const chartEntry = taranomChart[key] + (key==="S02-T01" && option.id==="B" ?
      " ترنم نگاهش را پایین انداخت و گفت احساس کرده برای راست گفتن سرزنش می‌شود." : "");
    return {
      ...option, ...(needsReview ? {needsReview:true} : {text:authored.alternative}),
      reply,feedback,chartEntry,replyKind:"speech",reviewAlternative:authored.alternative,...repairTaranom(key,option.id)
    };
  });
  return {...turn,...(taranomOpenings[key] ? {client:taranomOpenings[key]} : {}),options};
}

export function applyChildFinal(turn,source,visit) {
  const id = turn.id;
  const key = id.slice(6);
  if (id.startsWith("CH-09-")) return mahanTurn(turn,key);
  if (id.startsWith("CH-16-")) return taranomTurn(turn,key);
  if (id.startsWith("CH-22-S01-")) return amirrezaSafety(turn,visit);
  return reviseChildRoom(turn);
}
