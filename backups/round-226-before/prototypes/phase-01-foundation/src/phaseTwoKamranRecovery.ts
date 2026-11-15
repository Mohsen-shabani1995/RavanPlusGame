import type { ProbationEncounterAttempt, PhaseTwoSupervisionAttempt } from './types';
import { phaseTwoEncounters } from './phaseTwoData.generated';
import { phaseTwoEvidence } from './phaseTwoClinicalRuntime';

export const KAMRAN_RECOVERY_KEY = 'p2-kamran-support-review-v1';
export const KAMRAN_RECOVERY_DRAFT_KEY = `${KAMRAN_RECOVERY_KEY}:draft`;
export const kamranRecoverySteps = [
  { speaker: 'دکتر شعبانی', question: 'در تصمیم قبلی هرجا رضایت، خلاصه یا مسئول پیگیری روشن نبود، آن را با پاسخ درستِ امروز به گذشته نسبت نمی‌دهیم. قدم اول چه باشد؟',
    options: ['خطا را با تاریخ امروز مرور و سپس با خود کامران رضایت و حدود خلاصه را دوباره روشن کنیم.', 'گزینه قبلی را در پرونده به پاسخ درست تغییر دهیم.'],
    reply: 'درست است؛ سابقه اصلی می‌ماند. این یک مرور حمایتی تازه است؛ جلسه درمان اضافی و درآمد تازه نیست.',
    correction: 'پاسخ تاریخی را عوض نکن. اصلاح امروز باید تاریخ، دلیل و اقدام تازه خودش را داشته باشد.' },
  { speaker: 'کامران · تماس هماهنگی با خود مراجع', question: 'می‌خواهم بدانم برای دکتر شعبانی چه می‌فرستید. با شریکم تماس نگیرید؛ نمی‌خواهم بین دو نفر بی‌خبر بمانم.',
    options: ['خلاصه محدود شامل دلیل درخواست ادامه، نمونه رفتارِ واقعاً گفته‌شده، نیازهای باز و وضعیت ایمنیِ ثبت‌شده را با شما مرور می‌کنیم؛ چیزی که معلوم نیست نامعلوم می‌ماند. فقط برای دکتر شعبانی و بدون تماس با شریک؛ موافقید؟', 'تمام پرونده را برای شریک و درمانگر بفرستیم تا سریع‌تر پیش برود.'],
    reply: 'با همین خلاصه محدود برای دکتر شعبانی موافقم؛ اگر بخش نادقیقی هست قبل از ارسال اصلاح کنیم. با شریکم تماس نگیرید.',
    correction: 'رضایت برای کمک، اجازه فرستادن همه اطلاعات به هر فرد نیست. گیرنده، حداقل اطلاعات و محدودیت تماس را با خود کامران روشن کن.' },
  { speaker: 'دکتر شعبانی · پذیرش ادامه', question: 'خلاصه محدود و رضایت تازه را دریافت کردم. برای ادامه ارزیابی در مرکز مسئولیت می‌پذیرم؛ درباره وقت بعد چه باید ثبت شود؟',
    options: ['دریافت و مسئول ادامه ثبت شوند؛ پذیرش وقت مشخص را با کامران هماهنگ کند. تا آن زمان مرکز مسئول پاسخ‌گویی و پیگیری است.', 'با دریافت خلاصه، جلسه بعد را انجام‌شده و انتقال را تمام‌شده حساب کنیم.'],
    reply: 'دریافت خلاصه و پذیرش مسئولیت را همین حالا ثبت می‌کنیم؛ دریافت مراقبت و وقت آینده دو موضوع جدا هستند.',
    correction: 'دریافت نامه، جلسه درمان نیست. مسئول، هماهنگی وقت و مراقبت تا تحویل واقعی را جدا ثبت کن.' },
  { speaker: 'سارا احمدی · هماهنگی با کامران', question: 'کامران درخواست کرده زمان ادامه را با خود او هماهنگ کنیم. برای اعلام وقت چگونه پیام بدهیم؟',
    options: ['فقط پیام خصوصی هماهنگی وقت به خود کامران؛ جزئیات درمان یا پیام به شریک لازم نیست.', 'شرح مشکل و خلاصه جلسه را در پیام گروهی بفرستیم.'],
    reply: 'وقت پیشنهادی نخستین روز کاری ماه سوم، ساعت ۱۰ با دکتر شعبانی است. کامران در همین تماس هماهنگی می‌گوید: «این وقت مناسب است؛ برای ادامه به مرکز می‌آیم.» این نوبت هنوز برگزار نشده است.',
    correction: 'اطلاع‌رسانی نوبت به خلاصه درمان نیاز ندارد؛ کانال خصوصی و گیرنده مورد توافق را حفظ کن.' }
] as const;

export type KamranRecoveryRecord = { version: 1; at: string; sourceSignature: string; steps: number[]; note: string; consentReply: string; receiver: 'دکتر محسن شعبانی'; appointment: { chapter: 3; storyDay: 1; time: '10:00'; status: 'accepted-not-attended' } };
export function kamranRecoverySignature(attempts: ProbationEncounterAttempt[], reviews: PhaseTwoSupervisionAttempt[]) {
  return JSON.stringify({ attempts: attempts.filter(a => ['P2-W3-KAM-01','P2-W4-KAM-02'].includes(a.encounterId)), review: reviews.find(r => r.week === 4) ?? null });
}
export function kamranRecoveryAvailable(attempts: ProbationEncounterAttempt[], reviews: PhaseTwoSupervisionAttempt[]) {
  return ['P2-W3-KAM-01','P2-W4-KAM-02'].every(id => attempts.some(a => a.encounterId === id)) && reviews.some(r => r.week === 4) && !phaseTwoEncounters.filter(e => e.client === 'کامران').some(e => phaseTwoEvidence(e,attempts.find(a => a.encounterId === e.id)).some(r => r.choice.gate === 'safety' && !r.repaired));
}
export function makeKamranRecovery(attempts: ProbationEncounterAttempt[], reviews: PhaseTwoSupervisionAttempt[], steps: number[], note: string): KamranRecoveryRecord | null {
  if (!kamranRecoveryAvailable(attempts, reviews) || steps.length !== kamranRecoverySteps.length || !steps.every(i => i === 0) || note.trim().length < 20) return null;
  return { version: 1, at: new Date().toISOString(), sourceSignature: kamranRecoverySignature(attempts,reviews), steps: [...steps], note: note.trim(), consentReply: kamranRecoverySteps[1].reply, receiver: 'دکتر محسن شعبانی', appointment: { chapter: 3, storyDay: 1, time: '10:00', status: 'accepted-not-attended' } };
}
export function getKamranRecovery(attempts: ProbationEncounterAttempt[], reviews: PhaseTwoSupervisionAttempt[], notes: Record<string,string>): KamranRecoveryRecord | null {
  try {
    const r = JSON.parse(notes[KAMRAN_RECOVERY_KEY] ?? 'null') as KamranRecoveryRecord | null;
    if (!r || r.version !== 1 || !kamranRecoveryAvailable(attempts,reviews) || r.sourceSignature !== kamranRecoverySignature(attempts,reviews) || !Array.isArray(r.steps) || r.steps.length !== 4 || !r.steps.every(i => i === 0) || typeof r.note !== 'string' || r.note.trim().length < 20 || !Number.isFinite(Date.parse(r.at)) || r.consentReply !== kamranRecoverySteps[1].reply || r.receiver !== 'دکتر محسن شعبانی' || r.appointment?.chapter !== 3 || r.appointment.storyDay !== 1 || r.appointment.time !== '10:00' || r.appointment.status !== 'accepted-not-attended') return null;
    if ([...attempts.filter(a => ['P2-W3-KAM-01','P2-W4-KAM-02'].includes(a.encounterId)), ...reviews.filter(r => r.week === 4)].some(a => Date.parse(a.completedAt) > Date.parse(r.at))) return null;
    return r;
  } catch { return null; }
}
