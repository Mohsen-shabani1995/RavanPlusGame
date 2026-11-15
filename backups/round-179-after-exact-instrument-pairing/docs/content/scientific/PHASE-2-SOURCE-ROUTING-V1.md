# مسیریابی منابع علمی مرحله دوم — نسخه ۱

## وضعیت جاری — دور ۰۹۰، ۲۰۲۶/۰۹/۱۵

محسن دوباره تأکید کرد حالت‌ها/جزئیات مراجعان و طول درمان باید از پایگاه دانش استخراج و علمی بررسی شوند. [ممیزی هفت مراجع](source-reviews/ROUND-090-CLIENTS-AND-TREATMENT-EVIDENCE.md) و [manifest هفت فایل واقعاً خوانده‌شده](source-reviews/ROUND-090-KNOWLEDGE-SOURCE-MANIFEST.md) مرجع ادامه‌اند. مسیر نیلوفر/آرش بازخوانی کتابی گرفت؛ خطای ترکیب دو مدل اضطراب اجتماعی اصلاح و معیارهای قدیمی منابع خواب/اجتماعی از استفاده تشخیصی کنار گذاشته شدند. نگاشت منبع، پروتکل کامل همه پرونده‌ها نیست: manual منتخب، baselineهای تعیین‌نشده، منبع اختصاصی کامران و sign-off بازند.

گام بعد: برنامه منبع‌دار ادامه نیلوفر با معیار پایان، سپس آرش؛ سؤال‌های بسته هویت/ادامه دوباره مطرح نشوند. بخش‌های پایین سابقه استخراج اولیه‌اند، نه ادعای اعتبار علمی نهایی.

وضعیت: `initial_extraction_completed_for_five_new_case_bibles` / تاریخ: ۲۰۲۶/۰۹/۱۴؛ sign-off تخصصی انجام نشده است.

## هشدار وضعیت

inventory اولیه اکنون برای پنج Case Bible تازه با مطالعه بخش‌های مشخص از راهنمای افسردگی NICE، manual اضطراب اجتماعی، manual پانیک و راهنمای خواب NHLBI و با cross-check رسمی NICE/AASM تکمیل شده است. این کار نگاشت منبع است، نه اعتبارسنجی بالینی. بازه جلسه، فن، ابزار و ایمنی پیش از انتشار به sign-off متخصص نیاز دارند.

## مجموعه کاندید پایلوت

| حوزه | عنوان فایل کاندید در پایگاه دانش | استفاده موردنظر |
|---|---|---|
| افسردگی | `NICE_NG222_Depression_in_Adults_Treatment_and_Management.pdf` | انتخاب و طول مسیر، پایش، ending/relapse |
| افسردگی/فعال‌سازی | `Behavioral Activation for Depression A Clinicians Guide 2010.pdf` | rationale، activity monitoring، مداخله و خطاها |
| اضطراب اجتماعی | `Managing Social Anxiety A Cognitive-Behavioral Therapy Approach...pdf` | formulation، exposure/behavioral experiments و ساختار جلسه |
| اضطراب اجتماعی | `CBT for SAD.pdf` یا `socialmanual.pdf` | cross-check ساختار و تمرین‌ها |
| پانیک | `panicmanual.pdf` | چرخه پانیک، پایش و مداخلات مرحله‌ای |
| اختلالات اضطرابی | `The Treatment of Anxiety Disorders.pdf` | افتراق و مقایسه پروتکل‌ها |
| نگرانی | `Treating Generalized Anxiety Disorder.pdf` یا `gadmanual.pdf` | تطبیق قوس نیلوفر بدون تثبیت زودرس GAD |
| خواب | `Sleep - A Comprehensive Handbook.pdf` | ارزیابی/افتراق خواب و عوامل همراه |
| خواب | `NHLBI_Healthy_Sleep_Guide.pdf` و `NHLBI_Sleep_Diary.pdf` | آموزش پایه و diary، پس از بررسی تناسب استفاده |
| کیس‌های بالینی | `100 Cases in Psychiatry, Second Edition.pdf`، `Case Files Psychiatry.pdf` و `Core Clinical Cases in Psychiatry.pdf` | واقع‌گرایی presentation، افتراق و خطاهای رایج؛ نه کپی شخصیت/متن |

## روش استفاده

1. برای هر کیس ۲–۳ منبع اصلی و یک منبع cross-check انتخاب شود.
2. فیلدهای schema شامل موضوع، baseline، مصاحبه، افتراق، formulation، درمان، اخلاق، referral، خطای کارآموز، rubric و citation استخراج شوند.
3. تناقض‌ها و تفاوت جمعیت/بازار ثبت شوند.
4. فقط گزاره‌های صفحه‌پذیر وارد Case Bible شوند.
5. متن بازی تألیفی بماند و از کپی طولانی منابع جلوگیری شود.
6. منبع خارجی داخل بسته پروژه تکثیر نشود؛ فقط dependency و locator ثبت شود.

## وضعیت استخراج دور 083

1. مهین: صفحات depression/BA/CBT/risk/relapse نگاشت شد؛ منبع و Case Bible آماده review است.
2. روژان: چرخه، hierarchy/exposure و طول درمان نگاشت شد؛ Case Bible آماده review است.
3. فرهاد: چرخه، اجتناب، ارزیابی پزشکی و بازه تماس درمانی نگاشت شد؛ Case Bible آماده review است.
4. شیوا: تاریخچه/diary/افتراق و CBT-I نگاشت شد؛ Case Bible آماده review است.
5. کامران: Case Bible ایمنی/انتقال ساخته شد، اما منبع تخصصی تنظیم هیجان/خشونت هنوز باید جدا انتخاب شود.
6. نیلوفر و آرش در دور بعد به‌عنوان پرونده‌های ادامه‌دار با همین schema به‌روزرسانی می‌شوند.

locatorهای دقیق در `docs/game-design/cases/phase-2/SOURCE-AND-PROTOCOL-MAP.md` ثبت شده‌اند.

پوشه `D:\work\پایگاه دانش` در تمام مراحل فقط خواندنی می‌ماند. هر متن یا جدول مشتق‌شده فقط در workspace بازی نوشته می‌شود.
