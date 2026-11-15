# بسته مشخصات بازی روان‌پلاس

## تکمله دور۱۹۲ — نقطه شروع تولید

سیستم فعلی برای Unreal 5.8 مناسب نیست و موتور روی آن نصب نشد. تولید Windows باید روی سیستم قوی آغاز شود. [ممیزی آمادگی](technical-decisions-mahdiar/sessions/2026-10-16-ROUND-192-WINDOWS-DEVELOPMENT-READINESS-AUDIT.md) فهرست نصب و Gateهای ایجاد نخستین پروژه و Vertical Slice را نگه می‌دارد.

## تکمله دور۱۹۱ — موبایل آینده و انتشار ایران

V1 همچنان Windows x64 نصب‌شدنی است. هر دو نسخه Android و iOS در roadmap آینده قرار گرفتند و توزیع ایران نباید به Google Play یا Apple App Store وابسته باشد. [نقشه پلتفرم](product/PLATFORM-AND-DISTRIBUTION-ROADMAP-V1.md) نیاز محصول و [TD-018](technical-decisions-mahdiar/pending/TD-018-MOBILE-PORTS-AND-IRAN-DISTRIBUTION.md) انتخاب‌های فنی/حقوقی باز را نگه می‌دارند.

## از اینجا شروع کنید — دور۱۹۰

دو گذر محتوایی مصوب کامل شده‌اند: baseline نویسندگی در دور۱۸۳ و مرور مشترک محسن از شروع تا پایان در دور۱۹۰. [وضعیت جاری](00-project/CURRENT-STATE.md)، [دفتر پیشرفت](00-project/CONTENT-REVIEW-PROGRESS-V1.json)، [بسته مراحل۶تا۱۲ و پایان](discovery/mohsen/walkthrough/ROUND190-PASS-B-07-TO-13-PHASES6-12-AND-ENDING-CONSOLIDATED-REVIEW.md) و [تحویل جمع‌بندی به مهدیار](handoff/ROUND-190-SECOND-JOINT-WALKTHROUGH-COMPLETE-MAHDIAR-NEXT.md) ورودی‌های معتبر بعدی‌اند.

این پایان مرور محصول/محتواست، نه clinical validation، release آزمون‌ها، runtime QA، playtest یا مجوز شروع توسعه. معماری، فناوری، خدمات آنلاین و pipeline سه‌بعدی باید با مهدیار نهایی شوند.

## تکمله علمی جاری — دور۱۷۷

[تجربه اجرایی آزمون‌ها](content/scientific/assessments/ASSESSMENT-EXECUTABLE-PACKAGE-V1.md)، [manifest](content/scientific/assessments/ASSESSMENT-RELEASE-MANIFEST-V1.json)، [قرارداد scoring/fixture](content/scientific/assessments/ASSESSMENT-SCORING-AND-FIXTURE-CONTRACT-V1.md) و [برگه تصمیم محسن](content/scientific/assessments/MOHSEN-INSTRUMENT-REVIEW-SHEET-V1.md) مرجع این دورند. این مجموعه آماده review است، نه release-enabled.

## از اینجا شروع کنید — ممیزی دور۱۷۶

[وضعیت جاری پروژه](00-project/CURRENT-STATE.md)، [گزارش اصلاحات محتوا](quality/campaign-audit/ROUND176-CONTENT-AUDIT-AND-REPAIRS.md) و [PRD مادر](product/PRD.md) ورودی‌های جاری‌اند. شماره۱۷۵ به‌تنهایی گواه نبود نقص نویسندگی نیست. وضعیت‌های زیر تاریخچه زمان خودند؛ به‌ویژه جمله‌های «مرور شروع نشده» یا «همه چیز تمام است» بدون این تکمله مبنای کار بعدی قرار نگیرند.

## تاریخچه محفوظ

## ترتیب مقدم دور۱۴۶ — دستور خروج مهدیار، 2026-09-21

[برنامه مصوب دو دور](00-project/CONTENT-COMPLETION-AND-MOHSEN-REVIEW-PLAN-V1.md): اول تکمیل محتوای بازی تا پایان با محسن؛ سپس مرور مشترک تازه از ابتدای بازی برای پیدا کردن و پرسیدن تمام تصمیم‌های جزئیِ جامانده/ثبت‌نشده و ثبت در سند اصلی؛ فقط بعد از پایان این مرور، جمع‌بندی و گفت‌وگوی آغاز توسعه با مهدیار. اکنون دور تکمیل در جریان است؛ مرور مشترک جدید هنوز شروع نشده. ممیزی دستیار در دور۱۴۵ جای این مرور را نمی‌گیرد. تصمیم‌های دارای پاسخ روشن دوباره از صفر پرسیده نمی‌شوند، اما مورد واقعاً گمشده—even جزئی—با حدس بسته نمی‌شود. هیچ TD حل‌شده یا مجوز توسعه/انتخاب فناوری از این دستور نتیجه نمی‌شود.

## وضعیت مقدم دور۱۴۵ — ممیزی کامل اسناد، نه تکمیل کل محصول

[ممیزی مراحل۱تا۱۲](00-project/PHASE1-12-INTEGRATED-AUDIT-ROUND145.md) انجام شد. مسیر کلان محفوظ است، اما مرحله۱۲ **نویسندگی جزئی** دارد:۱۸گره/۵۴انتخاب در گزارش قبلی جایگاه برنامه‌ای بودند؛ متن کامل این گزینه‌ها موجود نیست. router تداوم۱۱، تقویم۸هفته/ماه۲۴، بانک روزانه و بسته‌های علمی/آزمون اجرایی نیز بدهی دارند. عنوان‌های «کامل» در یادداشت‌های قدیمی زیر، وضعیت جاری نیستند؛ این اصلاح بر آن‌ها مقدم است.

نیازمندی مصوب محسن: [حفظ همه اطلاعات و ادامه امن پس از آپدیت](game-design/systems/PLAYER-PROGRESS-AND-UPDATE-CONTINUITY-V1.md) و [روتین پست در روز فعال داستان](game-design/systems/DAILY-PROFESSIONAL-SOCIAL-ROUTINE-V1.md). انتظار برای آپدیت یا قطع Instagram پیشرفت را پاک نمی‌کند. AI زنده شرط مسیر پایه نیست؛ مدل/استک انتخاب نشده و اختیار مهدیار محفوظ است. فعلاً سؤال تازه‌ای از محسن لازم نیست؛ گام بعد تکمیل محتوای باقی‌مانده۱۱–۱۲ و تطبیق تقویم، سپس بانک روزانه/مرور علمی است.

## سوابق پیشین — با تقدم اصلاح دور۱۴۵

## نقطه ورود تازه — دور 141

[مرحله۹ یکپارچه](game-design/phase-9-adult-individual/README.md) شد: ۱۲ تماس امیررضا، ۱۴ carryover شرطی، تقویم۱۲هفته‌ای، ماتریس روش/دوز/ابزار و handoff مرحله۱۰. [ممیزی مرحله۹](game-design/phase-9-adult-individual/PHASE9-INTEGRATION-AUDIT-V1.md) سقف26/78/234 و صفر شناسه مفقود/تکراری را ثبت می‌کند. این وضعیت `AUTHORED_WITH_DEBT` است، نه build یا clinical sign-off. نقطه ادامه مرحله۱۰ است.

## نقطه ورود تازه — دور 140

[تصمیم دسترس‌پذیری](discovery/mohsen/sessions/2026-09-20-ROUND-140-INSTAGRAM-FAILURE-INDEPENDENCE-AND-ORIGINAL-COURSES.md) وابستگی runtime به اینستاگرام را حذف کرد: حساب‌ها فقط پیوند اختیاری‌اند و قطع آن‌ها state بازی را تغییر نمی‌دهد. دوره‌های خودساخته محسن با مسیر `ravanplus_original_for_game` به‌صورت نسخه‌دار و مستقل از شبکه اجتماعی وارد کتابخانه می‌شوند.

## نقطه ورود تازه — دور 139

[ثبت پاسخ محسن](discovery/mohsen/sessions/2026-09-20-ROUND-139-TEST-RIGHTS-BRAND-LINKS-AND-PHASE12-APPROVAL.md) ترکیب سبد پایان مرحله۱۲ را قفل کرد، اعلام اخذ مجوز آزمون‌ها را ثبت کرد و سایت/دو اینستاگرام رسمی را به [رجیستری برند](visual-design/brand/RAVANPLUS-OFFICIAL-CHANNELS-V1.md) افزود. [پروتکل ورود آزمون](content/scientific/assessments/LICENSED-INSTRUMENT-INTAKE-V1.md) نسخه، ترجمه، scoring و دامنه مجوز هر ابزار را پیش از اجرا الزام می‌کند. اطلاعات واقعی دوره‌ها هنوز باز است؛ مقصد یا قیمت ساختگی تولید نمی‌شود.

## نقطه ورود تازه — دور 138

سه پایان هم‌ارزش مرحله۱۲ تأیید شد و [سبد پیامدهای بالینی](game-design/phase-12-adult-individual/PHASE12-CLINICAL-OUTCOME-PORTFOLIO-V1.md) تکمیل درمان، پایان هدف‌محور، ادامه، انتقال و outcome نامعلوم را از هم جدا می‌کند. [فهرست ورودی‌های محسن](00-project/MOHSEN-INPUT-REQUESTS-ROUND138.md) نشان می‌دهد چه داده واقعی بعداً لازم است و چه تصمیم‌هایی متعلق به مهدیار/بازبین مستقل‌اند.

[ممیزی صلاحیت پایان درمان](game-design/phase-12-adult-individual/PHASE12-PROTOCOL-COMPLETION-ELIGIBILITY-AUDIT-V1.md) نشان داد فعلاً هیچ کیس فقط با شمار جلسه واجد برچسب completion نیست؛ روژان و نیما دو نامزد اول برای بسته علمی کامل‌اند.

## نقطه ورود تازه — دور 137

[ماتریس تأیید علمی/محتوایی مراحل۱تا۱۰](00-project/PHASE1-10-SCIENTIFIC-CONTENT-APPROVAL-MATRIX-V1.md) وضعیت واقعی هر فصل را جدا کرده است. [طرح مرحله۱۱–۱۲ و پایان کمپین](game-design/roadmap/adult-career/PHASE11-12-ENDING-PROPOSAL-V1.md) مرور دوازده مرحله، آخرین سوپرویژن، پایان چندمسیره و snapshot آماده آپدیت را تعریف می‌کند. مراحل۹و۱۰ هنوز پیش از ورود به۱۱ نیازمند یکپارچه‌سازی‌اند؛ `OQ-M-156` انتخاب پایان چندمسیره یا مرکز اجباری است.

## نقطه ورود تازه — دور 136

تداوم مرحله۸ با ۱۳ اپیزود بالینی شرطی و یک رویداد هماهنگی تکمیل نویسندگی شد. نقطه ورود: [بسته مرحله۸](game-design/phase-8-adult-individual/README.md). شمار ممیزی۵تا۱۰ اکنون ۱۶۹ تماس/۵۰۷گره/۱۵۲۱انتخاب است؛ این شمارش اعتبارسنجی بالینی یا اجرای بازی نیست.

## نقطه ورود تازه — دور 135

[تقویم یکپارچه مرحله۷](game-design/phase-7-adult-individual/PHASE7-INTEGRATED-12-WEEK-CALENDAR-V1.md)، [تداوم پرونده‌ها](game-design/phase-7-adult-individual/PHASE7-CONTINUITY-REGISTRY-V1.json) و [ماتریس علمی](game-design/phase-7-adult-individual/PHASE7-METHOD-DOSE-TOOL-MATRIX-V1.md) مرجع جدیدند. مرحله۷ در سطح نویسندگی یکپارچه شد و هنوز review/runtime/playtest می‌خواهد. تصمیم‌های شخصیت۶تا۱۰ و انتخاب 70/30 یا اجاره در۸ بسته شدند؛ عدد مالی/فنی باز است.

## نقطه ورود تازه — دور 134

[حلقه رشد حرفه‌ای و تعامل اخلاقی](game-design/systems/ETHICAL-ENGAGEMENT-AND-RETENTION-V1.md) و [قواعد ماشین‌خوان](game-design/systems/ETHICAL-ENGAGEMENT-RULES-V1.json) جهت مصوب «جذابیت بالا، فشار پایین» را ثبت می‌کنند. پاداش اصلی قطعی و شواهدمحور است؛ تصادف فقط برای تنوع هم‌ارزش غیرپولی؛ ظرفیت حرفه‌ای جای انرژی؛ غیبت بدون جریمه؛ خرید مستقیم و بی‌اثر بر صلاحیت. این‌ها specification مصوب محصول‌اند، نه build یا نتیجه playtest.

## نقطه ورود جاری — دور 133

[ممیزی یکپارچه مراحل1تا10](00-project/PHASE1-10-INTEGRATED-CONTENT-AUDIT-V1.md)، [رجیستری شکاف](00-project/PHASE1-10-GAP-REGISTRY-V1.json) و [برنامه بستن](00-project/PHASE1-10-CLOSURE-PLAN-V1.md) مرجع جاری‌اند. مراحل1–4 در سطح محصول/محتوا بسته،5–6 تألیف‌شده با بدهی علمی/اعتبارسنجی، و7–10 فصل‌های جزئی نیازمند تقویم و تداوم یکپارچه‌اند. شمار ممیزی‌شده5–10 اکنون142برخورد/426گره/1278انتخاب است. هیچ‌کدام به معنی build، playtest یا clinical sign-off نیستند.

## نقطه ورود جاری پس از بازه خودکار دور 125

- محسن: [گزارش کوتاه، تصویر و چهار تصمیم ضروری](00-project/ROUND125-DIRECTOR-RETURN-BRIEF.md).
- تیم محتوا/توسعه بعدی: [تحویل نهایی و ترتیب کار باقی](handoff/ROUND125-FINAL-HANDOFF.md).
- شواهد کنترل و محدودیت آن: [QA نهایی](handoff/ROUND125-FINAL-QA.md).

بخش‌های زیر تاریخچه پیشرفت‌اند. داشتن محتوا تا شماره مرحله ۱۰ به معنی تکمیل درمان همه مراجعان، تأیید بالینی یا آماده‌بودن تولید نیست. مرحله فعلی مستندسازی باقی مانده است.

## تازه 125-N/O — موجودی قابل ردیابی و ادامه امیررضا

[تحویل N/O](handoff/ROUND-125O-CONTINUITY-COVERAGE-HANDOFF-QA.md)، [پوشش فعلی ۵–۱۰](game-design/roadmap/adult-career/PHASE5-10-AUTHORING-COVERAGE-SNAPSHOT-125O.json) و [ممیزی تداوم](game-design/roadmap/adult-career/PHASE5-10-CONTINUITY-AND-RELEASE-AUDIT-125N.md). ۱۱۴ تماس تألیف‌شده با ۳۴۲ گره/۱۰۲۶ انتخاب، نه ۱۱۴ ملاقات الزامی یا درمان کامل. محتوا پیش‌نویس قابل مرور است؛ تولید بازی یا تأیید مستقل بالینی انجام نشده است.

## تازه125-M — ادامه‌های قدیمی۶

[بستهM](handoff/ROUND-125M-LEGACY-FIRST-CONTACTS-HANDOFF-QA.md)۱۱تماس/۳۳گره/۹۹انتخاب اضافه دارد؛ مجموع۶برابر۲۷/۸۱/۲۴۳. اتصال بهسوابق۵کنترل می‌شود؛ آرش/شیوا بازفعال اجباری ندارند. ادامه‌های پس ازاین تماس‌ها،ظرفیت/تقویم/روشکامل هنوزبازند.

## تازه125-L — ادامه نازنین۷

[پنج تماس۱۱تا۱۵](game-design/phase-7-adult-individual/sessions/NAZANIN-CONTACTS-11-15-V1.md) با۱۵گره/۴۵انتخاب، اتصال واقعی به۶و پایان/ادامه/انتقال مشروط. [ممیزی منبع](game-design/phase-7-adult-individual/research/SOURCE-AUDIT-ROUND-125L-NAZANIN-CONTINUATION.md) و [تحویلL](handoff/ROUND-125L-NAZANIN-CONTINUATION-HANDOFF-QA.md). کل درمان یا همه تداوم‌ها تکمیل‌شده نیستند.

## تازه125-K — نامه‌ها و مسیر شغلی۷تا۱۰

[بستهK](handoff/ROUND-125K-PHASE7-10-CAREER-WORKSHOP-HANDOFF-QA.md):۲۰صحنه/۶۰گره/۱۸۰انتخاب غیرکلینیکی؛۱۲صحنه شغلی و۸صحنه کارگاه. [قرارداد](game-design/roadmap/adult-career/PHASE7-10-CAREER-EVENT-CONTRACT-V1.md) انتخاب بدون اجبار خرید، محاسبه مجازی و خطاها را ثبت می‌کند. این بخش پیش‌نویس و فاقد اجرای تولیدی است.

## تازه125-J — نظارت و رشد حرفه‌ای۷تا۱۰

[قرارداد نظارت](game-design/roadmap/adult-career/PHASE7-10-SUPERVISION-CONTRACT-V1.md) و متن‌های چهار مرحله:۴۴ دیدار/۱۳۲ گره/۳۹۶ انتخاب،۱۱ مرور ماهانه. [تحویلJ](handoff/ROUND-125J-PHASE7-10-SUPERVISION-HANDOFF-QA.md) حدود و ادامه را مشخص می‌کند. تداوم پرونده‌ها، تقویم، مسیر شغلی و اعتبارسنجی هنوز تکمیل نیستند.

## تازه125-I — جلسات و آموزش۹/۱۰

[۹](game-design/phase-9-adult-individual/README.md) و [۱۰](game-design/phase-10-adult-individual/README.md):جمع24تماس/72گره/216انتخاب،12درس/36انتخاب و6فرم تألیفی/برنامهسنجش. [ممیزی منبعI](game-design/roadmap/adult-career/research/SOURCE-AUDIT-ROUND-125I-PHASE9-10.md) و [تحویلI](handoff/ROUND-125I-PHASE9-10-DIALOGUES-LEARNING-HANDOFF-QA.md) حدود ومرحلهبعد را ثبت می‌کنند. هنوزاینها فصلکامل یا پروتکلکاملتأییدشده نیستند.

## تازه125-H — متن جلسات و آموزش۷/۸

[مرحله۷](game-design/phase-7-adult-individual/README.md) و [مرحله۸](game-design/phase-8-adult-individual/README.md):جمع14تماس/42گره/126انتخاب،12درس/36انتخاب و6فرم تألیفی باگیتنسخه/رضایت/fallback. [تحویلH](handoff/ROUND-125H-PHASE7-8-DIALOGUES-LEARNING-HANDOFF-QA.md) حدود/باقیمانده را ثبت می‌کند؛ متن تازه بهمعنی تکمیل تمامفصل یا اعتبارسنجی بالینی نیست.

## تازه125-G — چهار بنیاد کیس7تا10

[فهرست پرونده‌ها و برنامه تماس](game-design/roadmap/adult-career/PHASE7-10-CASE-FOUNDATION-REGISTRY.json)، [ممیزی منابع خوانده‌شده](game-design/roadmap/adult-career/research/SOURCE-AUDIT-ROUND-125G-PHASE7-10.md) و [تحویل/ادامهG](handoff/ROUND-125G-PHASE7-10-FOUNDATION-HANDOFF-QA.md).4Case Bibleو38تماس برنامه‌ای، نه38دیالوگکامل یاپروتکل تأییدشده. شمار واقعی نگارش دررجیستریها و برنامهزنده است.

## ادامه جاری —125-F

[سوپرویژن‌های6](game-design/phase-6-adult-individual/supervision/WEEKLY-SUPERVISION-AND-MONTHLY-REVIEWS-V1.md) با12دیدار/36گره/108انتخاب و3گزارش ماهانه ادغام‌شده تألیف شدند. [ممیزی تقویم](game-design/phase-6-adult-individual/PHASE6-ROLLING-CALENDAR-AND-CONTINUITY-AUDIT-V1.md) نخستین موعدها و تعارض ظرفیت را ثبت می‌کند، نه تقویم نهایی را. [تحویل125-F](handoff/ROUND-125F-PHASE6-SUPERVISION-CONTINUITY-HANDOFF-QA.md) نقطه ادامه و شکاف‌ها را مشخص می‌کند؛ clinical validation یا ساخت بازی انجام نشده.

## ادامه جاری —125-E

[مرحله6](game-design/phase-6-adult-individual/README.md): همه16تماس دو مراجع تازه/48گره/144انتخاب و3صحنه کارگاه/9گره/27انتخاب تألیف شده‌اند؛6درس و سنجش قبلی محفوظ. [تحویل و کنترل125-E](handoff/ROUND-125E-PHASE6-DIALOGUES-WORKSHOP-HANDOFF-QA.md) باقی‌مانده و نقطه ادامه را مشخص می‌کند. نگارش ادامه‌های قدیمی/تقویم و سوپرویژن6هنوز باقی است؛ تمام‌شدن کل مرحله یاclinical validation ادعا نمی‌شود.

## ادامه جاری —125-D

[بسته مرحله6](game-design/phase-6-adult-individual/README.md) اکنون دو پرونده،4تماس با12گره/36انتخاب،6آموزش کامل و سنجش/ورود دارد. [منابع](game-design/phase-6-adult-individual/research/SOURCE-AUDIT-ROUND-125D-PHASE6.md) صفحه‌دارند؛ [نقطه ادامه](handoff/ROUND-125D-PHASE6-START-HANDOFF-QA.md) باقی‌مانده را صریح مشخص می‌کند. این پیش‌نویس هنوز تمام مرحله6 یا اعتبارسنجی مستقل نیست.

## ادامه جاری —125-C

[تمام24جایگاه ادامه‌دار مرحله5](game-design/phase-5-adult-individual/continuations/README.md) نوشته شد؛ با8تماس تازه، مجموع32جایگاه/96گره/288انتخاب. اصلاح شمار تماس، receipt پزشکی و پیگیری‌های شرطی ثبت شده‌اند. [برنامه زنده](00-project/AUTONOMOUS-PHASE5-10-PROGRESS.md) مرجع ادامه است: ممیزی یکپارچه مرحله5 و بسته تفصیلی6–10؛ نه شروع production یا ادعای اعتبارسنجی مستقل.

## ادامه جاری — نوبت125-B

[ادامه نیما و پریسا](game-design/phase-5-adult-individual/continuations/README.md) نوشته شد؛ پوشش فعلی مرحله5 برابر16تماس بالینی با48گره/144انتخاب است.16جایگاه دیگر و ممیزی نهایی باقی است. گیت روش تروما و دوز واقعی صریح نگه داشته شده‌اند. [برنامه زنده](00-project/AUTONOMOUS-PHASE5-10-PROGRESS.md) نقطه ادامه است؛ ساختارهای6تا10هنوز جای Case Bible/جلسات کامل آنها را نمی‌گیرند.

## نقطه ورود جاری — دور125 / کار مستقل تا مرحله10

محسن کیارش/لاله را تأیید کرد. [هشت تماس تازه مرحله5](game-design/phase-5-adult-individual/sessions/README.md)، [شش آموزش رایگان](game-design/phase-5-adult-individual/learning/FREE-LEARNING-SCRIPTS-V1.md) و [تقویم با ممیزی ظرفیت](game-design/phase-5-adult-individual/PHASE5-INTEGRATED-CALENDAR-AND-CAPACITY-AUDIT-V1.md) نوشته شدند. [چارچوب6تا10](game-design/roadmap/adult-career/PHASE6-10-AUTHORING-FRAMEWORK-V1.md) به بسته هر مرحله وصل است. [وضعیت زنده کار هشت‌ساعته](00-project/AUTONOMOUS-PHASE5-10-PROGRESS.md) معیار پوشش واقعی است؛ ادامه‌ها، کیس‌های تازه فصل‌های آینده و اعتبارسنجی هنوز کامل نشده‌اند. بندهای پایین تاریخچه‌اند.

## نقطه ورود جاری — دور124

[دو Case Bible تازه مرحله پنجم](game-design/phase-5-adult-individual/cases/README.md) پس از مرور هدفمند منابع آماده تأیید یکجای محسن‌اند: کیارش/BDD و لاله/افسردگی با ادعای پاسخ ناکافی. هرکدام چهار تماس آغازین و handoff مرحله6 دارند؛ پایان مصنوعی درمان، تشخیص از ظاهر و برچسب مقاومت بدون audit ممنوع است. OQ-M-151 نقطه ادامه است؛ clinical validation و آزمون اجرایی هنوز pending هستند.

## نقطه ورود جاری — دور123

[مرحله پنجم](game-design/phase-5-adult-individual/README.md) در سطح کلان با اصلاح محسن تأیید شد: سنجش و آموزش جزو خود مرحله‌اند. [برنامه ارزیابی](game-design/phase-5-adult-individual/PHASE5-ASSESSMENT-AND-TESTING-PLAN-V1.md) و [برنامه آموزش](game-design/phase-5-adult-individual/PHASE5-TRAINING-AND-LEARNING-PLAN-V1.md) مسیر رایگان، گیت نسخه آزمون، ابزارهای تألیفی و rubric را مشخص می‌کنند. قدم بعد Case Bible دو کیس تازه پس از source review است؛ build و clinical validation ادعا نمی‌شوند.

## نقطه ورود جاری — دور122

[ساختار کلان مرحله پنجم](game-design/phase-5-adult-individual/README.md) آماده مرور یکجاست: ماه6، پرونده‌های ادامه‌دار براساس snapshot، دو کیس تازه منبع‌محور، ارائه داخلی کیس و مرور شش‌ماهه/قرارداد. [وضعیت](00-project/STATUS.md) و OQ-M-150 نقطه ادامه‌اند. هنوز Case Bible، تقویم روزانه، دیالوگ، runtime یا clinical sign-off مرحله5 ادعا نمی‌شود؛ بندهای پایین سابقه‌اند.

## نقطه ورود جاری — دور120

[مرحله چهارم](game-design/phase-4-adult-individual/README.md) در سطح پوشش مستند بسته شد:45جایگاه پایه/135گره/405انتخاب، هشت سوپرویژن، دو مرور ماهانه، رویدادهای حرفه‌ای و [خروج مرحله5](game-design/phase-4-adult-individual/PHASE4-EXIT-AND-PHASE5-HANDOFF-V1.md). [ممیزی جامع](game-design/phase-4-adult-individual/PHASE4-CONTENT-COMPLETENESS-AUDIT-V1.md) مرز آن را با build، clinical validation، ابزار اجرایی و playtest روشن می‌کند. [تحویل دور120](handoff/PHASE-4-DOCUMENTATION-CLOSEOUT-ROUND-120.md). نقطه محتوایی بعد پس از مرور یکجای محسن، مرحله5 فردی بزرگسال است؛ بندهای پایین سابقه‌اند.

## نقطه ورود جاری — دور 112، تداوم چهارم و هدیه استوری مشروط

[ماتریس تداوم و ظرفیت مرحله چهارم](game-design/phase-4-adult-individual/PHASE4-ENTRY-CONTINUITY-AND-CAPACITY-V1.md) آماده شد؛ هشت ادامه، مهین و دو موضوع تازه تدریجی با شمارنده درست و نیاز آموزش رایگان. جهت درآمدهای ارائه‌شده پذیرفته شد؛ [هدیه استوری واقعی](product/commercial/INSTAGRAM-STORY-GIFT-V1.md) پول داخل بازی است، اما تا بررسی قواعد پلتفرم/احراز انتشار عرضه نمی‌شود. [ثبت و تحویل](discovery/mohsen/sessions/2026-09-16-ROUND-112-COMMERCE-APPROVAL-STORY-GIFT-AND-CONTINUITY.md). قدم بعد منابع/روش/دوز، سپس تقویم و دیالوگ چهارم؛ بازی/پرداخت/کمپین اجرا نشده‌اند. پایین سابقه است.

## نقطه ورود جاری — دور 111، تجربه چهارم مصوب و آموزش/درآمد تفکیک شد

[جهت تجربه چهارم](game-design/phase-4-adult-individual/README.md) و زمان هدف 28–35 روز واقعی تأیید شدند؛ جزئیات علمی/تقویم هنوز در تدوین‌اند. [دوره‌های ساختارمند پولی و رایگانِ ادامه‌دار](game-design/systems/training/STRUCTURED-FREE-AND-PAID-COURSES-V1.md) و اصل [خرید اختیاری توسعه کلینیک در آینده](product/commercial/OPTIONAL-REVENUE-AND-CLINIC-UPGRADES-V1.md) ثبت شدند. [تحویل دور 111](discovery/mohsen/sessions/2026-09-16-ROUND-111-PHASE4-APPROVAL-AND-OPTIONAL-REVENUE.md). قیمت/کاتالوگ/پرداخت یا ساخت بازی انجام نشده؛ جزئیات فنی خرید در TD-016 منتظر مهدیار است. مطالب پایین سابقه‌اند.

## نقطه ورود جاری — دور 110، پیشنهاد تازگی‌های مرحله چهارم

به درخواست محسن ابتدا [تجربه مرحله چهارم](game-design/phase-4-adult-individual/README.md) بررسی می‌شود: بازگشت مهین و تداوم مصوب حفظ می‌شوند؛ معرفی حرفه‌ای عملی، درخواست مستقیم داستانی، موضوع‌های تازه و امکانات محدود هنوز پیشنهادند. [ثبت گفتگو و تحویل](discovery/mohsen/sessions/2026-09-16-ROUND-110-PHASE4-EXPERIENCE-DISCUSSION.md). زمان 28–35 روز واقعی برآورد اولیه است؛ تقویم و محتوای کامل مرحله چهارم هنوز نوشته نشده‌اند. وضعیت‌های پایین سابقه‌اند.

## نقطه ورود جاری — دور 109، محتوای مرحله سوم بسته شد

[مرحله سوم](game-design/phase-3-adult-individual/README.md) در سطح محصول/محتوا بسته شد: 26 برخورد بالینی، سه سوپرویژن، D28 و سه رویداد داستانی انتخاب‌دار در مجموع 33 رویداد، 105 گره و 315 انتخاب دارند؛ سه صحنه معرفی بدون نمره نیز نوشته شده‌اند. آموزش رایگان، ابزارهای gated، درآمد، رزومه و handoff مستندند. [تحویل جاری](handoff/PHASE-3-PRODUCT-CONTENT-LOCK-ROUND-109.md). ساخت Unreal، آزمون اجرایی، بازبینی مستقل و playtest هنوز انجام نشده‌اند؛ مطالب پایین سابقه‌اند.

## نقطه ورود جاری — دور 106، ارجاع‌های تأییدشده

محسن Case Bibleهای نیما/وسواس و پریسا/تروما را تأیید کرد. [بسته ارجاع](game-design/phase-3-adult-individual/cases/README.md) شش برخورد با 18 گره/54 انتخاب، ثبت پرونده، rubric دکتر شعبانی و رجیستری داده گرفت. نمایش قاب ثابت + متن + انتخاب ماند. دو intake و ادغام هشت نفر در دور 107 انجام شد؛ این بند سابقه است.

## سابقه — دور 105، دو ارجاع مرحله سوم

[بسته نیما/وسواس و پریسا/تروما](game-design/phase-3-adult-individual/cases/README.md) حقیقت تألیفی، مسیر علمی، ابزار و شش برخورد را برای تأیید یکجای محسن آماده کرد. [تحویل و مرز تکمیل](handoff/PHASE-3-REFERRAL-CASES-ROUND-105.md). انتظار تأیید این دور با پاسخ دور 106 بسته شد؛ تأیید مستقل بالینی همچنان جداست.

## نقطه ورود جاری — دور 104، ستون بالینی مصوب

[نقشه دوازده‌مرحله‌ای](game-design/roadmap/adult-career/README.md) و جهت زمان‌بندی تأیید شدند. [بسته رشد بالینی/آزمون/سوپرویژن](game-design/roadmap/adult-career/clinical/README.md) الزامات همه فصل‌ها را به مسیر شغلی وصل می‌کند. دو منبع پایگاه در صفحات مشخص بررسی شدند؛ این بسته، تألیف تمام کیس‌های آینده یا اعتبارسنجی کامل آن‌ها نیست. [ثبت تصمیم و نقطه تحویل](discovery/mohsen/sessions/2026-09-16-ROUND-104-CLINICAL-SPINE-APPROVAL.md). قدم بعد بسته علمی پرونده‌های ارجاعی فصل سوم است. بندهای قبلی سابقه‌اند.

## نقطه ورود جاری — دور 103، کل مسیر بزرگسال

[نقشه 12 فصل پیشنهادی](game-design/roadmap/adult-career/README.md)، [قرارداد/اجاره](game-design/roadmap/adult-career/CAREER-CONTRACTS-AND-PREMISES-V1.md) و [برند/کارگاه داستانی](game-design/roadmap/adult-career/PROFESSIONAL-BRAND-AND-WORKSHOPS-V1.md) ثبت شدند. سهم اولیه 50/50 مصوب است؛ ترتیب دو سال، یک سال تجربه واقعی و اقتصاد بعدی هنوز تصمیم دارند. [وضعیت واقعی تکمیل و شروع ساخت](handoff/BUILD-READINESS-AND-ROADMAP-ROUND-103.md) مرز اسناد، نمونه و انتشار را روشن می‌کند. این مسیر فقط بزرگسال است؛ سایر تخصص‌ها اکنون گسترش داده نشده‌اند. بخش‌های زیر سابقه‌اند.

## نقطه ورود جاری — دور 102

مزیت مصوب تازه: [شناسه اختصاصی بازیکن و 5٪ تخفیف دوره‌های روان پلاس](product/commercial/PLAYER-ID-COURSE-DISCOUNT-V1.md). اصل و نرخ قطعی‌اند؛ شرایط استفاده/اتصال همچنان باز است.

[ساختار مرحله سوم](game-design/phase-3-adult-individual/README.md) در سطح محصول پذیرفته شد؛ بسته تفصیلی جلسات هنوز نانوشته است. [معرفی مؤسسه و درآمد فردی](product/commercial/README.md) پیشنهاد تازه و منتظر ورودی‌های تجاری محسن است؛ تبلیغات دوره‌های روان پلاس محور است و فروش گروهی طبق خواسته او خارج از دامنه است. [ثبت پاسخ و اصلاح](discovery/mohsen/sessions/2026-09-16-ROUND-102-PHASE3-APPROVAL-AND-COMMERCIAL-DISCOVERY.md). بندهای زیر سابقه‌اند؛ وضعیت قدیمی «ساختار منتظر پاسخ» دیگر جاری نیست.

## نقطه ورود جاری — پیشنهاد ساختار مرحله سوم / دور 101

[مرحله سوم فردی بزرگسال](game-design/phase-3-adult-individual/README.md) اکنون شامل ساختار، زمان/تداوم، امکانات و پشتوانه منابع است؛ منتظر تأیید محسن، نه آماده تولید. [ثبت دور 101](discovery/mohsen/sessions/2026-09-16-ROUND-101-PHASE3-STRUCTURE.md) سه تصمیم کلان را یکجا نگه می‌دارد. [امضای مرحله دوم دور 100](discovery/mohsen/sessions/2026-09-15-ROUND-100-PHASE2-CLINICAL-FINAL-SIGNOFF.md) حفظ شده است. بخش‌های زیر سابقه تحویل‌اند؛ آخرین نقطه ادامه در این بند و STATUS ملاک است.

## نقطه ورود جاری — مرحله دوم قفل‌شده

[قفل محصول/محتوای مرحله دوم](handoff/PHASE-2-PRODUCT-CONTENT-LOCK-ROUND-096.md) و [بسته نسخه 1.0](game-design/phase-2-adult-individual/complete-pack/README.md) مرجع جاری‌اند. همه تصمیم‌های محسن برای این مرحله پاسخ گرفته‌اند؛ موارد فنی و گیت‌های انتشار تخصصی جدا باقی‌اند.

## شروع از نسخه جاری — دور ۰۹۴

برای مرحله دوم ابتدا [بسته یکپارچه تألیفی](game-design/phase-2-adult-individual/complete-pack/README.md)، [ممیزی پوشش](game-design/phase-2-adult-individual/complete-pack/COMPLETENESS-AUDIT.md) و [مرور آخر محسن](game-design/phase-2-adult-individual/complete-pack/MOHSEN-FINAL-REVIEW.md) را بخوانید. رجیستری ۲۰ برخورد و هفت بسته جلسه همراه متن‌ها و سیستم‌ها موجودند. این یک تحویل اسنادی است؛ امضای بالینی و پیاده‌سازی تولیدی را ادعا نمی‌کند. آرشیو زیر محفوظ است.

وضعیت جاری دور ۰۹۳: منطق [تماس ششم نیلوفر](game-design/phase-2-adult-individual/week-2-encounters/P2-W2-NILOUFAR-02-NODE-PLAN.md) و [تماس هفتم](game-design/phase-2-adult-individual/week-3-encounters/P2-W3-NILOUFAR-03-NODE-PLAN.md) ساخته و تماس پنجم همگام شد. سه پایان A/B/C در state، پرونده و سوپرویژن دکتر شعبانی ردیابی می‌شوند. قدم بعد disclosure map، record spec، rubric و walkthrough این دو تماس است؛ سپس آرش. clinical sign-off و متن حساس هنوز بازند. [ثبت دور](discovery/mohsen/sessions/2026-09-15-ROUND-093-NILOUFAR-NODE-LOGIC.md).

وضعیت جاری دور ۰۹۲: محسن [سه پایان علمی نیلوفر](game-design/cases/CASE-P1-01-NILOUFAR/PHASE-2-CONTINUATION-AND-ENDING-PLAN-V1.md) را تأیید و OQ-M-129 را بست. همچنین [افزایش تدریجی تنوع و پیچیدگی بالینی از مرحله سوم](game-design/progression/PHASE-3-PLUS-CLINICAL-COMPLEXITY-DIRECTION.md) با خط لوله منبع‌محور مصوب شد؛ خود فهرست اختلال‌های Stage 3 هنوز قفل نیست. گام بعد nodeهای تماس 6–7 نیلوفر، سپس آرش است.

وضعیت تاریخی دور ۰۹۱: [برنامه علمی ادامه/پایان نیلوفر](game-design/cases/CASE-P1-01-NILOUFAR/PHASE-2-CONTINUATION-AND-ENDING-PLAN-V1.md) آماده شد و تصمیم سه خروجی در OQ-M-129 باز بود؛ در دور 092 تأیید و بسته شد. این بسته تکمیل پروتکل GAD یا clinical sign-off نیست.

وضعیت جاری دور ۰۹۰: [ممیزی علمی هفت مراجع و طول درمان](content/scientific/source-reviews/ROUND-090-CLIENTS-AND-TREATMENT-EVIDENCE.md)، [منابع واقعاً خوانده‌شده](content/scientific/source-reviews/ROUND-090-KNOWLEDGE-SOURCE-MANIFEST.md) و [ثبت خواسته محسن](discovery/mohsen/sessions/2026-09-15-ROUND-090-KNOWLEDGE-BASED-CLINICAL-AUDIT.md). گام بعد برنامه منبع‌دار ادامه نیلوفر و معیار پایان، سپس آرش است؛ شرح دور 089 زیر سابقه پیشرفت ساختاری است، نه تأیید علمی یا گام بعد جاری. جزئیات درمان/ابزار هنوز گیت علمی دارند و فاز documentation-first حفظ است.

به‌روزرسانی فنی 2026-09-15: [پاسخ مهدیار و دامنه تأییدها](technical-decisions-mahdiar/sessions/2026-09-15-CORE-ARCHITECTURE-RESPONSE.md)، [baseline معماری](software-architecture/system-design/ARCHITECTURE-BASELINE-2026-09-15.md)، [سه سطح محتوا](content/ai/THREE-TIER-CONTENT-POLICY.md)، [ثبت جامع داده/دیتاست](software-architecture/services/telemetry/FULL-GAMEPLAY-DATA-CONTRACT.md) و [موارد باقی‌مانده فنی](technical-decisions-mahdiar/pending/README.md). وضعیت محتوایی زیر تغییر نکرده است؛ این جلسه ساخت بازی یا تأیید حقوقی/بالینی نیست.

وضعیت جاری دور 089: [محصول و محتوای مرحله اول قفل شده](handoff/PHASE-1-PRODUCT-CONTENT-LOCK-ROUND-078.md) و مرحله دوم فردی بزرگسال با مسیر کامل ۲۰ برخورد و Case Bibleهای نسخه 0.1 پیش رفته است. محسن [چهار برخورد هفته اول](game-design/phase-2-adult-individual/week-1-encounters/README.md) را تأیید کرده است؛ شش لایه و ۲۴ جزء کیس‌محور حاضرند. [ردیابی ۴۴ گره/۴۰ بُعد](game-design/phase-2-adult-individual/week-1-encounters/WEEK1-NODE-TRACEABILITY-MATRIX.md) و [۱۲ walkthrough](game-design/phase-2-adult-individual/week-1-encounters/WEEK1-WALKTHROUGH-AUDIT.md) کامل‌اند. گام بعد copy غیرحساس دیالوگ و گیت جدا برای متن حساس است.

این پوشه نقطه شروع عامل توسعه و مدیران است. وضعیت فعلی: **کشف نیازها و تدوین؛ آماده توسعه نهایی نیست**. فایل‌های قدیمی ریشه، ورودی تاریخی‌اند و به‌صرف وجود، مصوب محسوب نمی‌شوند.

## ترتیب مطالعه

1. [وضعیت و ادامه کار](00-project/STATUS.md)، [قفل مرحله اول](handoff/PHASE-1-PRODUCT-CONTENT-LOCK-ROUND-078.md)، [ممیزی نهایی بستن مرحله اول](handoff/PHASE-1-FINAL-CLOSURE-AUDIT-ROUND-078.md)، [ممیزی سلامت و اصلاح دامنه](00-project/PROJECT-HEALTH-AND-SCOPE-CORRECTION-2026-09-14.md) و [منشور](00-project/DOCUMENTATION-CHARTER.md).
2. [نیازهای تأییدشده](00-project/REQUIREMENTS.md)، [سؤالات باز](00-project/OPEN-QUESTIONS.md)، [کارهای معوق](00-project/DEFERRED-WORK.md) و [PRD مادر](product/PRD.md).
3. [دامنه نسخه اول](product/V1-RELEASE-SCOPE.md)، [نقشه کلان نسخه اول](game-design/journey/MASTER-FLOW-V1.md)، [طراحی مراحل](game-design/journey/PLAYER-JOURNEY.md) و [سیاست عمق تصمیم](00-project/DISCOVERY-DEPTH-AND-DECISION-POLICY.md).
   قفل‌های قطعی و تصمیم‌هایی که نباید دوباره پرسیده شوند در [قفل‌های محصول](00-project/CANONICAL-PRODUCT-LOCKS.md) ثبت شده‌اند. پایه مرحله دوم فردی در [مرحله دوم فردی بزرگسال](game-design/phase-2-adult-individual/README.md)، اعداد مصوب در [بسته تصمیم ۰۱](game-design/phase-2-adult-individual/PHASE-2-DECISION-BRIEF-01.md)، پنج Case Bible در [بسته کیس‌های مرحله دوم](game-design/cases/phase-2/README.md) و طرح جاری در [ساختار مرحله دوم](game-design/phase-2-adult-individual/PHASE-2-STRUCTURE-REVIEW-V1.md) قرار دارد.
4. [معماری نرم‌افزار](software-architecture/README.md)؛ تفکیک مصوب و پیش‌نویس را رعایت کنید.
5. [تصمیمات فنی مهدیار](technical-decisions-mahdiar/README.md).
6. [قرارداد کیفیت اسناد](quality/SPECIFICATION-STANDARD.md) و [چک‌لیست تحویل](handoff/DEVELOPMENT-READINESS.md).

برای سیستم دوره‌های آینده، از [بسته طراحی آموزش](game-design/systems/training/README.md)، [مرز معماری](software-architecture/services/training/TRAINING-PLATFORM-BOUNDARY.md) و [TD-008](technical-decisions-mahdiar/pending/TD-008-TRAINING-CATALOG-COMMERCE-AND-WEBSITE-INTEGRATION.md) شروع کنید.

برای ماه آزمایشی بالینی، از [راهنمای کیس‌ها](game-design/cases/README.md)، [نقشه ۵ کیس/۱۲ برخورد](game-design/cases/PHASE-1-CLINICAL-ROADMAP.md)، [پایلوت علمی سه کیس نماینده](content/scientific/PHASE-1-REPRESENTATIVE-SCIENTIFIC-PILOT.md) و [ماتریس گیت علمی پنج کیس](content/scientific/PHASE-1-CLINICAL-GATE-MATRIX.md) شروع کنید. تصمیم‌های محصول محسن در سطح لازم مرحله اول بسته‌اند؛ موارد باز این بخش متعلق به متخصصان یا مهدیارند.

برای مرحله دوم جاری، ابتدا [مرحله دوم فردی بزرگسال](game-design/phase-2-adult-individual/README.md)، سپس [بسته کیس‌ها و نقشه پروتکل](game-design/cases/phase-2/README.md) و [تصویر گروهی مراجعان](art-direction/concepts/phase-2/README.md) را بخوانید. کودک/نوجوان، زوج و تغییر حوزه نقشه راه آینده‌اند. معماری ذخیره و تعادل بارکاری در TD-009 منتظر مهدیار است.

## نقشه بخش‌ها

- product: دامنه، مخاطب، اولویت آموزشی و نیازهای محصول.
- game-design/journey، progression، systems و stages: جریان بازی، ماه آزمایشی، آموزش و شرح هر مرحله.
- content/scientific و dialogue: منبع، اعتبار علمی و شاخه‌های گفتگو.
- art-direction: طراحی بصری، صحنه و رفتار دیداری.
- software-architecture: طراحی سیستم، کلاینت، سرویس‌ها، مدل‌ها، پایگاه داده و قراردادها.
- technical-decisions-mahdiar: صف انتخاب‌های فنی و پاسخ‌های ثبت‌شده.
- discovery/mohsen: پرسش‌ها و نتیجه جلسات محتوایی.
- quality و handoff: معیار تکمیل، آزمون و انتقال مستقل.
- compliance/legal: ادعاهای حقوقی و وضعیت بررسی مستقل.
- demos: ثبت دموهای تأییدی؛ محصول نهایی نیستند.

پوشه‌های فرعی با کشف جزئیات گسترش می‌یابند. تعداد فایل شاخص کامل‌بودن نیست. هر نیاز باید منشأ، وضعیت، وابستگی و معیار پذیرش داشته باشد. برای بخش‌های باز به جای جواب ساختگی، سؤال یا تصمیم مسدودکننده ثبت می‌شود.


