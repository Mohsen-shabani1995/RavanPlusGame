// Only the two assessment visits of AD-09 use this evidence model.
// A choice letter in a pre-revision save is not proof of sending or receiving anything.
export const requestTurn = "AD-09-S02-T07";
const consentTurn = "AD-09-S02-T06";
const practiceTurn = "AD-09-S01-T12";

export function kamranAgreement(session, visit) {
  const ref = session.number === 1 ? practiceTurn : "AD-09-S02-T09";
  if (visit.picks[ref] !== "A" || visit.kamranOriginal?.[ref]) return {status:"none",ref:"",text:""};
  const text = session.number === 1
    ? "اگر تنش بالا رفت، پیش از فرستادن پیام مکث کند و یک نمونه از آنچه پیش آمد بنویسد."
    : "اگر متوجه سفت شدن فک شد، پیش از فرستادن پیام کمی مکث کند.";
  return {status:"agreed",ref,text};
}

export function priorPractice(visit) {
  return visit.priorEvidence?.turn === practiceTurn && visit.priorEvidence.pick === "A" &&
    Boolean(visit.priorAgreement?.trim());
}

// The simulated response and the client's acknowledgement are independent
// player-visible events. A calendar slot or a high score cannot substitute for either.
export function kamranRecord(visit) {
  const current = visit?.kamranRevision === 1 && !visit.simulated;
  const consent = current && visit.picks[consentTurn] === "A" && !visit.kamranOriginal?.[consentTurn];
  const sent = consent && visit.picks[requestTurn] === "A" && !visit.kamranOriginal?.[requestTurn] && visit.kamranSent === true;
  const accepted = sent && visit.kamranReceipt === true && !visit.kamranWaiting;
  const informed = accepted && visit.kamranInformed === true;
  const confirmed = informed && visit.kamranAgreed === true;
  return {
    consent, sent, accepted, informed, confirmed,
    approvedRecipients:consent ? ["دکتر شعبانی","درمانگر پذیرنده"] : [],
    partnerContactAuthorized:false,
    appointment:confirmed ? "هفتهٔ آینده، همین ساعت با دکتر شعبانی" : null,
    contactPreference:current && visit.picks["AD-09-S02-T11"] === "A" && !visit.kamranOriginal?.["AD-09-S02-T11"] ? "تلفن شخصی" : null,
    assessmentEnded:!!visit?.complete, treatmentOutcome:"unknown"
  };
}

export function transferSummary(visit) {
  const state = kamranRecord(visit);
  if (visit?.kamranRevision !== 1 || visit.kamranOriginal?.[consentTurn] || visit.kamranOriginal?.[requestTurn])
    return "در انتظار بررسی سابقهٔ قبلی هستیم. در این ذخیره شواهد جداگانهٔ رضایت، پاسخ پذیرنده و توافق بر سر زمان را نداریم. وقت قطعی ثبت نشده است.";
  if (state.confirmed) return "پذیرش و زمان دیدار تأیید شد. دکتر شعبانی مسئولیت ادامه را پذیرفت و کامران با دیدار هفتهٔ آینده در همین ساعت موافقت کرد.";
  if (state.accepted) return "دکتر شعبانی مسئولیت ادامه را پذیرفت. زمان پیشنهادی در انتظار تأیید کامران است.";
  if (state.sent) return "خلاصهٔ مورد توافق ارسال شد. در انتظار پاسخ دکتر شعبانی هستیم. پیگیری با درمانگر فعلی است و زمانی قطعی نشده است.";
  if (state.consent) return "کامران فقط با فرستادن خلاصهٔ مرورشده به افراد مشخص موافقت کرد. در انتظار پیگیری درمانگر فعلی هستیم. ارسال و وقت بعدی تأیید نشده‌اند.";
  return "در انتظار روشن شدن نظر کامران و حدود رضایت او هستیم. پیگیری با درمانگر فعلی است. ارسال خلاصه و وقت بعدی تأیید نشده‌اند.";
}

export function kamranOutcome(visit) {
  return {key:"unknown",title:"پایان ارزیابی · نتیجهٔ درمان نامعلوم است",
    text:transferSummary(visit)+" این دو دیدار برای ارزیابی بودند. برای سنجش تغییر پایدار به پیگیری نیاز است.",rows:[]};
}

export function recordKamranRequest(visit) {
  if (kamranRecord(visit).consent && visit.picks[requestTurn] === "A") visit.kamranSent = true;
}

export function advanceKamranRequest(visit, action) {
  const state = kamranRecord(visit);
  if (!state.sent || visit.kamranWaiting || state.informed) return;
  if (!state.accepted) {
    if (action === "wait") visit.kamranWaiting = true;
    if (action === "receipt") visit.kamranReceipt = true;
  } else if (action === "inform") {
    // The authored reply explicitly accepts the offered time. No other branch
    // receives that reply. A preference for a contact method is collected later.
    visit.kamranInformed = true;
    visit.kamranAgreed = true;
  }
}

export function kamranStep(visit) {
  const state = kamranRecord(visit);
  if (!state.sent || visit.kamranWaiting || state.informed) return null;
  return state.accepted ? "inform" : "receipt";
}

export const supervisorReply = "خلاصه را خواندم. مسئولیت ادامهٔ کار را می‌پذیرم. برای هفتهٔ آینده همین ساعت را پیشنهاد می‌کنم. لطفاً نظر کامران را بپرسید.";
export const tellKamran = "دکتر شعبانی ادامهٔ کار رو پذیرفتند و برای هفتهٔ بعد همین ساعت رو پیشنهاد کردند. این زمان برای شما مناسبه؟";
export const kamranReply = "بله، هفتهٔ بعد همین ساعت با دکتر شعبانی برام مناسبه.";

export function kamranFeedback(visit) {
  const state = kamranRecord(visit);
  if (state.confirmed) return "پاسخ من و موافقت کامران با زمان مشخص رو جدا ثبت کردی. حالا بگو در دیدار بعد از کجا می‌فهمیم چه تغییری در کارگاه اتفاق افتاده.";
  if (state.accepted) return "موافقت من با ادامهٔ کار ثبت شده. کجا از خود کامران شنیدی که این ساعت براش مناسبه؟ تا اون موقع زمان رو پیشنهادی نگه دار.";
  if (state.sent) return "خلاصه فرستاده شده، ولی پاسخی نداریم. تا روشن شدن مسئول بعدی، پیگیری با توست. چطور کامران رو در جریان می‌گذاری؟";
  if (state.consent) return "کامران با دسترسی مشخص موافق بود. مدرکی برای ارسال و پاسخ نداریم. چه چیزی رو باید پیش از تحویل پیگیری کنی؟";
  return "پیش از هر ارسالی باید روشن بشه کامران با کدوم متن و کدوم گیرنده موافقه. این گفت‌وگو رو از کجا شروع می‌کنی؟";
}
