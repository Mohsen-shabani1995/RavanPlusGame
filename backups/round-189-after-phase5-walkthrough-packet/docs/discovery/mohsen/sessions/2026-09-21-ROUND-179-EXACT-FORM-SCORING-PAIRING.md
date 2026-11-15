# دور۱۷۹ — تطبیق دقیق فرم و کلید آزمون‌ها

تاریخ: 2026-09-21  
گوینده آغاز دور: محسن — «بله انجام بده»  
نوع کار: اجرای دستور مصوب برای ممیزی علمی/محتوایی؛ نه تصمیم تازه فنی و نه امضای انتشار.

## کار انجام‌شده

- فرم‌ها و راهنماهای GHQ-28، SPIN، BDI-II، PSQI و Y-BOCS-SR در پایگاه دانش فقط‌خواندنی بررسی شدند.
- hashهای منبع و روش مشاهده در evidence دور۱۷۹ ثبت شدند؛ هیچ ماده یا کلید محافظت‌شده به مستندات بازی کپی نشد.
- برای هسته‌های بدون ابهام GHQ-28، SPIN و PSQI fixtureهای ماشینی ساخته شد.
- برای اختلاف‌ها و داده‌های ناقص BDI-II، PSQI و Y-BOCS-SR blocking fixture ساخته شد تا score ساختگی تولید نشود.
- manifest، قرارداد fixture، بسته اجرایی و برگه بررسی محسن همگام شدند.

## یافته‌های اصلی

1. GHQ-28: total نرمال‌شده ۰–۸۴ قابل تست؛ raw option map، زیرمقیاس و cutoff باز.
2. SPIN: total ۰–۶۸ و سه زیرمقیاس قابل تست؛ اختلاف نام `SPI/SPIN` و تفسیر باز.
3. BDI-II: جفت فرم/کلید رد شد؛ PDF دو هفته و DOC legacy یک هفته را ذکر می‌کنند.
4. PSQI: هفت مؤلفه و جمع ۰–۲۱ قابل تست؛ variant، ۸۵٪ و cutoff ۵ حل نشده.
5. Y-BOCS-SR: هویت ۱۰ماده‌ای خودگزارشی روشن، ولی لنگر و skip قابل اجرای قطعی نیست.

## نتیجه QA

`ROUND179-ASSESSMENT-PAIRING-QA.json`: ۱۵ ابزار manifest، ۱۵ fingerprint منبع، ۵ ابزار fixture، ۲۱ fixture شامل ۹ محاسبه و ۱۲ guard؛ خطا صفر. معنای این عبور فقط سازگاری ساختاری و ریاضی است، نه clinical validation یا runtime test.

## وضعیت تصمیم‌ها

- نقش پنج‌گانه مصوب دور۱۷۸ تغییر نکرد.
- سؤال تکراری مجوز مطرح نشد.
- هیچ ابزار نام‌دار release نشد.
- ورودی بعدی مالک علمی/بازبین: کلید دقیق BDI-II دو‌هفته‌ای، نسخه خوانای Y-BOCS-SR و تصمیم دقیق variant/مرزهای PSQI؛ سپس نگاشت raw و review مستقل GHQ/SPIN.

## مراجع داخلی

- [گزارش تطبیق](../../../content/scientific/assessments/ROUND179-EXACT-FORM-SCORING-PAIRING-V1.md)
- [evidence](../../../content/scientific/assessments/ROUND179-EXACT-PAIRING-EVIDENCE-V1.json)
- [fixtureها](../../../content/scientific/assessments/ROUND179-SCORING-FIXTURES-V1.json)
- [manifest](../../../content/scientific/assessments/ASSESSMENT-RELEASE-MANIFEST-V1.json)
