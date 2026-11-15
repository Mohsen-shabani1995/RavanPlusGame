# مشخصات پرونده پس از برخورد اول نیلوفر

وضعیت: database-ready در سطح فیلد؛ متن حقوقی، نگهداری داده و آستانه بالینی هنوز تأیید نشده‌اند.

این سند schema مشترک [پرونده/سوپرویژن/نمونه عملکرد](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را برای `encounter_id = CASE-P1-01-E01` به ارث می‌برد. خودارزیابی و قضاوت آموزشی بازیکن داخل یادداشت بالینی نیلوفر نوشته نمی‌شوند.

## تجربه بازیکن

پرونده پس از خروج نیلوفر باز می‌شود. بازیکن از اطلاعاتی که واقعاً در شاخه خودش شنیده و مشاهده کرده استفاده می‌کند؛ بازی نباید پاسخ‌های پنهان Case Bible را خودکار داخل پرونده بگذارد.

پرونده یک فرم حرفه‌ای درون سامانه مرکز است، نه صفحه اصلی بازی. تکمیل آن حدود ۶ تا ۸ دقیقه هدف دارد و امکان ذخیره موقت وجود دارد.

## هویت و جلسه

| کلید | نوع | قاعده |
|---|---|---|
| `case_id` | شناسه | `CASE-P1-01` |
| `client_display_id` | شناسه حداقلی | شناسه داخلی ساختگی؛ نام کامل غیرضروری نمایش داده نشود |
| `session_type` | enum | `initial_assessment` |
| `story_date_time` | datetime داستانی | از تقویم بازی |
| `scheduled_duration_minutes` | integer | ۴۵ |
| `modality` | enum | حضوری |
| `assessor_player_id` | reference | شخصیت بازیکن |
| `supervisor_id` | reference | دکتر محسن شعبانی |

## چارچوب و رضایت

- `role_explained`
- `supervision_explained`
- `confidentiality_and_limits_explained`
- `consent_obtained`
- `client_questions_or_preferences`

محتوای حقوقی دقیق از پاسخ‌های بازی استنتاج می‌شود و بازیکن اجازه ندارد با یک تیک، رویدادی را که رخ نداده ثبت کند.

## مسئله، سیر و عملکرد

- `presenting_problem.client_report`
- `presenting_problem.priority`
- `presenting_problem.expectation`
- `history.onset_and_duration`
- `history.course_frequency_triggers`
- `history.previous_episode_or_help`
- `function.work`
- `function.home`
- `function.relationships`
- `function.self_care`

هر فیلد می‌تواند `known`، `not_asked`، `not_disclosed` یا `not_applicable` داشته باشد. «نپرسیدم» با پاسخ منفی یکی نیست.

## مشاهده وضعیت روانی

- ظاهر و رفتار مشاهده‌شده.
- محتوای گفتار در نسخه متن‌محور: متن واقعاً نمایش‌داده‌شده، انسجام همان پاسخ و کوتاه/کامل‌بودن پاسخ در شاخه؛ pose ثابت یا مکث رابط داده بالینی مستقل نیست.
- خلق گزارش‌شده توسط نیلوفر.
- عاطفه مشاهده‌شده با زبان توصیفی و محدود.
- فرایند/محتوای فکر، ادراک، شناخت، بینش و قضاوت فقط در حد داده موجود.
- `observation_limits = snapshot_of_this_session`.

پوشش، آرایش، مدل مو و pose ثابت به‌تنهایی تفسیر تشخیصی نمی‌شوند.

## جسم، دارو، خواب و مواد

- `physical_health`
- `medications_and_recent_changes`
- `sleep_pattern`
- `caffeine_pattern`
- `alcohol_and_substances`
- `medical_review_considered`

## ایمنی

- `direct_inquiry_completed`
- `self_harm_or_death_thoughts_reported`
- `suicidal_ideation_reported`
- `intent_plan_access` فقط در صورت پاسخ مثبت و طبق پروتکل.
- `past_behavior`
- `harm_to_others`
- `self_neglect`
- `protective_factors`
- `current_summary_with_time_scope`
- `consultation_or_action`
- `local_protocol_version`

این بخش بدون پروتکل محلی معتبر قابل انتشار نیست.

## فرضیه، فرمول‌بندی و برنامه

هر فرضیه دارای شواهد موافق، شواهد مخالف، اطلاعات مفقود و وضعیت `open` است. تشخیص قطعی در این برخورد مجاز نیست.

فرمول‌بندی مقدماتی 4P و موارد عدم قطعیت جدا ثبت می‌شوند. برنامه شامل تکمیل ارزیابی، مشورت با دکتر شعبانی، پیگیری، بررسی پزشکی در صورت نیاز و نظر/سؤال نیلوفر است.

## قواعد کیفیت

- گفته مراجع، مشاهده و استنباط جدا باشند.
- فقط اطلاعات حداقلی لازم ثبت شود.
- داده پنهان یا سؤال پرسیده‌نشده قابل ثبت نباشد.
- عبارت «بر اساس ارزیابی فعلی» برای جمع‌بندی ایمنی حفظ شود.
- هر فرضیه و تصمیم به داده مشاهده‌شده وصل باشد.
- بازیکن پس از بازخورد می‌تواند اصلاح کند و نسخه قبل/بعد برای یادگیری جدا نگه داشته شود.
