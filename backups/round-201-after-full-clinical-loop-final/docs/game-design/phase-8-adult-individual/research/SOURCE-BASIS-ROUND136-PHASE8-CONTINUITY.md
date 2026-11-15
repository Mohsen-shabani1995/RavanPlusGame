# مبنای علمی اپیزودهای تداوم مرحله ۸ — دور ۱۳۶

وضعیت: `derived_from_existing_reviewed_source_maps_independent_validation_pending`

## کاری که در این دور انجام شد

برای نوشتن اپیزودهای مرحله۸، نقشه‌های منبع و ممیزی‌های قبلی پروژه دوباره خوانده شدند؛ در این دور ادعای مطالعه کامل کتاب تازه یا استخراج توصیه تازه از PDFها وجود ندارد. فایل‌های پایگاه دانش فقط خواندنی ماندند و هیچ خروجی یا cache در آن‌ها ایجاد نشد.

## زنجیره شواهد

| حوزه | رکورد منبع پروژه | کاربرد محدود در مرحله۸ |
|---|---|---|
| افسردگی/فعال‌سازی رفتاری | `ROUND-090-KNOWLEDGE-SOURCE-MANIFEST.md`: NICE-DEP-NG222 و KB-BA-MARTELL-2010 | ارزیابی چندبعدی، اقدام کوچک مشترک، مرور مانع؛ نه تشخیص یا تعداد جلسه از شکایت |
| اضطراب اجتماعی | همان manifest: KB-SAD-HOPE و کنترل NICE-SAD-CG159 | موقعیت/رفتار ایمنی/پله مشترک/مرور یادگیری؛ نه ادغام دو manual یا اضطراب صفر |
| پانیک | همان manifest: KB-PANIC-MANUAL و کنترل NICE-CG113 | منطق کلی ترس از حس بدنی و نیاز به دوز/صلاحیت؛ نه عادی‌سازی پزشکی یا دستور مواجهه آماده |
| نگرانی/GAD | KB-GAD-CRUfAD-1999 و KB-GAD-RYGH-2004 | هدف، tailoring، maintenance و برنامه بازگشت؛ نه تشخیص جاری از شباهت یا پایان عددی |
| سوگ/افتراق | SRC-CASEBOOK-100-2E همراه محدودیت‌های ثبت‌شده و Case Bible بهرام | پرسش از خلق/کارکرد/معنا/ایمنی و منع زمان‌بندی اجباری؛ نه پروتکل کامل PGD |
| مصاحبه/اخلاق/ثبت | `STG-07-READINESS-SOURCE-AUDIT-001.md` | معرفی نقش، رضایت، محرمانگی، کمک‌خواستن، owner/due و ثبت؛ بومی‌سازی حقوقی/ایمنی باز |
| پرونده‌های همین بازی | Case Bibleها، sessionها و ماتریس‌های مراحل۲تا۷ | حفظ حقیقت، predecessor، جزء دریافت‌شده، مجهول، مسیر پزشکی و هدف قبلی؛ نه افزودن تاریخچه/نتیجه جدید |

مسیر رکوردهای اصلی:

- `docs/content/scientific/source-reviews/ROUND-090-KNOWLEDGE-SOURCE-MANIFEST.md`
- `docs/content/scientific/source-reviews/ROUND-090-CLIENTS-AND-TREATMENT-EVIDENCE.md`
- `docs/content/scientific/source-reviews/STG-07-READINESS-SOURCE-AUDIT-001.md`
- `docs/game-design/phase-7-adult-individual/research/SOURCE-AUDIT-ROUND-125L-NAZANIN-CONTINUATION.md`
- `docs/game-design/roadmap/adult-career/research/SOURCE-AUDIT-ROUND-125G-PHASE7-10.md`

## تصمیم‌های علمی نویسندگی

1. اپیزودها condition-based هستند؛ شماره مرحله یا نیاز تقویم، indication درمانی نیست.
2. planned/offered/performed/received/reviewed جدا می‌مانند؛ مقدار received در طراحی `null` است.
3. تغییر محل کار baseline، diagnosis، consent یا ownership را reset نمی‌کند.
4. نبود receipt یا پاسخ تخصصی با «نامعلوم/در انتظار» ثبت می‌شود، نه نتیجه منفی یا درمان انجام‌شده.
5. پایان، ادامه محدود، مرور فاصله‌ای و انتقال همگی در صورت داشتن دلیل/مسئول/موعد معتبرند.
6. ابزار استاندارد فقط با exact-version منتشر می‌شود؛ fallback تألیفی cutoff تشخیصی ندارد.

## بدهی و منع ادعا

این بسته clinical validation نیست. تناسب دقیق جزء روش، ایمنی/پزشکی، متن محرمانگی، نسخه ابزار و پذیرش پایان باید توسط بازبین مستقل کنترل شود. هیچ‌یک از این اپیزودها به‌تنهایی درمان کامل BDD، افسردگی، OCD/ERP، اضطراب اجتماعی، پانیک، GAD یا سوگ طولانی را اثبات نمی‌کند.

