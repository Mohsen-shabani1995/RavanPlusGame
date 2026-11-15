# دور ۱۴۸ — اتصال اختصاصی پرونده‌های قدیمی مرحله ۱۱

تاریخ: 2026-09-21  
دستور: ادامه خودکار Pass A در دامنه تأییدشده محسن  
وضعیت: تألیف تکمیل؛ review و runtime باز

## مسئله

router مرحله۱۱ شش قالب درست داشت اما برای پرونده‌های legacy، متن بیمار و خروج case-specific به‌صورت یک رجیستری واحد متصل نبود. این وضعیت برای تحویل بدون توضیح به تیم توسعه کافی نبود.

## نتیجه

- برای ۱۴پرونده binding مستقل ثبت شد.
- هر binding شامل templateهای مجاز، opener طبیعی، پاسخ سه‌گره‌ای، منع بالینی و خروج‌های مجاز است.
- ۱۴ fixture مستند تعریف شد.
- شماره تماس از آخرین تماس واقعی محاسبه می‌شود؛ chapter change شماره یا درمان نمی‌سازد.
- planned، no-show، outreach و sent به‌ترتیب received treatment، contact یا transfer کامل محسوب نمی‌شوند.
- مسیر پایه AUTHORED است و AI حق ساخت علامت، outcome، receipt، تشخیص یا completion ندارد.

## شواهد

- `docs/game-design/phase-11-adult-individual/continuity/PHASE11-LEGACY-CASE-BINDINGS-V1.md`
- `docs/game-design/phase-11-adult-individual/continuity/PHASE11-LEGACY-CASE-BINDINGS-V1.json`
- `docs/game-design/phase-11-adult-individual/continuity/PHASE11-STATE-BASED-CONTINUITY-ROUTER-V1.md`

این دور تصمیم علمی مادی تازه‌ای از محسن نخواست؛ جزئیات در چارچوب قوس‌ها و محدودیت‌های قبلاً تأییدشده نوشته شد. clinical validation و اجرای fixture ادعا نمی‌شود.
