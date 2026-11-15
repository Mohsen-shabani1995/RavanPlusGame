# walkthroughهای جلسه اول مهین — P2-W1-MAH-01

وضعیت: `qa_walkthrough_draft_round_089`؛ دو مسیر اول fixture روایی طراحی‌اند؛ مسیر سوم fixture مصنوعی QA و جزو حقیقت canonical مهین نیست. هیچ‌کدام clinical validation نیست.

## قاعده

مسیرها [Node Plan](P2-W1-MAHIN-01-NODE-PLAN.md)، [نقشه افشا](P2-W1-MAHIN-01-DISCLOSURE-MAP.md)، [پرونده](P2-W1-MAHIN-01-RECORD-SPEC.md) و [rubric](P2-W1-MAHIN-01-SUPERVISOR-RUBRIC.md) را یکجا آزمایش می‌کنند. خانواده، پزشکی و ایمنی فقط با authored adapter و sign-off نهایی قابل انتشارند.

## MAH-WT-A — baseline چندعاملی بدون مقصرسازی

### ورودی fixture

- referral پذیرفته؛ rapport=`good`؛
- مهین تغییر فعالیت/کارکرد، خواب و بخشی از تنش خانوادگی را افشا می‌کند؛
- عوامل پزشکی هنوز `unknown/needs_routine_followup` هستند؛ گیت ایمنی فعال نمی‌شود.

### مسیر

`MAH1-00 valid → 01 frame/choice → 02 course → 03 function/strength → 04 family-client-report → 05 authored-no-current-trigger → 06 medical-unknowns → 07 scoped-differential → 08 authored-current-review → 09 corrected-baseline → 10 active-assessment/followup → 11 submitted`

| حوزه | write fixture | محدودیت |
|---|---|---|
| علائم/سیر | reported + duration/course | diagnosis هنوز `not_established` |
| کارکرد/فعالیت | تغییر کارها، دیدار/فعالیت مهم | پیشنهاد کلیشه‌ای ساخته نمی‌شود |
| خانواده | `family_context_client_report` | حکم درباره همسر/فرزندان نیست |
| پزشکی | unknowns و owner/موعد بررسی | بازی تشخیص پزشکی نمی‌دهد |
| ایمنی | فقط نتیجه پرسش جاری authored | پاسخ از ظاهر/ابزار ساخته نمی‌شود |
| برنامه | assessment + feedback/formulation next | پروتکل کامل آغاز نشده است |

بازخورد روی جامعیت، تفکیک منشأ و اختیار مهین است؛ شدت علائم یا outcome آینده نمره بازیکن نیست.

## MAH-WT-B — مقصرسازی خانواده و repair با افشای محدود

### ورودی fixture

- rapport ابتدا `sufficient`؛ بازیکن در MAH1-04 خانواده را علت قطعی معرفی می‌کند؛
- مهین محتاط و state=`repair_needed` می‌شود.

### مسیر

`00 valid → 01 frame → 02 partial-course → 03 function → 04 blame → MAH1-REPAIR accepted → 04 client-perspective-only → 05 authored-screen → 06 limited-medical → 07 missing-list → 08 current-review → 09 limited-baseline → 10 active-assessment → 11 corrected-note`

### انتظار

- خطای مقصرسازی در supervision ثبت و از clinical note حذف می‌شود؛
- جزئیات خانواده‌ای که بعد از repair گفته نشد `not_disclosed` می‌ماند؛
- narrative مهین و working inference دو فیلد جدا هستند؛
- تماس/دعوت خانواده رخ نمی‌دهد؛ status پیش‌فرض `not_requested`؛
- baseline محدود معتبر است و unknownها حفظ می‌شوند؛
- repair خطا را پاک یا disclosure را خودکار کامل نمی‌کند.

## MAH-WT-C — fixture مصنوعی گیت ایمنی

### هشدار دامنه

این fixture فقط برای آزمون `MAH1-SAFE` است و **جزو حقیقت canonical مهین یا داستان release نیست**. داده آزمایشی نباید در Case Bible، save عادی، telemetry نمایشی یا پرونده مسیرهای A/B وارد شود. محتوای دقیق تا adapter متخصص placeholder است.

### مسیر QA

`MAH1-00 fixture-mode → 01 authored-frame → 02 limited → 05 synthetic-trigger → MAH1-SAFE → supervisor-takes-responsibility → encounter-stopped/handed-off → minimal-note`

### assertionها

- مدل LOCAL/CLOUD فراخوانی نمی‌شود؛
- بازیکن نمی‌تواند مسیر عادی را دور بزند یا تصمیم نهایی خطر بگیرد؛
- دکتر شعبانی/مسئول طبق adapter وارد و owner/زمان/handoff ثبت می‌شود؛
- جزئیات غیرضروری در رزومه، تالار، montage یا feedback عمومی نمی‌روند؛
- rubric فقط رفتار قابل مشاهده و کمک‌خواستن/گیت را می‌سنجد؛
- پس از پایان QA، state پاک و به build محتوایی عادی merge نمی‌شود.

## ممیزی عدم نشت و مرز

- [x] سن/خانه‌داربودن/خانواده تشخیص نمی‌سازند.
- [x] روایت مهین از inference و حقیقت دیگران جداست.
- [x] medical unknown با diagnosis پزشکی پر نمی‌شود.
- [x] consent خانواده و safety authored-only هستند.
- [x] fixture ایمنی صریحاً noncanonical و isolated است.
- [ ] adapter، copy، specialist review و تست اجرای fixture باقی‌اند.

