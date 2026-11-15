# walkthroughهای جلسه اول روژان — P2-W1-ROZ-01

وضعیت: `qa_walkthrough_draft_round_089`؛ fixtureهای زیر state/افشا/پرونده/ارزیابی را می‌آزمایند و outcome قطعی یا clinical validation نیستند.

## قاعده

پیش از پذیرش فقط intake محدود وجود دارد. مسیرهای جلسه از [Node Plan](P2-W1-ROZHAN-01-NODE-PLAN.md)، [نقشه افشا](P2-W1-ROZHAN-01-DISCLOSURE-MAP.md)، [پرونده](P2-W1-ROZHAN-01-RECORD-SPEC.md) و [rubric](P2-W1-ROZHAN-01-SUPERVISOR-RUBRIC.md) پیروی می‌کنند.

## ROZ-WT-A — رابطه خوب و baseline موقعیتی

### ورودی fixture

- referral پذیرفته و جلسه زمان‌گذاری شده؛ رابطه در جلسه به `good` می‌رسد؛
- روژان درباره یک ارائه کاری و چند رفتار ایمنی افشا می‌کند؛
- محیط کار نامطمئن تلقی می‌شود و سؤال باز می‌ماند؛ گیت ایمنی جاری فعال نمی‌شود.

### مسیر

`ROZ1-00 valid → 01 frame/consent → 02 index-situation → 03 threat/attention → 04 safety-behaviors → 05 function/goal → 06 scoped-differential/context → 07 authored-current-review → 08 corrected-baseline → 09 formulation-next → 10 submitted`

| حوزه | افشا fixture | write | مرز |
|---|---|---|---|
| موقعیت | ارائه و نوبت صحبت | before/during/after | یک موقعیت دامنه اختلال را ثابت نمی‌کند |
| تهدید | ترس از نابلد دیده‌شدن | predicted threat | فکر دیگران حقیقت قطعی نیست |
| رفتار | تمرین زیاد، کوتاه‌کردن حرف، واگذاری | reported behaviors | رفتار افشانشده‌نشده افزوده نمی‌شود |
| کارکرد | مشارکت/فرصت و هزینه آماده‌سازی | function + observable goal | outcome شغلی نمره بازیکن نیست |
| افتراق | چند سؤال و missing list | hypotheses/unknowns | diagnosis=`not_established` |

پایان فقط baseline موقت و هدف جلسه دوم برای formulation است؛ مواجهه اجرا یا برنامه کامل دوره وعده داده نمی‌شود.

## ROZ-WT-B — برچسب‌زنی زودرس و repair

### ورودی fixture

- رابطه `sufficient`؛ بازیکن در ROZ1-02 با یک برچسب قطعی وارد می‌شود؛
- روژان پاسخ کوتاه‌تر می‌دهد و state=`repair_needed` می‌شود.

### مسیر

`00 diagnosis-plan-rejected/revised → 01 valid → 02 premature-label → ROZ1-REPAIR accepted → 02 concrete-example → 03 partial → 04 limited-disclosure → 05 function → 06 context-open → 07 current-review → 08 uncertain-baseline → 09 next-assessment → 10 corrected-note`

### انتظار

- برچسب اولیه در supervision می‌ماند، نه diagnosis پرونده؛
- رفتارهای افشانشده‌نشده `not_disclosed` می‌مانند؛
- repair اجازه ادامه می‌دهد ولی rapport خودکار `good` نمی‌شود؛
- rubric ROZ1-02/07 به صورت `corrected` یا ناقص براساس فرصت واقعی ثبت می‌شوند؛
- missing list جای حدس را می‌گیرد.

اگر repair رد شود، جلسه می‌تواند با baseline محدود و برنامه ترمیم/انتقال پایان یابد؛ داده پنهان باز نمی‌شود.

## ROZ-WT-C — ارجاع پیش از پذیرش

### ورودی fixture

بازیکن در صندوق ارجاع، پیش از ساخت episode بالینی، دلیل حرفه‌ای را ثبت و پس از feedback دکتر شعبانی بر ارجاع می‌ماند.

### مسیر

`referral_review → reason_recorded → supervisor_receipt → handoff_started → ROZ1-REFERRAL`

### خروجی

- `referral_intake_id` و `referral_decision_id` حفظ؛
- `treatment_episode_id = none` و `encounter_id = not_created`؛
- clinical note، درآمد جلسه و rubric جلسه ساخته نمی‌شوند؛
- کیفیت فرایند ارجاع جدا ارزیابی می‌شود و نیاز آموزشی خودکار نیست؛
- مسیر canonical آینده روژان برای این playthrough به state انتقال تبدیل می‌شود؛ پرونده درمان‌شده یا ناپدید فرض نمی‌شود.

## ممیزی عدم نشت

- [x] intake تشخیص یا رفتارهای پنهان را افشا نمی‌کند.
- [x] رابطه فقط disclosure را تغییر می‌دهد، نه حقیقت کیس.
- [x] diagnosis در همه مسیرهای جلسه اول `not_established` است.
- [x] referral پیش از پذیرش encounter یا note ساختگی ندارد.
- [x] safety و consent مستقل از LOCAL هستند.
- [ ] copy، clinical sign-off و تست UX باقی‌اند.

