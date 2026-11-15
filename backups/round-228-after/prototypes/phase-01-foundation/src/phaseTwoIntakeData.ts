/** Authored fictional intake. No response inferred from a portrait or an unasked question. */
export const INTAKE_UNANSWERED = 'پاسخ داده نشده؛ در مصاحبه روشن شود';
export type IntakeField = { id: string; label: string; value: string; answered: boolean };
export type IntakeGroup = { id: string; title: string; fields: IntakeField[] };
export type ClientIntake = {
  caseId: string;
  name: string;
  sourceRefs: string[];
  kind: 'authored-fictional-self-report';
  recordedAt: 'before-first-contact';
  groups: IntakeGroup[];
};
type Identity = { name: string; familyName?: string; age: string; occupation: string; marital?: string; children?: string; household?: string; reason: string; goal: string; impact: string; sourceRefs: string[] };
const field = (id: string, label: string, value?: string): IntakeField => ({ id, label, value: value ?? INTAKE_UNANSWERED, answered: value !== undefined });
const identityByCase: Record<string, Identity> = {
  'CASE-P1-01-NILOUFAR': {
    name: 'نیلوفر', age: '۳۳ سال', occupation: 'کارشناس اداری',
    reason: 'نگرانی‌ها، به‌هم‌ریختگی خواب و عقب‌افتادن از کارها اذیتم می‌کند.',
    goal: 'می‌خواهم بهتر از عهده کار و نگرانی‌هایم بربیایم.', impact: 'خواب و کارهای روزمره‌ام تحت تأثیر قرار گرفته‌اند.',
    sourceRefs: ['docs/game-design/stages/STG-08-first-case-transition/INITIAL-BRIEF.md', 'docs/game-design/cases/CASE-P1-01-NILOUFAR/CASE-BIBLE.md', 'prototypes/phase-01-foundation/src/phaseTwoData.generated.ts']
  },
  'CASE-P1-02-ARASH': {
    name: 'آرش', familyName: 'کریمی', age: '۳۸ سال', occupation: 'مسئول برنامه‌ریزی در یک شرکت پخش', marital: 'متأهل', household: 'با همسرم زندگی می‌کنم؛ جزئیات دیگر ثبت نشده است.',
    reason: 'بعد از فوت پدرم فکر می‌کردم با گذشت زمان بهتر شوم؛ هم کارم عقب افتاده، هم خودم کم‌حوصله‌ام. همسرم پیشنهاد داد کمک بگیرم و خودم تصمیم گرفتم بیایم.',
    goal: 'می‌خواهم بفهمم چه بر سر حال و کارکردم آمده و چطور به زندگی‌ام برسم.', impact: 'کار و ارتباطم با دیگران نسبت به قبل سخت‌تر شده است.',
    sourceRefs: ['docs/game-design/cases/CASE-P1-02-ARASH/CASE-BIBLE.md']
  },
  'CASE-P2-01-ROZHAN': {
    name: 'روژان', familyName: 'امینی', age: '۲۸ سال', occupation: 'کارشناس طراحی محصول',
    reason: 'قبل از جلسه می‌دانم چه می‌خواهم بگویم، ولی وقتی نوبتم می‌شود ذهنم خالی می‌شود.',
    goal: 'می‌خواهم در جلسه‌های کاری بتوانم حرفم را بزنم و فرصت‌هایم را از دست ندهم.', impact: 'چند ارائه را به دیگران واگذار کرده‌ام و در جلسه‌های کاری کمتر حرف می‌زنم.',
    sourceRefs: ['docs/game-design/cases/phase-2/CASE-P2-01-ROZHAN/CASE-BIBLE.md']
  },
  'CASE-P2-02-FARHAD': {
    name: 'فرهاد', familyName: 'توکلی', age: '۳۵ سال', occupation: 'کارشناس مالی',
    reason: 'چند بار در رفت‌وآمد ناگهان حالم بد شده؛ نگرانم دوباره اتفاق بیفتد و نتوانم از آنجا بیرون بیایم.',
    goal: 'می‌خواهم بفهمم این اتفاق‌ها چیست و رفت‌وآمدم این‌قدر محدود نباشد.', impact: 'از مترو و بعضی جاهای شلوغ دوری می‌کنم؛ رسیدن به کار و دیدارها سخت‌تر شده است.',
    sourceRefs: ['docs/game-design/cases/phase-2/CASE-P2-02-FARHAD/CASE-BIBLE.md']
  },
  'CASE-P2-03-SHIVA': {
    name: 'شیوا', familyName: 'محمودی', age: '۴۱ سال', occupation: 'مدیر فروش منطقه‌ای',
    reason: 'خوابم کوتاه و نامنظم شده و روزها خسته‌ام؛ فشار کار هم زیاد است.',
    goal: 'می‌خواهم علت مشکل خوابم روشن شود و در طول روز بهتر کار کنم.', impact: 'خستگی و اشتباه‌های کاری بیشتر شده‌اند.',
    sourceRefs: ['docs/game-design/cases/phase-2/CASE-P2-03-SHIVA/CASE-BIBLE.md']
  },
  'CASE-P2-04-KAMRAN': {
    name: 'کامران', familyName: 'یزدی', age: '۳۷ سال', occupation: 'مدیر کارگاه طراحی و چاپ',
    reason: 'خیلی دیر می‌فهمم لحنم تند شده؛ بعد دیگران از من فاصله می‌گیرند. می‌خواهم واکنش‌هایم را بفهمم.',
    goal: 'می‌خواهم رابطه و کارم کمتر از این واکنش‌ها آسیب ببینند.', impact: 'در محل کار تعارض دارم و شریک عاطفی‌ام از من فاصله گرفته است.',
    sourceRefs: ['docs/game-design/cases/phase-2/CASE-P2-04-KAMRAN/CASE-BIBLE.md']
  },
  'CASE-P2-05-MAHIN': {
    name: 'مهین', familyName: 'رحیمی', age: '۵۰ سال', occupation: 'خانه‌دار', marital: 'متأهل', children: 'فرزندان بزرگسال دارم؛ تعداد در فرم ثبت نشده است.', household: 'در زمینه خانواده و رابطه با همسر و فرزندانم نگرانی دارم؛ ترکیب دقیق افراد خانه ثبت نشده است.',
    reason: 'مدتی است هیچ کاری دلم نمی‌خواهد؛ بعد خودم را سرزنش می‌کنم که چرا مثل قبل نیستم. در خانواده هم تنش داریم.',
    goal: 'می‌خواهم به حال و زندگی روزمره‌ام بهتر برسم و درباره فشارهایی که دارم حرف بزنم.', impact: 'انرژی و علاقه‌ام کمتر شده و کارهای روزمره سخت‌تر شده‌اند.',
    sourceRefs: ['docs/game-design/cases/phase-2/CASE-P2-05-MAHIN/CASE-BIBLE.md']
  }
};

export const phaseTwoIntakes: Record<string, ClientIntake> = Object.fromEntries(Object.entries(identityByCase).map(([caseId, person]) => [caseId, {
  caseId, name: person.name, sourceRefs: person.sourceRefs, kind: 'authored-fictional-self-report', recordedAt: 'before-first-contact',
  groups: [
    { id: 'identity', title: 'مشخصات فردی و خانوادگی', fields: [
      field('givenName', 'نام', person.name), field('familyName', 'نام خانوادگی', person.familyName), field('age', 'سن', person.age),
      field('marital', 'وضعیت تأهل', person.marital), field('children', 'تعداد و سن فرزندان', person.children),
      field('education', 'تحصیلات'), field('occupation', 'شغل', person.occupation), field('household', 'شرایط زندگی و افراد خانه', person.household)
    ] },
    { id: 'request', title: 'دلیل مراجعه، از زبان خودم', fields: [
      field('reason', 'چه چیزی شما را به اینجا آورده؟', person.reason), field('goal', 'دوست دارید چه کمکی بگیرید؟', person.goal),
      field('impact', 'اثر مشکل بر زندگی روزمره', person.impact), field('onset', 'از چه زمانی و با چه تغییری؟')
    ] },
    { id: 'health', title: 'سلامت جسمی، دارو و سابقه درمان', fields: [
      field('medical', 'بیماری جسمی یا پیگیری پزشکی جاری'), field('medications', 'دارو، مکمل و نحوه مصرف'),
      field('allergies', 'حساسیت دارویی یا عارضه مهم'), field('hospital', 'بستری، جراحی یا رخداد پزشکی مهم'),
      field('previousTherapy', 'مشاوره یا درمان روان‌شناختی قبلی'), field('psychiatry', 'مراجعه روان‌پزشکی یا بستری قبلی'),
      field('familyHistory', 'سابقه مرتبط سلامت روان در خانواده'), field('substances', 'کافئین، دخانیات، الکل یا مواد؛ مقدار و تغییر اخیر'),
      field('sleep', 'وضعیت خواب و انرژی؛ جزئیات'), field('safety', 'نگرانی فوری درباره سلامت یا امنیت خود یا دیگری')
    ] },
    { id: 'contact', title: 'راه ارتباط و نیازهای مراجعه', fields: [
      field('phone', 'شماره تماس'), field('email', 'ایمیل؛ اختیاری'), field('contactPreference', 'روش و زمان امن برای تماس مرکز'),
      field('supportContact', 'فرد مورد اعتماد و حدود اجازه تماس'), field('accessNeeds', 'نیاز ارتباطی، زبان یا دسترسی هنگام مراجعه')
    ] }
  ]
}]));
