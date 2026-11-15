> **وضعیت جاری دور۲۲۶:** «قفل روش/دوز» در متن تاریخی زیر، رفع اختلاف فاصله‌های روژان یا احراز اجرای واقعی نمونه نیست. [دفتر۲۵پرونده](../../quality/clinical-repairs/round-226/CASE-DOSE-SCOPE-LEDGER.md) این موارد را جدا ثبت می‌کند. تماس‌های۲۵–۳۰امیررضا اکنون در فصل۱۱ نوشته شده‌اند؛ این تألیف، روش کامل یا دوز دریافت‌شده تولید نمی‌کند. پایان معتبر هدف‌محور، ادامه، انتقال و نتیجه نامعلوم حفظ می‌شوند.

# ممیزی اولیه صلاحیت پایان درمان در مرحله ۱۲

نسخه 2.0 / دور۱۵۰ / وضعیت: `method_dose_contract_locked_exact_instrument_receipt_map_and_independent_review_pending`

> تکمله دور۱۵۰: [قرارداد دقیق روش/دوز](../../content/scientific/protocols/PHASE12-ROZHAN-NIMA-METHOD-DOSE-COMPLETION-CONTRACT-V1.md) برای روژان و نیما نوشته شد. روش روژان Heimberg CG159 و روش نیما CBT اختصاصی وسواس شامل ERP پُرشدت است. این کار receipt واقعی، exact-version ابزار و review مستقل را خودکار مثبت نمی‌کند؛ resolver در نبود audit سبز fallback معتبر اجرا می‌کند.

## نتیجه صریح

هیچ نامزد صرفاً با تعداد تماس «پروتکل کامل» نمی‌شود. برای دو نامزد اصلی، method/dose/component/outcome contract و [نگاشت برنامه‌ای receipt دور۱۵۲](../../content/scientific/protocols/PHASE12-ROZHAN-NIMA-RECEIPT-MAP-V1.md) اکنون تعریف شده‌اند؛ exact-version ابزار، انطباق جزء/شاخه، receipt واقعی اجرای آینده و review مستقل هنوز بازند. null بودن دریافت runtime در سند طراحی طبیعی است و هنگام بازی از انتخاب واقعی ساخته می‌شود. تعداد تماس، ساعت دریافت، اجزای روش و نتیجه بالینی جدا می‌مانند.

این نتیجه مانع نویسندگی پایان نیست؛ پایان برای هر کیس شاخه completion و fallback معتبر خواهد داشت. فقط شاخه completion تا تکمیل گیت‌ها قفل می‌ماند.

## مقایسه نامزدها

| نامزد | شواهد موجود | شکاف اصلی | تصمیم فعلی |
|---|---|---|---|
| روژان | مسیر طولی تا تماس21، موقعیت/پیش‌بینی/اجتناب/رفتار ایمنی/مرور یادگیری؛ منابع SAD و اشاره به حفظ مدل Heimberg | ممیزی اینکه کدام تماس‌ها جزء واقعی مدل بوده‌اند، انطباق مدت/فاصله، ابزار outcome و fidelity؛ دریافت واقعی runtime | **اولویت اول completion** پس از audit؛ مناسب برای نمایش پایان پروتکل اضطراب اجتماعی |
| نیما | مسیر طولی تا تماس22، hierarchy/ERP، آیین ذهنی، تعمیم، مرز خانواده و maintenance | manual/version منتخب، جزءهای ERP واقعاً دریافت‌شده، دوز/پایبندی، outcome و review مستقل | **اولویت دوم completion** پس از audit؛ مناسب برای پایان ERP و برنامه پیشگیری |
| نازنین | 16تماس تا مرحله8، هدف/کارکرد/CBT components/maintenance و برنامه بازگشت | منابع GAD بعضاً قدیمی، تشخیص/روش دقیق و actual receipt؛ تماس15/16 خودکار CBT کامل نیست | reserve؛ پایان هدف‌محور یا completion فقط پس از evidence کامل |
| کیارش | 12تماس، کارکرد/وارسی/اجتناب، مواجهه تدریجی و maintenance | بودجه اولیه14تماس موقت، manual دقیق BDD، actual method/fidelity و outcome | فعلاً continuation/planned end؛ completion برای پایان نمایشی انتخاب نشود |
| امیررضا | 24تماس تألیف‌شده در9–10، الگوی طولی، رابطه/اجتناب و repair | planned method minutes هنوز `null`، روش/دوز دقیق انتخاب نشده و ادامه25+ ممکن است | completion اجباری ممنوع؛ در12 می‌تواند planned end، ادامه یا انتقال داشته باشد |

## ترکیب علمی پیشنهادی برای پایان مرجع

1. **روژان:** پایان درمان منبع‌دار در صورت تکمیل ممیزی Heimberg/fidelity/outcome؛ در غیر این صورت فاصله/ادامه.
2. **نیما:** پایان ERP منبع‌دار در صورت تکمیل manual/دوز/اجزا/outcome؛ در غیر این صورت ادامه/انتقال تخصصی.
3. **مهسا:** پایان هدف‌محور؛ پروتکل کامل نامیده نمی‌شود.
4. **امیررضا:** خروج شاخه‌ای بر اساس نیاز و روش نهایی؛ پایان کمپین او را مجبور به completion نمی‌کند.
5. **پویان و سروش:** ادامه تیمی/تخصصی یا انتقال معتبر.
6. **پریسا/فرهاد:** نمونه انتقال واقعی اگر receipt ثبت شده باشد.
7. **مراجع تازه مرحله۱۱:** قطع مراجعه و `outcome_unknown` با پیگیری حرفه‌ای.

این ترکیب عمداً موفقیت، ادامه و عدم‌قطعیت را کنار هم نشان می‌دهد. بازیکن با «تعداد درمان‌شده‌ها» رتبه‌بندی نمی‌شود.

## کار علمی بعدی

### بسته روژان

- مدل و دوز Heimberg قفل شد: ۱۵×۶۰ +۱×۹۰ در حدود چهار ماه؛
- اجزا و دامنه outcome و return plan تعریف شد؛
- نگاشت برنامه‌ای تماس‌ها در دور۱۵۲ نوشته شد؛ باقی: receipt واقعی و انطباق جزء/شاخه، exact-version ابزار و review مستقل.

### بسته نیما

- قرارداد `OCD-CBT-ERP-INTENSIVE-V1` قفل شد: بیش از۶۰۰دقیقه دریافت واقعی همراه اجزای ERP؛
- hierarchy، exposure، جلوگیری از پاسخ آشکار/ذهنی، generalization، خانواده و relapse plan تعریف شد؛
- نگاشت برنامه‌ای تماس‌ها در دور۱۵۲ نوشته شد؛ باقی: receipt واقعی و انطباق جزء/شاخه، exact-version Y-BOCS یا ابزار منتخب و review مستقل.

تا بسته‌های بالا کامل نشوند، کارت پایان این دو در build با حالت `completion_locked_review_pending` می‌ماند و fallback داستانی معتبر استفاده می‌شود.

## منابع داخلی استفاده‌شده

- `docs/content/scientific/source-reviews/ROUND-090-KNOWLEDGE-SOURCE-MANIFEST.md`
- `docs/content/scientific/source-reviews/ROUND-090-CLIENTS-AND-TREATMENT-EVIDENCE.md`
- `docs/game-design/phase-5-adult-individual/research/SOURCE-AUDIT-ROUND-125B-NIMA-PARISA.md`
- `docs/game-design/phase-5-adult-individual/research/SOURCE-AUDIT-ROUND-125C-REMAINING-CONTINUATIONS.md`
- ماتریس‌ها و رجیستری‌های مراحل5تا8.

این ممیزی اسنادی است، نه clinical sign-off.
