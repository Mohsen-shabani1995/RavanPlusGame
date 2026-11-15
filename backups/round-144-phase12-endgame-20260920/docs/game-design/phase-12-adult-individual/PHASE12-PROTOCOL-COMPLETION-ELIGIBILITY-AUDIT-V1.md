# ممیزی اولیه صلاحیت پایان درمان در مرحله ۱۲

نسخه 1.0 / دور 138 / وضعیت: `no_case_release_eligible_yet_two_priority_candidates_selected`

> تکمله دور۱۴۴: مراحل۹تا۱۱ یکپارچه و مرحله۱۲ تألیف شدند، اما این کار شکاف method/version/fidelity/outcome/review روژان و نیما را خودکار پر نمی‌کند. نتیجه ممیزی تغییر نکرده است؛ resolver مرحله۱۲ در نبود audit سبز، fallback ادامه/انتقال/پایان هدف‌محور را اجرا می‌کند.

## نتیجه صریح

در وضعیت فعلی اسناد، **هیچ‌یک از پنج نامزد نباید هنوز با برچسب «پروتکل درمان کامل شد» منتشر شوند**. دلیل مشترک این است که متن تماس‌های برنامه‌ای وجود دارد، اما دریافت واقعی runtime هنوز `null` است و exact method/version/fidelity یا review مستقل برای همه کامل نیست. تعداد زیاد تماس شاهد لازم است، اما کافی نیست.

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

- قفل یک مدل واحد و نسخه راهنما؛
- نگاشت همه تماس‌ها به assessment/core component/maintenance؛
- تفکیک دقیقه برنامه‌ای و دریافت‌شده؛
- تعریف شاخص‌های هدف/کارکرد/اجتناب/رفتار ایمنی و burden؛
- متن پایان و return plan؛
- review مستقل.

### بسته نیما

- انتخاب manual/version ERP مناسب؛
- ممیزی hierarchy، exposure، response prevention، mental rituals، generalization و خانواده؛
- کنترل safety/medical/scope؛
- شاخص outcome و برنامه پیشگیری/بازگشت؛
- review مستقل.

تا بسته‌های بالا کامل نشوند، کارت پایان این دو در build با حالت `completion_locked_review_pending` می‌ماند و fallback داستانی معتبر استفاده می‌شود.

## منابع داخلی استفاده‌شده

- `docs/content/scientific/source-reviews/ROUND-090-KNOWLEDGE-SOURCE-MANIFEST.md`
- `docs/content/scientific/source-reviews/ROUND-090-CLIENTS-AND-TREATMENT-EVIDENCE.md`
- `docs/game-design/phase-5-adult-individual/research/SOURCE-AUDIT-ROUND-125B-NIMA-PARISA.md`
- `docs/game-design/phase-5-adult-individual/research/SOURCE-AUDIT-ROUND-125C-REMAINING-CONTINUATIONS.md`
- ماتریس‌ها و رجیستری‌های مراحل5تا8.

این ممیزی اسنادی است، نه clinical sign-off.
