# کاتالوگ دوره و اتصال به پیشرفت

وضعیت: مدل مفهومی پیشنهادی؛ محتوا و تعداد دوره‌ها هنوز تأیید نشده‌اند.

## منابع دوره

1. `ravanplus_game_native`: دوره یا تمرین ویژه بازی که بعداً بر پایه پایگاه دانش و نیازسنجی طراحی می‌شود.
2. `ravanplus_website_existing`: دوره موجود در سایت روان پلاس که از داخل بازی کشف و با سازوکار مصوب مشاهده/استفاده می‌شود.
3. `supervisor_micro_training`: آموزش کوتاه جبرانی یا آمادگی که دکتر شعبانی در مسیر کیس تعیین می‌کند.

هر سه نوع در تجربه بازیکن یک کتابخانه منسجم دارند، اما مالک محتوا، محل پخش، قیمت و شیوه ثبت تکمیل می‌تواند متفاوت باشد.

## داده لازم هر دوره

```text
course_id
course_version
provider_type
provider_course_id
title
short_description
instructor
language
audience
prerequisites
target_skill_ids
learning_outcomes
content_modules
delivery_modes
estimated_duration
assessment_method
completion_rule
access_type
price_reference
currency_reference
entitlement_rule
scientific_sources
scientific_review_status
content_owner
rights_status
publication_status
website_url_reference
last_catalog_sync_at
```

قیمت و نشانی جاری نباید داخل Case Bible یا فایل ثابت سناریو کپی شوند؛ منبع حقیقت آن‌ها بعد از تصمیم فنی مشخص می‌شود.

## چرخه یادگیری

نیاز ثبت‌شده ← پیشنهاد دوره ← توضیح علت پیشنهاد ← دسترسی/خرید در صورت نیاز ← مشاهده ماژول‌ها ← تمرین یا ارزیابی ← ثبت تکمیل ← کاربرد در کیس ← شاهد رشد.

بازی باید به بازیکن بگوید دوره برای چه نیاز یا هدفی پیشنهاد شده است. پیشنهاد نباید صرفاً تبلیغ عمومی یا مجازات شکست باشد.

## وضعیت‌های پیشرفت دوره

- `not_started`
- `in_progress`
- `content_completed`
- `assessment_pending`
- `completed`
- `applied_in_practice`

فقط `applied_in_practice` می‌تواند همراه سایر شواهد به مهارت رزومه کمک کند. `completed` نشان تکمیل دوره است، نه تسلط بالینی.

## اتصال به ارجاع و مسیر

دوره می‌تواند دانش لازم برای یک فرصت یا کیس را فراهم کند، اما خرید مستقیم نباید تعداد مراجع یا نتیجه استخدام را تضمین کند. اثر می‌تواند شامل بازشدن تمرین، امکان انتخاب پاسخ حرفه‌ای‌تر، کاهش نیاز به prompt، یا واجدشرط‌شدن برای ارزیابی جدید باشد.

## خطاها

- دوره حذف یا نسخه‌اش عوض شده است؛
- پیش‌نیاز کامل نیست؛
- خرید موفق ولی entitlement همگام نشده؛
- ویدئو دیده شده ولی ارزیابی ناقص است؛
- پیشرفت سایت و بازی اختلاف دارد؛
- دوره از نظر علمی تعلیق شده است.

در هیچ‌کدام، پرداخت یا پیشرفت قبلی بی‌توضیح ناپدید نمی‌شود. راه بازیابی و تماس با پشتیبانی باید روشن باشد.
