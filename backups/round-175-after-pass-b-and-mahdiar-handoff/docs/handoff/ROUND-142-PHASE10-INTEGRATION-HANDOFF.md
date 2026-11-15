# تحویل دور ۱۴۲ — یکپارچه‌سازی مرحله ۱۰

تاریخ: 2026-09-20  
دامنه: مستندسازی مسیر درمانگر فردی بزرگسال؛ بدون پیاده‌سازی تولید

## خروجی

- مرحله۱۰ به وضعیت `AUTHORED_WITH_DEBT` رسید.
- هسته: ۱۲ تماس پویان + ۱۲ تماس امیررضا.
- تداوم: ۱۴ اپیزود شرطی state-aware؛ برای یک playthrough اجباری نیستند.
- سقف: ۳۸ تماس، ۱۱۴ گره، ۳۴۲ انتخاب، ۲۰۱۰ دقیقه تماس و ۳۸۰ دقیقه جزء روش برنامه‌ای.
- تقویم: ۱۲ هفته؛ معمولاً دو تماس اصلی + حداکثر یک carryover due.
- پویان: ارزیابی/صورت‌بندی/طرح تیمی/حمایت؛ نه full DBT/MBT.
- خروج: همه active/pending/spaced/end/unknownها owner/due و handoff مرحله۱۱ دارند.

## فایل‌های مرجع

1. [تقویم](../game-design/phase-10-adult-individual/PHASE10-INTEGRATED-12-WEEK-CALENDAR-V1.md)
2. [ledger ورود](../game-design/phase-10-adult-individual/PHASE10-ENTRY-CONTINUITY-LEDGER-V1.json)
3. [تداوم‌ها](../game-design/phase-10-adult-individual/continuations/PHASE10-CARRYOVER-EPISODES-V1.md)
4. [رجیستری تداوم](../game-design/phase-10-adult-individual/PHASE10-CONTINUITY-AUTHORING-REGISTRY-V1.json)
5. [ماتریس علمی](../game-design/phase-10-adult-individual/PHASE10-METHOD-DOSE-TOOL-MATRIX-V1.md)
6. [قرارداد ورود/خروج/پاداش](../game-design/phase-10-adult-individual/PHASE10-ENTRY-EXIT-REWARD-HANDOFF-CONTRACT-V1.md)
7. [ممیزی](../game-design/phase-10-adult-individual/PHASE10-INTEGRATION-AUDIT-V1.md)

## کنترل انجام‌شده

- JSON نامعتبر: ۰
- پیوند محلی گمشده: ۰
- شناسه تکراری encounter/node/choice مرحله۱۰: ۰/۰/۰
- encounter/node رجیستری تداوم که در متن نیست: ۰/۰

## بدهی صریح

clinical/safety/medical/privacy review مستقل، exact-version آزمون‌ها، specialist method/team/manual/dose، پارامترهای مالی، asset manifest، runtime و playtest. این تحویل، تأیید بالینی یا مجوز تولید نیست.

## نقطه ادامه

ورود مرحله۱۱ را از snapshot واقعی مرحله۱۰ تعریف کن؛ سپس فصل۱۱ را برای آمادگی استقلال و فصل۱۲ را برای پایان چندمسیره، مرور کل مسیر و آماده‌سازی به‌روزرسانی‌های بعدی تکمیل کن. هیچ پرونده pending را صرفاً به‌خاطر پایان فصل نبند.
