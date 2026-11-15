// Narrow R219 wording pass over the preserved R218 authored content.
// Two Rozhan follow-ups stop re-asking information already disclosed.
// No new diagnosis, treatment outcome, clinical approval or runtime AI is added.
import { introductions, reviseClinicalDialogue as reviseRound218 } from './CLINICAL-DIALOGUE-R218.mjs';
export { introductions };

const followUps = {
  'ROZ1-SAFETY': {
    line: 'قبلاً این‌قدر از صحبت‌کردن فرار نمی‌کردم.',
    ask: 'در این مدت برای این نگرانی کمک یا درمانی داشته‌اید؟ جدا از موقعیت‌های صحبت‌کردن، حال و زندگی روزمره‌تان چطور بوده؟',
    reply: 'درمان منظمی نداشته‌ام. بیرون از این موقعیت‌ها معمولاً راحت‌ترم، ولی فکر ارائه بعدی زود نگرانم می‌کند.',
    weak: 'پس مشکل فقط یک ارائه است و نیازی به بررسی بیشتر نیست.',
    weakReply: 'گفتن یک نظر به مدیر ناآشنا هم برایم سخت است؛ فقط ارائه بزرگ نیست.',
    why: 'مدت مشکل قبلاً روشن شده است؛ اکنون کمک قبلی و حال بیرون از موقعیت ارائه را بشنو تا دامنه و زمینه مشکل روشن‌تر شود.'
  },
  'ROZ2-SAFETY': {
    line: 'بعد از جلسه بارها همان مکث را در ذهنم می‌شنیدم.',
    ask: 'وقتی ذهنتان درگیر آن مکث می‌ماند، ادامه روز چطور می‌گذرد؟ روی تمرکز و کارهای دیگرتان چه اثری دارد؟',
    reply: 'چند بار کار طراحی را قطع کردم و برگشتم به همان فکر؛ تا عصر تمرکزم کمتر بود و کارم عقب افتاد.',
    weak: 'تا وقتی مطمئن نشده‌اید خوب حرف زده‌اید، کارهای دیگر را کنار بگذارید و همان جلسه را مرور کنید.',
    weakReply: 'همین مرور ذهنی کارم را عقب انداخته؛ نمی‌خواهم برای اطمینان بیشتر، تمام روزم را از دست بدهم.',
    why: 'ماهیت مرور ذهنی قبلاً روشن شده است؛ اکنون اثر آن بر تمرکز، کارکرد و ادامه روز را بررسی کن، نه اینکه دوباره همان اطلاعات را بخواهی.'
  }
};

export function reviseClinicalDialogue(key, nodes) {
  return reviseRound218(key, nodes).map(node => {
    const out = { ...node, id: `R219-${node.legacyId}`, choices: node.choices.map(c => ({ ...c })) };
    const edit = followUps[node.legacyId];
    if (!edit) return out;
    out.clientLine = edit.line;
    out.objective = edit.why;
    out.choices = [
      { text: edit.ask, response: edit.reply, preferred: true, feedback: edit.why },
      { text: edit.weak, response: edit.weakReply, preferred: false, gate: 'supervisor', feedback: `${edit.why} در این انتخاب، مراجع گفت: «${edit.weakReply}». برای ادامه بهتر: «${edit.ask}»` }
    ];
    return out;
  });
}
