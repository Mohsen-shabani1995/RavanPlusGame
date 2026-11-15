import type { ProbationEncounterAttempt, PhaseTwoSupervisionAttempt } from './types';
import { phaseTwoDisposition } from './phaseTwoClinicalRuntime';
import { getNiloufarClosure } from './phaseTwoNiloufarClosure';

// The original resolver remains for historical saves and migration tests.
// Current UI distinguishes the actual shared ending from a later weekly audit.
export function phaseTwoDispositionForDesk(client: string, attempts: ProbationEncounterAttempt[], reviews: PhaseTwoSupervisionAttempt[], quickNotes: Record<string, string>) {
  if (client !== 'نیلوفر') return phaseTwoDisposition(client, attempts, reviews);
  const closure = getNiloufarClosure(attempts, quickNotes);
  if (closure?.outcome === 'limited-ending') return { status: 'پایان مشترک هدف محدود', detail: 'تغییرهای گفته‌شده، نیاز باقی، خواسته نیلوفر و برنامه بازگشت در جمع‌بندی همان تماس هفتم ثبت شدند. نگرانی ممکن است دوباره بیشتر شود؛ این وضعیت به معنی درمان قطعی همه مشکلات نیست.', owner: 'مرکز روان پلاس برای درخواست کمک و مراجعه دوباره' };
  return { status: closure ? 'ادامه مراقبت؛ پیگیری با مرکز' : 'توافق پایان ثبت نشده؛ پرونده در پیگیری', detail: closure ? 'پرونده بسته نشده است. ادامه حمایت با دکتر شعبانی و پذیرش هماهنگ می‌شود؛ دریافت‌کننده و زمان بعد تا هماهنگی قطعی، نامعلوم می‌مانند.' : 'مرور آمادگی پیش از جلسه و جمع‌بندی مشترک باید قابل ردگیری باشند. سوپرویژن بعدی به‌تنهایی پایان توافق‌شده با مراجع را ایجاد نمی‌کند.', owner: 'مرکز روان پلاس با نظارت دکتر محسن شعبانی' };
}
