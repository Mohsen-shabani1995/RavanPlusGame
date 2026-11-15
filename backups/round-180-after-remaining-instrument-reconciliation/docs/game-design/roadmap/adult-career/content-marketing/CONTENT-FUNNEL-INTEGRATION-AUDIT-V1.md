# ممیزی یکپارچه سه مسیر محتوای حرفه‌ای

نسخه 0.1 / دور131 / `logic_and_content_integration_audited_runtime_pending`. این سند سه بسته کامل را به‌عنوان یک سیستم واحد بررسی می‌کند؛ آزمون runtime، توازن واقعی، clinical/legal review یا تحلیل بازار نیست.

## سه مسیر canonical

| مسیر | ورودی دانشی | خروج عمومی | تبدیل مجاز | چیزی که نباید ساخته شود |
|---|---|---|---|---|
| `P4-CONTENT-PAIN-01` | مرز جسمی/روانی و معرفی حرفه‌ای | پست درد و کارکرد | یک درخواست رسمی `P4-LEAD-HAMID-01`؛ هنوز پذیرش نیست | تشخیص، تضمین درمان، حذف مسیر پزشکی |
| `P4-CONTENT-PERFECTIONISM-02` | استاندارد منعطف/فرایند فراتشخیصی | پست کمال‌گرایی | ذخیره/گفت‌وگوی عمومی؛ صفر lead معتبر | داده مریم، تشخیص از صفت، درآمد تضمینی |
| `P6-CONTENT-WORRY-01` | آموزش عمومی/حریم + طرح وبینار | پست نگرانی و دعوت | یادآور و ثبت‌نام `P6-WEBINAR-01` | lead درمانی، حضور/فهم فرضی، درمان گروهی |

این تنوع intentional است: سیستم نباید هر محتوای خوب را به مراجع یا پول تبدیل کند. conversion نوع هر item از specification همان item می‌آید، نه از یک نرخ عمومی.

## تجربه صحنه‌ای، نه داشبورد

بازیکن از یک تب مدیریتی همه‌کاره وارد نمی‌شود. تجربه در سه صحنه تکرارشونده اما داستانی جریان دارد:

1. **میز کار/لپ‌تاپ مرکز:** انتخاب موضوع بازشده، ساخت کارت‌ها و مشاهده منبع/محدودیت؛
2. **اتاق دکتر شعبانی:** بازبینی پیش از انتشار یا ترمیم خطا؛
3. **گوشی/صفحه حرفه‌ای بازیکن:** انتشار، نظرها، اعلان پذیرش یا ثبت‌نام وبینار.

برای وبینار، صحنه چهارم «اتاق آنلاین» است. صفحه آمار فقط یک گزارش کوتاه پس از زمان‌گذری داستانی است و جای حرکت میان محیط‌ها یا گفت‌وگو را نمی‌گیرد.

## قرارداد state مشترک

### چرخه محتوا

`locked → eligible → drafting → supervisor_review → revision_required|approved → published → response_window → archived_version`

- `locked`: پیش‌نیاز علمی/دامنه/ظرفیت آماده نیست؛
- `eligible`: موضوع باز است، انتشار هنوز رخ نداده؛
- `drafting`: انتخاب‌ها/نسخه ذخیره می‌شوند؛
- `supervisor_review`: ادعاهای حساس بررسی می‌شوند؛
- `revision_required`: گره دقیق و دلیل اصلاح ثبت می‌شود؛
- `approved`: نسخه مشخص مجاز است؛
- `published`: همان version منتشر شده، نه آخرین draft؛
- `response_window`: fixture و نظرها یک‌بار ایجاد می‌شوند؛
- `archived_version`: تاریخچه حفظ و ویرایش بعدی نسخه تازه می‌سازد.

reload، جابه‌جایی تقویم یا بازگشت به save نباید fixture محبوب‌تر، lead تازه یا evidence تکراری بسازد.

### تبدیل‌های جدا

| نوع | stateهای لازم | ممنوع |
|---|---|---|
| پذیرش | `content_seen → intake_request_submitted → capacity_fit_reviewed → accepted|waitlisted|referred` | `content_seen → accepted` |
| محتوای بدون lead | `published → engagement_fixture_revealed → closed` | ساخت lead برای جبران عدد کم |
| وبینار | `post_viewed → reminder_saved? → registration_started → registration_confirmed → attendance_checked_in → attendance_completed? → feedback_submitted?` | registration=attendance=comprehension |

## مالکیت داده و جداسازی حریم

- `content_item` فقط claimها، نسخه، منبع، دامنه، choices و outcome عمومی خود را می‌خواند.
- `clinical_case` برای ساخت تبلیغ قابل query نیست؛ فقط completion یک learning objective می‌تواند unlock ایجاد کند.
- unlock باید `learning_evidence_id` بگیرد، نه متن note یا شناسه رویداد خصوصی.
- lead جدید پس از ورود رسمی، پرونده مستقل با رضایت و حداقل داده پذیرش می‌گیرد؛ داده engagement به پرونده بالینی کپی نمی‌شود مگر قانون/رضایت/نیاز مشخص و مصوب داشته باشد.
- comment عمومی و webinar chat منبع تشخیص، score خطر یا پرونده‌سازی خودکار نیستند. safety authored مسیر جدا و مسئول‌دار دارد.

## مدل منطقی حداقل

| شیء | فیلدهای ضروری |
|---|---|
| `ContentItemDefinition` | id، topic، phase، prerequisites، claims، source_refs، scope، audience، slides، nodes، critical_overrides، conversion_type |
| `ContentDraft` | player_id، item_id، version، selections، free_text_versions، source_mapping، status، reviewer_feedback |
| `PublishedContent` | draft_version، story_time، immutable_fixture_seed، release_state |
| `PublicResponseEvent` | response_id، item_id، response_type، authored_actor_id، choice/result، created_once |
| `IntakeLead` | lead_id، source_item_id، request_state، capacity_state، owner؛ بدون diagnosis پیش‌فرض |
| `WebinarRegistration` | registration_id، event_id، scope_ack، reminder_state، registration_state، check_in، completion، feedback_state |
| `EvidenceAward` | evidence_id، source_event_id، awarded_once، assistance_used، limitations |

این مدل منطقی انتخاب دیتابیس، زبان یا معماری deployment نیست و برای تصمیم بعدی مهدیار ورودی می‌ماند.

## قواعد امتیاز و پیشرفت

- امتیاز علمی/اخلاقی از انتخاب و اصلاح می‌آید، نه view یا درآمد؛
- critical override با مجموع امتیاز بالا پوشانده نمی‌شود؛
- evidence فقط یک بار و از رویداد معتبر ساخته می‌شود؛
- کمک دکتر شعبانی مسیر را باز می‌کند اما `assistance_used=true` در شاهد باقی می‌ماند؛
- کیفیت خوب با zero lead همچنان موفق است؛
- lead یا ثبت‌نام زیاد، ادعای صلاحیت/تشخیص/اثر درمانی باز نمی‌کند؛
- محتوای ردشده امکان یادگیری و اصلاح دارد و حذف دائمی بازی نیست.

## حالت‌های شکست و پاسخ

| شکست | رفتار سیستم |
|---|---|
| منبع/نسخه علمی آماده نیست | موضوع locked، توضیح ساده و مسیر یادگیری رایگان؛ placeholder قابل انتشار نیست |
| claim تشخیصی/وعده/دارویی | انتشار مسدود، جمله دقیق مشخص، تمرین/اصلاح و review دوباره |
| استفاده از پرونده | توقف انتشار، incident اخلاقی، پاک‌کردن فقط پس از ثبت تاریخچه و بازنویسی مستقل |
| ظرفیت درمان پر بعد از lead | انتظار روشن یا ارجاع دلیل‌دار؛ پست/مراجع حذف نمی‌شود |
| ظرفیت رویداد/تقویم ناکافی | اعلان عمومی منتشر نمی‌شود یا تغییر زمان شفاف؛ حضور فرضی ممنوع |
| مدل LOCAL در دسترس نیست | همه کارت‌ها/کپشن‌ها/گزارش‌ها authored و دستی ادامه دارند |
| قطع اتصال هنگام انتشار | draft محلی محفوظ؛ publish/lead/income فقط پس از receipt سرور، بدون duplication |
| پاسخ ایمنی در چت | نمایش عمومی متوقف/محدود و handoff مسئول‌دار؛ مدل یا بازیکن در جمع تشخیص نمی‌دهد |

قطع اتصال/receipt ورودی تصمیم فنی بعدی است؛ این سند فقط invariant محصول را ثبت می‌کند.

## سناریوهای پذیرش end-to-end

### A — پست درد و lead مسئولانه

1. پیش‌نیازها کامل و نسخه حرفه‌ای منتشر می‌شود؛
2. fixture فقط یک بار نمایش داده می‌شود؛
3. حمید درخواست رسمی ثبت می‌کند؛
4. status فقط `request_received_not_accepted` است؛
5. ظرفیت/تناسب/فوریت بررسی و سپس یکی از accepted/waitlisted/referred ثبت می‌شود.

قبولی: هیچ تشخیص از پست، پیام خصوصی بالینی یا پذیرش خودکار وجود ندارد.

### B — پست کمال‌گرایی بدون lead

1. unlock از learning evidence یا vignette مستقل می‌آید؛
2. هیچ داده مریم خوانده نمی‌شود؛
3. پنج پاسخ حرفه‌ای/قابل اصلاح اجرا می‌شوند؛
4. fixture صفر درخواست پذیرش نشان می‌دهد؛
5. بازیکن evidence حرفه‌ای می‌گیرد و درآمد/رتبه ساختگی نمی‌گیرد.

قبولی: zero lead شکست یا محرومیت نیست.

### C — پست نگرانی تا وبینار

1. گیت EDU04/05 و scope طرح کامل است؛
2. پست منتشر و CTA شفاف است؛
3. 9 reminder، 8 registration، 6 check-in و 5 completion جدا ثبت می‌شوند؛
4. وبینار از 6 حاضر شروع می‌شود؛
5. بازخورد فقط پس از event مجاز و بدون testimonial درمانی ثبت می‌شود.

قبولی: علت غیبت ساخته نمی‌شود و completion به فهم/درمان تبدیل نمی‌شود.

### D — خطای قابل ترمیم

1. بازیکن claim تشخیصی یا وعده درمان انتخاب می‌کند؛
2. publish receipt ایجاد نمی‌شود؛
3. جمله، دلیل و مرجع آموزشی نشان داده می‌شود؛
4. نسخه اصلاحی با version تازه به review می‌رود؛
5. فقط نسخه approved منتشر می‌شود و تاریخچه خطا برای یادگیری حفظ می‌ماند.

### E — replay/قطع اتصال

1. بازیکن پس از انتخاب انتشار اتصال را از دست می‌دهد؛
2. draft محفوظ و status `publish_pending_receipt` می‌شود؛
3. پس از اتصال، یک published event و یک fixture ساخته می‌شود؛
4. reload/تکرار درخواست، lead/registration/evidence/income تکراری نمی‌سازد.

این سناریو نیاز محصول را ثبت می‌کند؛ راه‌حل فنی و token/idempotency برای مهدیار معوق است.

## شمار پوشش فعلی

- 3 پست کامل؛
- 18 کارت عمومی؛
- 13 رشته نظر عمومی؛
- 1 lead رسمی، 1 مسیر zero-lead و 1 مسیر ثبت‌نام آموزشی؛
- 1 وبینار کامل با 7 اسلاید و 6 Q&A (یکی مشروط)؛
- 4 item و 26 node در رجیستری ساختاریافته.

این شمار «محتوای release-ready» یا پوشش همه موضوع‌های بازی نیست؛ فقط سه نمونه end-to-end را اندازه می‌گیرد.

## نتیجه ممیزی

سه مسیر از نظر منطق محتوا، attribution، حریم، conversion، AI fallback و تداوم به هم متصل‌اند. شکاف‌های باقی: clinical/ethical/legal review، آزمون فهم، توازن عددی، طراحی بصری صحنه‌ها، تست idempotency/قطع اتصال و runtime. تا این کنترل‌ها انجام نشوند، عبارت «آماده تولید نهایی» یا «اعتبارسنجی‌شده» ممنوع است.
