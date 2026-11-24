import {reactionScenes} from "./reaction-repairs-data.mjs";

// Review-only derivatives. Safety and medical decisions stay on their existing path.
// Apply after the visit's conditional turn is resolved, never to a different report
// merely because that report inherited the source ID.
export function applyReactionRepairs(turn, visit, sourceTurn = turn) {
  const scene = reactionScenes[turn.id];
  if (!scene || scene.source !== sourceTurn.source || turn.client !== scene.client) return null;

  let changed = false;
  const prior = visit?.picks || {};
  const options = turn.options.map(option => {
    const edit = scene.options[option.id];
    if (!edit || option.text !== edit.expected) return option;
    if (edit.reply && option.reply !== edit.existingReply) return option;
    const revised = {...option};
    if (edit.text) revised.text = edit.text;
    if (edit.reply) {
      revised.reply = edit.reply;
      revised.replyKind = edit.replyKind || "speech";
    }
    if (edit.feedback) revised.feedback = edit.feedback;
    if (edit.chartEntry) revised.chartEntry = edit.chartEntry;
    if (!revised.quality && edit.quality) revised.quality = edit.quality;
    if (turn.id === "CP-31-S01-T03" && option.id === "A") {
      revised.text = "اینجا فقط روایت تو رو شنیدم. اگر خواستی از این جلسه به سعید بگی، چطور می‌تونی از تجربهٔ خودت حرف بزنی؟";
      if (["B", "C", "D"].includes(prior["CP-31-S01-T02"])) {
        revised.text = "می‌رسیم به اینکه چه چیزی رو دوست داری با سعید در میون بذاری. اول می‌خوام چیزی رو که گفتی بهتر بفهمم. وقتی بحث بالا می‌گیره، از چی می‌ترسی؟ تهدید یا برخورد فیزیکی هم پیش اومده؟";
        revised.reply = "مهشید: «نه، تا حالا همدیگه رو نزدیم و تهدید جانی هم نبوده. وقتی من داد می‌زنم و اون در رو می‌کوبه، می‌ترسم دعوا از این بدتر بشه.»";
        revised.feedback = "پیش از برگشتن به موضوع گفت‌وگو با سعید، به ترس مهشید برگشتی و دربارهٔ اتفاق مشخص پرسیدی. این شرح مهشید است و ایمنی را برای همهٔ موقعیت‌ها قطعی نمی‌کند.";
        revised.chartEntry = "مهشید برخورد فیزیکی و تهدید جانی را گزارش نکرد و از ترس بالا گرفتن درگیری هنگام فریاد و کوبیدن در گفت.";
      }
    }
    if (turn.id === "CP-31-S01-T09" && option.id === "D" && prior["CP-31-S01-T08"] !== "A") {
      revised.text = "بهتره کلاً از سعید پنهان کنی که به این جلسه اومدی.";
    }
    changed = true;
    return revised;
  });
  if (!changed) return null;
  let client = scene.opening ?? turn.client;
  if (turn.id === "CP-31-S01-T09" && prior["CP-31-S01-T08"] !== "A") {
    client = "مهشید: «اگه سعید پرسید توی این جلسه چی گفتیم، دلم نمی‌خواد حس کنه پشت سرش حرف زدم. چی می‌تونم بهش بگم؟»";
  }
  // The imported turn-wide commentary discusses A, even following the other choices.
  // Preserve it for partially patched source turns which still rely on that material.
  const allHaveFeedback = options.every(option => option.feedback?.trim());
  return {...turn, client, options, feedback:allHaveFeedback ? "" : turn.feedback};
}
