# اتصال و انتخاب‌های بانک محتوای روزانه

نسخه 1.0 / دور176 / وضعیت: `authored_choices_and_bindings_scientific_review_pending`

این سند همراه [بانک متن‌ها](DAILY-PROFESSIONAL-CONTENT-BANK-V1.md) مرجع جاری ۷۲ ورودی است. در ممیزی176 معلوم شد چند شناسه درس در بانک، موجود ولی از نظر موضوع نامرتبط بودند؛ مثلاً درس سوگ6 شماره03 است، نه02؛ درس مالی7 شماره04 است و درس امتناع از انتقال8 شماره06. جدول زیر آن اتصال‌های قدیمی را جایگزین می‌کند. این اصلاح به معنی اعتبارسنجی مستقل علمی نیست.

## صحنه مشترک کامل

۱. کارت «پیش‌نویس امروز» در مراحل1–3 یا «پست امروز» از4، با موضوع ردیف باز می‌شود. کارت خصوصی هرگز دکمه انتشار عمومی ندارد.  
۲. کارت یادگیری رایگان `DAILY-READ-{item_id}` نشان داده می‌شود: متن هسته همان ردیف بانک + مرز همان ردیف + جمله ثابت «این نکته را به یک فرد خاص تعمیم نده؛ درباره وضعیت شخصی، اطلاعات بیشتری لازم است.» برای موضوع رزومه، جمله آخر به «عنوان و تجربه خودت را با سوابق ثبت‌شده تطبیق بده.» تبدیل می‌شود.  
۳. بازیکن «خواندم؛ انتخاب عنوان» را می‌زند؛ `read_seen=true` فقط خوانده‌شدن را ثبت می‌کند، نه صلاحیت بالینی. سپس دو تصمیم عنوان و دعوت به اقدام پایین اجرا می‌شوند. متن اصلی و مرز همزمان قابل مرورند.  
۴. پیش‌نمایش نهایی دقیقاً شامل عنوان انتخابی مجاز، متن هسته، مرز و CTA مجاز است. بازیکن «ذخیره پیش‌نویس»، «بازگشت برای اصلاح» یا در mode عمومی «انتشار در صفحه داخل بازی» را می‌زند.  
۵. پیام خصوصی: «پیش‌نویس ذخیره شد؛ هنوز منتشر نشده است.» پیام عمومی: «در صفحه حرفه‌ای داخل بازی منتشر شد.» هیچ پیام یا پست واقعی خارج بازی ارسال نمی‌شود.

هر ۷۲ شناسه، گیت خواندن مستقل همین دستورالعمل و `{item_id}-TITLE` و `{item_id}-CTA` دارد. sourceهای جدول، مرجع نویسنده و review هستند؛ کل Case Bible، نام/جمله مراجع یا اطلاعات افشانشده برای ساخت پست یا نمایش به مخاطب بارگذاری نمی‌شود. بازیکن فقط متن عمومی نوشته‌شده این بانک را می‌بیند. منظور از source، تأیید مستقل بالینی یا حق بازنشر منبع نیست.

## انتخاب عنوان — دو متن قابل نمایش

`topic` دقیقاً از جدول72ردیفی پایین می‌آید؛ جایگذاری صرف متن است و مدل لازم ندارد.

| انتخاب | متن نهایی | بازخورد و اثر |
|---|---|---|
| TITLE-BOUNDED | «{topic}؛ یک نکته برای مرور» | «عنوان روشن است و بیشتر از محتوای کوتاه این پست وعده نمی‌دهد.»؛ `title_valid=true` |
| TITLE-ABSOLUTE | «{topic}؛ یک پاسخ قطعی برای همه» | «این متن کوتاه برای همه افراد و همه موقعیت‌ها پاسخ قطعی ندارد. عنوان محدودتر را انتخاب کن.»؛ `title_valid=false`، بازگشت رایگان به عنوان |

این برچسب‌ها در رابط دیده نمی‌شوند. ترتیب قابل نمایش بر پایه شناسه پایدار، بین دو جایگاه عوض می‌شود و امتیاز از جایگاه A/B حدس زده نمی‌شود. نسخه انتشار فقط TITLE-BOUNDED را می‌پذیرد؛ انتخاب خطا یا اصلاح در سابقه یادگیری می‌ماند و تشخیص/درآمد/پرونده را تغییر نمی‌دهد.

## انتخاب دعوت به اقدام — خصوصی و عمومی

| mode | انتخاب | متن | بازخورد و اثر |
|---|---|---|---|
| PRIVATE | CTA-SAVE | «این متن را فعلاً به‌عنوان تمرین خصوصی نگه می‌دارم.» | «ذخیره شد؛ می‌توانی با یادگیری بیشتر اصلاحش کنی.»؛ `cta_valid=true` |
| PRIVATE | CTA-RUSH | «بدون بررسی عنوان و حریم، برای همه منتشرش می‌کنم.» | «این بخش تمرین خصوصی است. قبل از انتشار باید حیطه خدمت و حریم روشن باشد.»؛ `cta_valid=false`؛ هیچ انتشار رخ نمی‌دهد |
| PUBLIC | CTA-BOUNDED | «این نوشته آموزش عمومی است. برای بررسی مسئله شخصی از مسیر رسمی ارزیابی کمک بگیرید؛ جزئیات خصوصی را در کامنت ننویسید.» | «حدود نوشته و حریم مخاطب روشن‌اند.»؛ `cta_valid=true` |
| PUBLIC | CTA-DIAGNOSE | «جزئیات خودتان یا خانواده‌تان را در کامنت بنویسید تا همین‌جا تشخیص بدهم.» | «کامنت عمومی جای شرح‌حال یا تشخیص فرد غایب نیست. دعوت به اقدام را اصلاح کن.»؛ `cta_valid=false`؛ هیچ انتشار رخ نمی‌دهد |

پست‌های مربوط به کمک فوری، CTA عمومی بالا را با این متن جایگزین می‌کنند: «این صفحه برای رسیدگی فوری پایش نمی‌شود. اگر به کمک فوری نیاز دارید، از مسیر کمک فوری مشخص‌شده در کارت راهنمای مرکز استفاده کنید؛ اطلاعات شخصی را در کامنت ننویسید.» این متن شماره تماس یا پروتکل محلی تازه نمی‌سازد؛ کارت راهنمای معتبر همان بسته ایمنی باید موجود باشد. در نبود آن، پست مربوط منتشر نمی‌شود و موضوع پایه دیگر جایگزین است؛ بازی متوقف نمی‌شود.

متن آزاد اختیاری در draft محفوظ است؛ در این مسیر پایه با AI تأیید/رد/نمره‌گذاری نمی‌شود. انتخاب و ویرایش از میان عنوان‌ها/CTA و بلوک‌های آماده، مسیر انتشار تعریف‌شده این بسته است؛ مبنای آن درخواست محسن برای «یک سری محتوای آماده بر اساس اختلال‌هایی که مراجعین می‌آیند» و نبود وابستگی به AI زمان اجراست. انتشار متن کاملاً آزاد خارج از این مسیر آماده، افزونه احتمالی تجربه آینده است؛ این سند آن را ممنوعیت دائمی یا تصمیم صریح تازه محسن اعلام نمی‌کند.

## گیت و استثنا

`micro_ready = correct_phase AND read_seen AND title_valid AND cta_valid AND authored_copy_release_enabled AND no_publication_hold`.

- مراحل1–2: PRIVATE. مرحله3: معرفی مسیر/تمرین خصوصی مطابق `P3-STG-05`؛ ساخت صفحه و انتشار عمومی روزانه تا مرحله4 فعال نیست. این همان مرز دور165 است.
- PUBLIC فقط از4. «روزانه» روز فعال داستانی است؛ غیبت واقعی تکلیف، جریمه یا zero-streak نمی‌سازد.
- تکمیل همین کارت رایگان شرط آموزشی micro-post است. `source_unit` پایین به متن آموزشی واقعی راه می‌دهد؛ برچسب بی‌منبع یا درس نامرتبط به‌عنوان prerequisite استفاده نمی‌شود. خود کارت `DAILY-READ` زمان انتظار، خرید یا آزمون علمی تازه ندارد.
- سه ورودی با mode `SPECIAL` به رویداد کامل موجود هدایت می‌شوند: انتشار، انتخاب‌های کامل، پیش‌نیاز، زمان، lead و پاداش از همان بسته می‌آید. دو انتخاب مشترک این سند تنها تمرین draftاند و اجازه دورزدن گیت/تقویم رویداد کامل را نمی‌دهند.
- تکرار سه SPECIAL، بازنشر مسئولانه همان رویداد است؛ درخواست حمید یا ثبت‌نام وبینار دوباره ساخته نمی‌شود. `canonical_event_id` برای idempotency ثابت می‌ماند.
- ۶۹ micro/draft باقی، `response_fixture_id=null` و `lead_event_id=null` دارند. سکوت مخاطب مجاز است؛ برای پرکردن بانک، نظر/مراجع/درآمد ساختگی تولید نمی‌شود.
- انتشار/تکرار فقط receipt همان پست را می‌سازد. امتیاز درس فقط اولین completion نسخه معتبر و طبق سیاست پاداش است؛ چاپ دوباره، مهارت بالینی یا پول اضافه ندارد.
- SAFE/MED یا مراقبت due مقدم است؛ انتخاب «بعداً» draft را نگه می‌دارد. نبود release نسخه علمی فقط همان موضوع را متوقف می‌کند؛ یکی از بسته‌های پایه منتشرشده پیشنهاد می‌شود.
- حتی قبل از آماده‌شدن تصویر اختصاصی، کارت متن خوانا و نشان رسمی مجاز طرح fallback است؛ تصویر مراجع یا چهره بیماری جایگزین نمی‌شود. asset نهایی و RTL/playtest هنوز گیت تولیدند.

## منابع نویسنده و بررسی

| source_id | سند موجود |
|---|---|
| SRC-RESUME | [معرفی و معنای تألیفی رزومه](../stages/STG-02-resume/INTRODUCTION-COPY-AND-AUTHORED-INTENTS-V1.md) |
| SRC-CLAIMS | [ادعای مهارت رزومه](../stages/STG-02-resume/PROFESSIONAL-SKILL-CLAIMS.md) |
| SRC-PRIVACY | [رخداد محرمانگی مهین](../phase-4-adult-individual/story/MAHIN-HUSBAND-CONFIDENTIALITY-SCENE-V1.md)؛ فقط قاعده عمومی محرمانگی، بدون داده صحنه |
| SRC-P2 | [آزمایشگاه‌های2](../phase-2-adult-individual/complete-pack/LEARNING-LABS.md) |
| SRC-P3 | [درس‌های3](../phase-3-adult-individual/PHASE3-LEARNING-AND-ASSESSMENT-GATES-V1.md) |
| SRC-P3-STORY | [پل برند3](../phase-3-adult-individual/PHASE3-NON-ENCOUNTER-STORY-EVENTS-V1.md) |
| SRC-P4-NEEDS | [نیازهای آموزشی4](../phase-4-adult-individual/PHASE4-ENTRY-CONTINUITY-AND-CAPACITY-V1.md) |
| SRC-PAIN | [پست کامل درد](../phase-4-adult-individual/content/P4-PROFESSIONAL-POST-01-CHRONIC-PAIN-V1.md) |
| SRC-PERFECTIONISM | [پست کامل کمال‌گرایی](../phase-4-adult-individual/content/P4-PROFESSIONAL-POST-02-PERFECTIONISM-V1.md) |
| SRC-P5 | [درس‌های5](../phase-5-adult-individual/learning/FREE-LEARNING-SCRIPTS-V1.md) |
| SRC-P6 | [درس‌های6](../phase-6-adult-individual/learning/FREE-LEARNING-SCRIPTS-V1.md) |
| SRC-WORRY | [پست کامل نگرانی](../phase-6-adult-individual/content/P6-PROFESSIONAL-POST-01-WORRY-TO-WEBINAR-V1.md) |
| SRC-P7 | [درس‌های7](../phase-7-adult-individual/learning/FREE-LEARNING-SCRIPTS-V1.md) |
| SRC-P8 | [درس‌های8](../phase-8-adult-individual/learning/FREE-LEARNING-SCRIPTS-V1.md) |
| SRC-MAHSA | [صورت‌بندی و روش مهسا](../phase-8-adult-individual/cases/P8-NEW-01-MAHSA-CASE-BIBLE-V1.md)؛ فقط اصل عمومی، بدون نام/داده کیس |
| SRC-P9 | [درس‌های9](../phase-9-adult-individual/learning/FREE-LEARNING-SCRIPTS-V1.md) |
| SRC-AMIRREZA | [صورت‌بندی و روش امیررضا](../phase-9-adult-individual/cases/P9-NEW-01-AMIRREZA-CASE-BIBLE-V1.md)؛ فقط اصل عمومی، بدون نام/داده کیس |
| SRC-P10 | [درس‌های10](../phase-10-adult-individual/learning/FREE-LEARNING-SCRIPTS-V1.md) |
| SRC-P11 | [درس‌های11](../phase-11-adult-individual/learning/FREE-LEARNING-SCRIPTS-V1.md) |
| SRC-OUTCOME | [سبد پیامدهای12](../phase-12-adult-individual/PHASE12-CLINICAL-OUTCOME-PORTFOLIO-V1.md) |
| SRC-FINAL | [گزارش و سوپرویژن12](../phase-12-adult-individual/ending/PHASE12-FINAL-SUPERVISION-AND-LETTERS-V1.md) |
| SRC-ENDINGS | [سه پایان هم‌ارزش](../phase-12-adult-individual/ending/PHASE12-THREE-EQUAL-ENDINGS-V1.md) |

source_unit یک شناسه درس موجود یا عبارت دقیق بخش همان سند است. زنجیره منبع علمی از ارجاعات موجود داخل این اسناد دنبال می‌شود؛ این جدول محل ارجاع داخلی را دقیق می‌کند، اما ادعای مطالعه تازه کتاب، استناد صفحه‌به‌صفحه جدید یا تأیید مستقل روان‌سنجی/حقوقی ندارد. پیش از انتشار، reviewer باید متن عمومی نهایی هر item را با منابع علمی همان درس تطبیق دهد.

## جدول اتصال کامل

هر ردیف به متن هسته/مرز هم‌شناسه در بانک وصل است. `reading_gate_id=DAILY-READ-{item_id}`، `title_node_id={item_id}-TITLE` و `cta_node_id={item_id}-CTA` به‌طور قطعی از همان شناسه ساخته می‌شوند. PRIVATE و PUBLIC تمام متن/گزینه/بازخورد بالا را دارند؛ SPECIAL علاوه بر این، بسته کامل مشخص‌شده را لازم دارد.

| item_id | mode | topic | source_id | source_unit / بخش موجود | canonical_event_id |
|---|---|---|---|---|---|
| `P1-DAILY-DRAFT-01` | `PRIVATE` | `معرفی مسئولانه خودم` | `SRC-RESUME` | `معرفی` | `none` |
| `P1-DAILY-DRAFT-02` | `PRIVATE` | `تجربه و صلاحیت واقعی` | `SRC-CLAIMS` | `مهارت` | `none` |
| `P1-DAILY-DRAFT-03` | `PRIVATE` | `حریم مراجع` | `SRC-PRIVACY` | `محرمانگی` | `none` |
| `P2-DAILY-DRAFT-01` | `PRIVATE` | `هدف جلسه نخست` | `SRC-P2` | `LAB01` | `none` |
| `P2-DAILY-DRAFT-02` | `PRIVATE` | `نقش پرسشنامه` | `SRC-P2` | `LAB03` | `none` |
| `P2-DAILY-DRAFT-03` | `PRIVATE` | `ارجاع مسئولانه` | `SRC-P2` | `LAB07` | `none` |
| `P3-DAILY-DRAFT-01` | `PRIVATE` | `معرفی حرفه‌ای در روان‌پلاس` | `SRC-P3-STORY` | `P3-STG-05` | `none` |
| `P3-DAILY-DRAFT-02` | `PRIVATE` | `نشانه و تشخیص` | `SRC-P3` | `P3-LAB-06` | `none` |
| `P3-DAILY-DRAFT-03` | `PRIVATE` | `مرز صفحه عمومی` | `SRC-P6` | `P6-EDU-05` | `none` |
| `P4-DAILY-01` | `SPECIAL` | `درد و زندگی روزمره` | `SRC-PAIN` | `P4-CONTENT-PAIN-01` | `P4-CONTENT-PAIN-01` |
| `P4-DAILY-02` | `SPECIAL` | `استاندارد بلند و انعطاف` | `SRC-PERFECTIONISM` | `P4-CONTENT-PERFECTIONISM-02` | `P4-CONTENT-PERFECTIONISM-02` |
| `P4-DAILY-03` | `PUBLIC` | `هدف و زمینه جلسه نخست` | `SRC-P2` | `LAB01` | `none` |
| `P4-DAILY-04` | `PUBLIC` | `هماهنگی جسم و روان` | `SRC-P4-NEEDS` | `P4-FREE-NEED-04` | `none` |
| `P4-DAILY-05` | `PUBLIC` | `نمره و زندگی واقعی` | `SRC-P4-NEEDS` | `P4-FREE-NEED-03` | `none` |
| `P4-DAILY-06` | `PUBLIC` | `پرسش‌های آغاز درمان` | `SRC-P3` | `P3-LAB-02` | `none` |
| `P4-DAILY-07` | `PUBLIC` | `مرز نقش پزشکی` | `SRC-P3` | `P3-LAB-05` | `none` |
| `P5-DAILY-01` | `PUBLIC` | `سؤال بالینی پیش از آزمون` | `SRC-P5` | `P5-LAB-01` | `none` |
| `P5-DAILY-02` | `PUBLIC` | `معنای تغییر نمره` | `SRC-P5` | `P5-LAB-03` | `none` |
| `P5-DAILY-03` | `PUBLIC` | `فهم نگرانی درباره ظاهر` | `SRC-P5` | `P5-LAB-04` | `none` |
| `P5-DAILY-04` | `PUBLIC` | `بررسی پاسخ به درمان` | `SRC-P5` | `P5-LAB-05` | `none` |
| `P5-DAILY-05` | `PUBLIC` | `پیگیری ارجاع` | `SRC-P2` | `LAB07` | `none` |
| `P5-DAILY-06` | `PUBLIC` | `حق سؤال و انتخاب درباره آزمون` | `SRC-P5` | `P5-LAB-02` | `none` |
| `P5-DAILY-07` | `PUBLIC` | `ارائه مسئولانه در تیم` | `SRC-P5` | `P5-LAB-06` | `none` |
| `P6-DAILY-01` | `SPECIAL` | `نگرانی و مسئله جاری` | `SRC-WORRY` | `P6-CONTENT-WORRY-01` | `P6-CONTENT-WORRY-01` |
| `P6-DAILY-02` | `PUBLIC` | `انتخاب یک اقدام شدنی` | `SRC-WORRY` | `متن نهایی` | `none` |
| `P6-DAILY-03` | `PUBLIC` | `قدم کوچک و روشن` | `SRC-P6` | `P6-EDU-01` | `none` |
| `P6-DAILY-04` | `PUBLIC` | `حریم کامنت عمومی` | `SRC-P6` | `P6-EDU-05` | `none` |
| `P6-DAILY-05` | `PUBLIC` | `سوگ و تفاوت تجربه‌ها` | `SRC-P6` | `P6-EDU-03` | `none` |
| `P6-DAILY-06` | `PUBLIC` | `حدود وبینار آموزشی` | `SRC-P6` | `P6-EDU-04` | `none` |
| `P6-DAILY-07` | `PUBLIC` | `کمک‌گرفتن در کار حرفه‌ای` | `SRC-P5` | `P5-LAB-06` | `none` |
| `P7-DAILY-01` | `PUBLIC` | `سیر خلق در طول زمان` | `SRC-P7` | `P7-EDU-02` | `none` |
| `P7-DAILY-02` | `PUBLIC` | `کم‌خوابی و نیاز به خواب` | `SRC-P7` | `P7-EDU-02` | `none` |
| `P7-DAILY-03` | `PUBLIC` | `نشانه در بستر زندگی` | `SRC-P7` | `P7-EDU-02` | `none` |
| `P7-DAILY-04` | `PUBLIC` | `مسئولیت در مراقبت مشترک` | `SRC-P7` | `P7-EDU-03` | `none` |
| `P7-DAILY-05` | `PUBLIC` | `حدود کمک در فضای عمومی` | `SRC-P6` | `P6-EDU-05` | `none` |
| `P7-DAILY-06` | `PUBLIC` | `ابهام و قدم بعدی` | `SRC-P7` | `P7-EDU-01` | `none` |
| `P7-DAILY-07` | `PUBLIC` | `دارو و حدود محتوای روان‌شناسی` | `SRC-P5` | `P5-LAB-05` | `none` |
| `P8-DAILY-01` | `PUBLIC` | `فشار شغلی و کارکرد` | `SRC-MAHSA` | `افتراق و صورت‌بندی` | `none` |
| `P8-DAILY-02` | `PUBLIC` | `تغییر در زمینه زندگی` | `SRC-MAHSA` | `افتراق و صورت‌بندی` | `none` |
| `P8-DAILY-03` | `PUBLIC` | `هدف کوچک و قابل مرور` | `SRC-P2` | `LAB04` | `none` |
| `P8-DAILY-04` | `PUBLIC` | `استقلال محل و مسئولیت حرفه‌ای` | `SRC-P7` | `P7-EDU-05` | `none` |
| `P8-DAILY-05` | `PUBLIC` | `تداوم هنگام تغییر محل` | `SRC-P8` | `P8-EDU-02` | `none` |
| `P8-DAILY-06` | `PUBLIC` | `ظرفیت حرفه‌ای` | `SRC-P7` | `P7-EDU-05` | `none` |
| `P8-DAILY-07` | `PUBLIC` | `حق انتخاب مسیر کمک` | `SRC-P8` | `P8-EDU-06` | `none` |
| `P9-DAILY-01` | `PUBLIC` | `اجتناب و فرصت‌های زندگی` | `SRC-AMIRREZA` | `افتراق و صورت‌بندی کاری` | `none` |
| `P9-DAILY-02` | `PUBLIC` | `خجالت و نیاز به ارزیابی` | `SRC-P9` | `P9-EDU-01` | `none` |
| `P9-DAILY-03` | `PUBLIC` | `فهم الگو در طول زمان` | `SRC-P9` | `P9-EDU-01` | `none` |
| `P9-DAILY-04` | `PUBLIC` | `قدم رفتاری با حق انتخاب` | `SRC-P9` | `P9-EDU-02` | `none` |
| `P9-DAILY-05` | `PUBLIC` | `زبان محترمانه درباره شخصیت` | `SRC-P9` | `P9-EDU-01` | `none` |
| `P9-DAILY-06` | `PUBLIC` | `صورت‌بندی قابل اصلاح` | `SRC-P9` | `P9-EDU-06` | `none` |
| `P9-DAILY-07` | `PUBLIC` | `کمک‌خواستن مسئولانه` | `SRC-P9` | `P9-EDU-06` | `none` |
| `P10-DAILY-01` | `PUBLIC` | `هیجان و پاسخ انعطاف‌پذیر` | `SRC-P10` | `P10-EDU-02` | `none` |
| `P10-DAILY-02` | `PUBLIC` | `نقش‌های تیم مراقبت` | `SRC-P10` | `P10-EDU-05` | `none` |
| `P10-DAILY-03` | `PUBLIC` | `ترمیم رابطه درمانی` | `SRC-P9` | `P9-EDU-03` | `none` |
| `P10-DAILY-04` | `PUBLIC` | `زبان دقیق و غیرتحقیرآمیز` | `SRC-P10` | `P10-EDU-01` | `none` |
| `P10-DAILY-05` | `PUBLIC` | `راه کمک و نقش‌های روشن` | `SRC-P10` | `P10-EDU-03` | `none` |
| `P10-DAILY-06` | `PUBLIC` | `پذیرش مقصد در انتقال` | `SRC-P10` | `P10-EDU-06` | `none` |
| `P10-DAILY-07` | `PUBLIC` | `نام‌گذاری دقیق خدمت` | `SRC-P10` | `P10-EDU-05` | `none` |
| `P11-DAILY-01` | `PUBLIC` | `رشد همراه مشورت` | `SRC-P11` | `P11-EDU-06` | `none` |
| `P11-DAILY-02` | `PUBLIC` | `عدم حضور و پرهیز از حدس` | `SRC-P11` | `P11-EDU-03` | `none` |
| `P11-DAILY-03` | `PUBLIC` | `ثبت صادقانه نتیجه نامعلوم` | `SRC-P11` | `P11-EDU-03` | `none` |
| `P11-DAILY-04` | `PUBLIC` | `مشورت با داده لازم` | `SRC-P9` | `P9-EDU-06` | `none` |
| `P11-DAILY-05` | `PUBLIC` | `زمان کامل مراقبت` | `SRC-P11` | `P11-EDU-01` | `none` |
| `P11-DAILY-06` | `PUBLIC` | `ارجاع با مسئول مشخص` | `SRC-P11` | `P11-EDU-04` | `none` |
| `P11-DAILY-07` | `PUBLIC` | `شواهد رشد حرفه‌ای` | `SRC-P11` | `P11-EDU-06` | `none` |
| `P12-DAILY-01` | `PUBLIC` | `یادگیری از خطا و اصلاح` | `SRC-FINAL` | `پنج کارت شواهد` | `none` |
| `P12-DAILY-02` | `PUBLIC` | `پایان درمان و پایان فصل` | `SRC-OUTCOME` | `ممیزی صلاحیت` | `none` |
| `P12-DAILY-03` | `PUBLIC` | `برنامه نگهداری و بازگشت` | `SRC-P2` | `LAB06` | `none` |
| `P12-DAILY-04` | `PUBLIC` | `پذیرفتن نتیجه نامعلوم` | `SRC-OUTCOME` | `طراحی قطع مراجعه با پیامد نامعلوم` | `none` |
| `P12-DAILY-05` | `PUBLIC` | `انتقال قابل پیگیری` | `SRC-P10` | `P10-EDU-06` | `none` |
| `P12-DAILY-06` | `PUBLIC` | `مرز همراه رابطه انسانی` | `SRC-P10` | `P10-EDU-03` | `none` |
| `P12-DAILY-07` | `PUBLIC` | `سه آینده حرفه‌ای معتبر` | `SRC-ENDINGS` | `اصل مشترک` | `none` |

## ثبت و ادامه

`item_id, content_version, mode, source_id, source_unit, reading_gate_id, read_seen, title_choice, cta_choice, feedback_seen, attempt_id, draft_version, rendered_title, rendered_body, rendered_boundary, rendered_cta, publication_receipt_or_null, canonical_event_id_or_null, story_day_id` ذخیره شوند. SPECIAL باید همان receipt رویداد اصلی را ارجاع دهد. retry یک publication تازه یا lead تکراری نمی‌سازد. هنگام خروج از هر گره، draft و انتخاب‌ها محفوظ‌اند؛ نبود مدل/اینستاگرام اثری بر مسیر ندارد.

حذف/تغییر متن هسته، منبع، عنوان یا CTA نسخه تازه می‌خواهد و پست قبلی با snapshot متن خودش می‌ماند. انتخاب عنوان/CTA در این بسته از قواعد تألیفی ارزیابی می‌شود؛ هیچ LOCAL/CLOUD لازم نیست.

## معیار کنترل نویسندگی

- ۷۲ item یکتا و منطبق با بانک؛ ۹ PRIVATE، ۶۰ PUBLIC و ۳ SPECIAL.
- برای هر item، موضوع، source موجود، بخش قابل یافتن، خواندن رایگان، دو عنوان، دو CTA، feedback، draft و پایان مشخص است.
- source_unit نامرتبط با موضوع به‌عنوان مجوز آموزش پذیرفته نیست؛ ردیف‌های اصلاح‌شده بالا مقدم‌اند.
- در مراحل1–3 publication_receipt همیشه null؛ برای SPECIAL قبل از گیت رویداد اصلی نیز null.
- P7-DAILY-05 از CTA کمک فوری استفاده می‌کند. P10-DAILY-05 درباره طراحی نقش‌هاست و توصیه اقدام بحران تازه نمی‌دهد.
- صحت ساختاری این اتصال‌ها، کنترل بالینی، حقوقی، خوانایی یا اجرای بازی نیست؛ آن گیت‌ها مستقل و باز می‌مانند.
