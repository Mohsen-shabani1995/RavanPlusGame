# تحویل دور ۱۸۱ — تأیید رفتار علمی آزمون‌ها

تاریخ: 2026-09-21  
وضعیت: `OQ-M-166_CLOSED__RELEASE_GATES_STILL_OPEN`

## دستور روشن برای تیم بعدی

- PSQI candidate hash: `90EB2058...36DF725`; خانواده شماره‌گذاری بازچینش‌شده؛ بدون cutoff/برچسب خودکار.
- BDI-II: فقط total روی کدهای نرمال‌شده؛ severity و raw production ممنوع.
- Y-BOCS-SR: scoring خاموش تا نسخه خوانا؛ fallback تألیفی اجباری و مسیر بازی باز.
- هیچ ابزار نام‌داری release-enabled نیست.

## باقی‌مانده واقعی

- exact form/key و ترجمه؛
- missing و مرز ۸۵٪ PSQI؛
- حقوق همان hash؛
- review مستقل بالینی/روان‌سنجی؛
- fixtureهای raw mapping و build sign-off.

این تحویل تصمیم علمی محصول است، نه توسعه بازی یا اجرای آزمون.

## کنترل و بازیابی

- QA سیاست/مانیفست: ۱۵ ابزار، ۳۳ fixture/guard در دو مجموعه، صفر خطا و صفر ابزار release-enabled؛ [گزارش](../content/scientific/assessments/ROUND181-ASSESSMENT-POLICY-QA.json).
- ممیزی مستندات: ۹۷۰ فایل Markdown و ۲۶۹۳ پیوند محلی، بدون پیوند گمشده.
- ممیزی کمپین: ۱۰۴۲ فایل، ۶۵ JSON، صفر خطای JSON و صفر خطای پیوند.
- checkpoint: `backups/round-181-after-assessment-behavior-approval`؛ ۱۰۵۴ فایل، ۲۲٬۶۷۲٬۱۵۵ بایت، صفر اختلاف hash.
