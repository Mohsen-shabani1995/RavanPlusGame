# خط مبنای معماری — تصمیم‌ها و طرح اجرایی مستند

## یادداشت مقدم 2026-09-17

[دستور جدید مهدیار](../../technical-decisions-mahdiar/sessions/2026-09-17-CONTENT-FIRST-AND-ARCHITECTURE-DEFERRED.md) انتخاب نهایی معماری/استک/ذخیره را تا تثبیت محتوا معوق کرد و بسته اخیر بک‌اند را تأیید نکرد. جدول پایین ثبت سابقه 2026-09-15 و ورودی مقایسه بعدی است؛ برای بازی ویندوز، وب‌سایت و سرویس‌ها معماری واحد نهایی فرض نشود. هیچ انتخاب جایگزین یا اجرای تازه در این اصلاح وجود ندارد.

نسخه 1.0 / تاریخ بررسی فناوری: 2026-09-15 / فاز: documentation-only.

منشأ مصوبات: [جلسه مهدیار](../../technical-decisions-mahdiar/sessions/2026-09-15-CORE-ARCHITECTURE-RESPONSE.md). تفکیک مهم: سه‌سطح AI، ثبت جامع داده بازی و اصول آنلاین/ماژولار مصوب‌اند؛ توپولوژی زیر و ASP.NET Core انتخاب طراحیِ پیشنهادی دستیارند و هنوز benchmark/استقرار نشده‌اند.

## خط مبنا و انتخاب فناوری

| حوزه | تصمیم/پیشنهاد | وضعیت و شرط تثبیت |
|---|---|---|
| کلاینت | Unreal 5.8.2، Windows x64؛ C++ هسته، Blueprint/Data Assets محتوا، UMG/CommonUI رابط | تأیید پیشنهاد baseline؛ سازگاری نسخه/plugin و build روی مقصد هنوز آزمون نشده |
| سرویس محصول | ASP.NET Core روی .NET 10 LTS | پیشنهاد فعلی دستیار پس از درخواست ارزیابی مهدیار؛ جایگزینی مدل قدیمی ASP.NET Framework منظور نیست؛ انتخاب نهایی در TD-003 |
| داده تراکنشی | PostgreSQL با مالکیت جدولی هر ماژول | جهت پذیرفته‌شده؛ نسخه، ORM و میزبان هنوز تعیین نشده |
| cache کلاینت | SQLite تراکنشی، حفاظت داده محلی و کلید وابسته به سیستم‌عامل/حساب | جهت پذیرفته‌شده؛ SQLite خام خودبه‌خود رمزنگاری نیست؛ روش رمزنگاری و مدیریت کلید باید انتخاب و آزمون شود |
| API | HTTPS، REST/JSON نسخه‌دار | مسیرهای کنترل محصول؛ RPC/replication بازی چندنفره آینده نیست |
| داده حجیم و dataset | ذخیره شیء، pipeline غیرهمزمان، worker جدا | طرح پیشنهادی؛ فروشنده/فرمت نهایی با TD-003/004 |
| AI | adapter محلی و gateway ابری مستقل، محتوا غالباً AUTHORED | جهت مصوب؛ مدل/runtime/provider باز |
| ساخت و حمل | Git + Git LFS برای فایل‌های مناسب، manifest مجوز و نسخه، نصب Windows | سیاست پذیرفته؛ نصب/مخزن/CI در این فاز ساخته نمی‌شود |

طبق [سیاست رسمی .NET](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)، .NET 10 خط LTS فعال با پایان پشتیبانی 14 November 2028 است. patch دقیق هنگام آغاز توسعه دوباره بررسی و pin می‌شود. انتخاب LTS به معنی بی‌نیازی از patch و migration نیست. وجود نسخه جدیدتر/preview الزام مهاجرت نیست.

پیشنهاد ASP.NET Core از نیازهای مشخص این محصول می‌آید: API هویت/لایسنس، تراکنش و قواعد دامنه، قراردادهای typed و worker. گزینه‌های TypeScript/NestJS، Java/Spring و Go نیز قابل بررسی‌اند؛ هیچ‌یک در این پروژه benchmark نشده‌اند. معیار تغییر پیشنهاد: مهارت تیم مقصد، پشتیبانی، هزینه عملیات، دسترس‌پذیری میزبانی و نتیجه آزمون بار. «بهترین در دنیا» یا برتری کاراییِ اثبات‌نشده ادعا نمی‌شود.

## توپولوژی پیشنهادی شروع

یک بک‌اند ماژولار قابل استقرار با worker غیرهمزمان؛ سرویس inference سنگین/ثالث پشت adapter و خارج از تراکنش بازی. این یک modular monolith با مرزهای قابل استخراج است، نه الزام microservice برای هر جدول. تفکیک منطقی از توزیع فیزیکی جداست؛ این رویکرد با [راهنمای معماری Microsoft](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures) سازگار است، ولی تطبیق آن با روان‌پلاس تصمیم طراحی ماست.

| ماژول/مالک داده | مسئولیت | قرارداد مرزی |
|---|---|---|
| Identity & Access | حساب و نشست و ارتباط حساب با شناسه مستعار | Token/AccessDecision؛ رزومه داستانی هویت احراز‌شده نیست |
| Entitlements | مجوز محصول، قواعد دسترسی | EntitlementDecision؛ نتیجه آموزشی ایجاد نمی‌کند |
| Consent & Data Governance | نسخه متن اطلاع‌رسانی، receipt، دامنه استفاده و درخواست حقوق داده | ProcessingAuthorization؛ جدا از پیشنهاد شغلی در داستان |
| Career & Progress | جریان مرحله/تقویم/قرارداد داستانی/رزومه و پاداش | commands با expected_revision |
| Case Encounters | پرونده خیالی طولی، برنامه قبلی، note_version و تکمیل جلسه | EncounterCompletion؛ اطلاعات پنهان از view بازیکن جدا |
| Learning & Review | rubric، شواهد مهارت و بازخورد نسخه‌دار | ReviewResult؛ تشخیص روانی واقعی بازیکن نیست |
| Content Catalog | manifest، شاخه‌های تأییدشده و نسخه سازگار | PublishedContentPackage؛ فایل خام کتاب سرو نمی‌کند |
| Activity Ingestion | رخدادهای جامع و receipt تحویل | EventBatchReceipt؛ پاسخ کلاینت معتبر فرض نمی‌شود |
| Dataset Pipeline | lineage، کیفیت، پالایش و snapshot مجاز | DatasetManifest؛ دسترسی مستقیم همه کارکنان به raw نیست |
| AI Orchestration | وظیفه مجاز، زمینه، بودجه، provider و validation | AIJob/AIResult؛ حق تغییر مستقیم state ندارد |

Training/Commerce و ارتباطات مرکز مرزهای موجود خود را حفظ می‌کنند. تجارت دوره نباید gate درمان پایه یا ایمنی شود. جدول ماژول‌ها به معنی محصول دارای پنل تولیدی یا خدمت پزشکی واقعی نیست.

## جریان قابل اتکا

1. برنامه UI اتصال/شرایط را نشان می‌دهد؛ حساب و مجوز به روش مصوب بعدی بررسی می‌شوند. receipt داده قبل از شروع ثبت محتوای بازی گرفته می‌شود. ورود آفلاین بسته است.
2. محتوای منتشرشده و پیشرفت سروری با version/revision گرفته می‌شوند. encounter فعال به نسخه محتوا/rubric pin می‌شود.
3. هر عمل معنایی در journal/cache تراکنشی ثبت و برای سرور صف می‌شود. وضعیت provisional از confirmed جداست؛ local LLM هیچ قدرت اعطای مجوز یا نتیجه نهایی ندارد.
4. پایان encounter یک command با idempotency key و expected revision می‌فرستد. وضعیت encounter، note_version، شواهد/پیشرفت لازم و outbox پیام در تراکنش مشترکِ محدوده تعریف‌شده ثبت می‌شوند. نتیجه تحلیلی سنگین به این تراکنش وابسته نیست.
5. worker از outbox به ingestion/گزارش/dataset می‌رساند. تحویل at-least-once با deduplication طراحی می‌شود؛ exactly-once سراسری وعده داده نمی‌شود.
6. هنگام قطع، پاسخ محفوظ و اتصال مجدد طبق TD-002 است. رد مجوز، خرابی سرویس و صف پر سه حالت جدا با پیام درست دارند؛ هیچ‌کدام silently داده را پاک نمی‌کند.

اگر ماژولی بعداً جدا شود، اتمیک‌بودن میان سرویس‌ها خودکار باقی نمی‌ماند؛ workflow/compensation و projection باید بازطراحی شود. این ریسک باید قبل از استخراج سرویس پذیرفته و تست شود.

## SOLID و قراردادهای قابل آزمون

- مسئولیت واحد: scene نمایش را کنترل می‌کند، rubric محاسبه را و repository ذخیره را؛ UI مستقیماً جدول یا provider را صدا نمی‌زند.
- توسعه‌پذیری: هر provider محلی/ابری پشت interface مشترک task-specific است؛ تعویض آن محتوای کیس یا قرارداد عمومی را نمی‌شکند.
- جایگزینی: همه adapterها حالت success/invalid/timeout/unavailable/cancelled یکسان و بدون side effect پنهان دارند؛ آزمون contract مشترک لازم است.
- interface کوچک: `IIntentClassifier` با `IContentPublisher` یا `IEntitlementService` یکی نیست؛ مدل به دلیل نیاز یک وظیفه، دسترسی همه سامانه نمی‌گیرد.
- وارونگی وابستگی: قواعد دامنه به Unreal widget، SDK مدل یا ORM وابسته نیستند. infrastructure قراردادهای دامنه را پیاده می‌کند.
- هر ماژول مالک migration و جدول خود است؛ نوشتن در جدول ماژول دیگر ممنوعِ طراحی است. schema تفصیلی و انطباق آن با dictionary موجود در گام بعد نوشته می‌شود.

## مقیاس‌پذیری مبتنی بر اندازه‌گیری

APIهای بدون session affinity اجباری و workerهای مستقل قابل افزایش نمونه باشند؛ وضعیت پایدار خارج process است. event partition/index، cache، replicas یا broker اختصاصی تنها با گلوگاه اندازه‌گیری‌شده اضافه شوند. PostgreSQL منبع تراکنش است؛ queryهای حجیم دیتاست نباید مسیر license/progress را مختل کنند.

برای ظرفیت: `events/day = DAU × active_seconds/player/day × semantic_events/second`؛ حجم raw از اندازه متوسط event + text و ضریب retry محاسبه شود؛ سپس replication/index/backup/retention جدا اضافه شوند. DAU/CCU، latency هدف، RPO/RTO و هزینه سقف هنوز مجهول‌اند، نه صفر یا بی‌نهایت. logging خام همه کلیدهای صفحه‌کلید برای افزایش مصنوعی نرخ رخداد فرض نشده است.

قبل از تثبیت stack: آزمون ثبت اتمیک و replay، دسترسی بین حساب‌ها، قطع اینترنت، فشار ingestion همزمان با ورود/ذخیره، بازیابی backup، مهاجرت محتوا، فارسی و مدل روی سیستم حداقلی. تغییر این خط مبنا نیاز ADR با دلیل/اثر/شواهد دارد. هیچ آزمون اجرایی این سند انجام نشده است.

## انتقال آینده

[مرز بازی آنلاین آینده](ONLINE-FUTURE-BOUNDARY.md) توضیح می‌دهد کدام قسمت‌ها قابل استفاده مجددند و کدام هزینه جدید خواهند داشت. server-authoritative progression امروز، به‌تنهایی backend بازی چندنفره realtime نیست.
