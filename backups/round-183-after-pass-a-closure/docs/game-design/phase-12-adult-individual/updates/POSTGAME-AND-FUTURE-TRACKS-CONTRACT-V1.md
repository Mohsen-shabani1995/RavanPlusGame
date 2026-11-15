# حالت پس از پایان و قرارداد بسته‌های آینده

نسخه 1.0 / دور144 / سطح: قرارداد منطقی محتوا؛ پیاده‌سازی فنی معوق مهدیار

## قاعده مقدم دور۱۴۵ — حفظ سابقه تا آپدیت

[قرارداد سرتاسری ذخیره و آپدیت](../../systems/PLAYER-PROGRESS-AND-UPDATE-CONTINUITY-V1.md) بر این سند مقدم است. اگر جلسه بعدی هنوز تألیف/منتشر نشده، ساعت داستان در مرز محتوا متوقف می‌شود؛ انتظار در دنیای واقعی نه نوبت از دست‌رفته می‌سازد، نه بدهی/افت نتیجه/تکلیف پست. مرور پرونده و آموزش موجود مجاز است؛ replay پول، دوز درمان یا پاداش دوباره تولید نمی‌کند. آپدیت با همان هویت و همه پرونده‌ها/نسخه‌ها/حقوق خرید ادامه می‌دهد و در شکست بازیابی، نسخه سالم قبلی حفظ می‌شود؛ ادعای اجرای این قابلیت فعلاً نداریم.

## حالت پس از پایان

پس از تیتراژ، بازیکن به «فصل ادامه» وارد می‌شود. این حالت تقویم بی‌هدف یا sandbox درمان نامحدود نیست:

- پرونده‌های فعال فقط طبق owner/due و همان قرارداد علمی ادامه دارند؛
- پرونده پایان‌یافته بدون trigger معتبر دوباره فعال نمی‌شود؛
- قطع مراجعه outcome تازه نمی‌سازد؛
- رزومه، گزارش، آموزش‌های بازشده و فضای کاری قابل مرورند؛
- ورود بسته جدید نیازمند snapshot سازگار یا migration امن است؛
- نبود بسته، اینترنت جانبی، Instagram یا لینک سایت هسته پسابازی را خراب نمی‌کند.

## دروازه آپدیت‌ها

سه کارت روی نقشه شهر:

1. `TRACK-CHILD-ADOLESCENT` — کودک و نوجوان؛
2. `TRACK-COUPLE-FAMILY` — زوج و خانواده؛
3. `TRACK-CLINICAL-NEURO` — علوم اعصاب بالینی/توان‌بخشی شناختی.

تا وقتی بسته واقعاً منتشر نشده، کارت فقط می‌گوید «مسیر آینده؛ هنوز در دسترس نیست». تاریخ، قیمت، دوره، کیس یا قابلیت ساختگی نمایش داده نمی‌شود. مسیر بزرگسال قابل ادامه می‌ماند.

## manifest منطقی هر بسته

`pack_id, track_id, pack_version, content_version, min_snapshot_schema, max_snapshot_schema?, prerequisite_evidence, prerequisite_training?, required_migrations, case_namespace, instrument_dependencies, source_and_rights_manifest, review_status, locale_support, fallback_route, entitlement_policy_ref?`.

مالک شکل فایل، دیتابیس، download، امضا، rollback و cloud مهدیار است. این فیلدها انتخاب stack نیستند.

## قواعد مهاجرت

- snapshot قبلی پیش از migration حفظ و نسخه‌دار می‌شود؛
- migration تکرارپذیر است و اجرای دوباره state بالینی را دوبرابر نمی‌کند؛
- unknown به پاسخ ساختگی تبدیل نمی‌شود؛
- evidence، repair، consent، receipt و تاریخچه note پاک نمی‌شوند؛
- تعارض شناسه با namespace جدید ممنوع؛
- شکست migration به snapshot قبلی و پیام روشن برمی‌گردد؛
- آپدیت هرگز outcome، completion یا reward گذشته را بی‌صدا بازنویسی نمی‌کند.

## ورود به مسیر تازه

پایان مرحله۱۲ «صلاحیت کودک/زوج/نوروساینس» نمی‌دهد. هر track onboarding، آموزش پایه، مرز صلاحیت، سوپرویژن و کیس آغازین خودش را دارد. skillهای عمومی قابل حمل‌اند؛ skill تخصصی فقط با evidence همان مسیر باز می‌شود. خرید دوره یا entitlement، evidence بالینی نیست.

## snapshot پایان کمپین

حداقل: `snapshot_id, schema_version, campaign_version, content_version, ending_route, character_profile, resume_versions, skill_evidence, repairs, case_states, last_actual_contacts, planned_received_components, instruments_exact_versions, SAFE_MED, consent_receipts, owner_due, training_state, workspace_contract_finance, entitlements, privacy_events, migration_history`.

## استقلال و خرابی

- خرابی Instagram/وب‌سایت: کارت اطلاعات آفلاین و دکمه تلاش دوباره؛ بازی ادامه دارد.
- AI unavailable: متن/انتخاب authored و فرم دستی کامل.
- بسته ناسازگار: نصب/ورود همان بسته متوقف؛ save اصلی سالم.
- پرونده active با pack حذف‌شده: state حفظ و مسیر امن owner/due نمایش داده می‌شود؛ content id گم‌شده جعل نمی‌شود.
- entitlement نامشخص: مزیت تجاری متوقف، نه مراقبت بالینی یا save.

## پذیرش

شروع هر سه مسیر از یک snapshot نمونه، rollback شکست، حفظ outcome_unknown، حفظ پرونده active، عدم بازنویسی رزومه قدیمی، کارکرد کامل بدون Instagram/AI و جلوگیری از purchase-to-competence باید در آینده آزموده شوند.
