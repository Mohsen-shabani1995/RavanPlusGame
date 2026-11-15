# تحویل دور۱۷۹ — تطبیق exact آزمون‌های نام‌دار

تاریخ: 2026-09-21  
وضعیت: `DOCUMENTATION_AND_SCORING_CORE_QA_COMPLETE__RELEASE_LOCKED`

## برای ادامه‌دهنده

نقش ابزارها در دور۱۷۸ مصوب شده و دوباره پرسیده نمی‌شود. مرجع جاری [گزارش تطبیق](../content/scientific/assessments/ROUND179-EXACT-FORM-SCORING-PAIRING-V1.md) است. سه scoring core دارای fixture هستند: GHQ-28 total نرمال‌شده، SPIN total/سه زیرمقیاس و PSQI هفت مؤلفه در نقاط بدون ابهام. BDI-II و Y-BOCS-SR نباید score شوند.

## گیت‌های قطعی باقی‌مانده

- BDI-II: کلید همان فرم دو‌هفته‌ای و نگاشت گزینه‌های مواد چندگزینه‌ای؛
- Y-BOCS-SR: نسخه خوانا با کد لنگرها و skip؛
- PSQI: انتخاب یک hash فارسی، مرز دقیق ۸۵٪ و وضعیت total=5؛
- GHQ/SPIN: نگاشت/هویت exact، missing، cutoff یا تصمیم بدون cutoff؛
- همه: دامنه حقوق همان hash، review مستقل و build sign-off.

## کنترل

فرمان مستندی `node tools/audit_assessment_release_manifest.mjs --write` فایل `ROUND179-ASSESSMENT-PAIRING-QA.json` را می‌سازد. نتیجه فعلی: passed، ۲۱ fixture، صفر خطا، صفر ابزار release-enabled. این ابزار به پایگاه دانش دسترسی ندارد و clinical/runtime validation انجام نمی‌دهد.

## منع‌ها

- راهنمای BDI-II یک‌هفته‌ای را به فرم دو‌هفته‌ای وصل نکنید.
- total=5 در PSQI را تا حل اختلاف منبع برچسب نزنید.
- پاسخ خالی را صفر نکنید.
- score را تشخیص، تصمیم ایمنی، پایان درمان یا پاداش نهایی نکنید.
