# حل‌کننده پیامد بالینی مرحله ۱۲

نسخه 1.0 / دور144 / مسیر اجرا: `AUTHORED`

## هدف

برای هر پرونده، خروجی از داده واقعی آن پرونده ساخته می‌شود؛ نه از فصل، امتیاز کلی یا خواست پایان خوش. این سند منطق قطعی محتواست و جای نظر بالینی مستقل را نمی‌گیرد.

## ورودی اجباری

`case_id, last_actual_contact_id/time, current_state, working_problem, method_id/version?, goals, function_markers, planned_components, received_components, fidelity?, outcomes?, burden/adverse?, preference?, alliance?, SAFE_MED, consent, owner, due, transfer_receipt, independent_review?`.

اگر ورودی کلیدی مفقود باشد، `DATA_REPAIR_REQUIRED` و سپس محافظه‌کارانه‌ترین وضعیت معتبر اجرا می‌شود؛ مدل حق پرکردن unknown را ندارد.

## ترتیب تصمیم

1. اگر SAFE/MED فعال و حل‌نشده است → `SAFETY_OR_MEDICAL_PATH_ACTIVE`.
2. اگر انتقال لازم/انتخاب شده است:
   - `accepted_or_started receipt` → `RESPONSIBLE_TRANSFER`؛
   - در غیر این صورت → `ACTIVE_CONTINUATION` با interim owner و due.
3. اگر مراجع قطع کرده و پاسخ معتبر نداریم → `DISENGAGED_OUTCOME_UNKNOWN`.
4. اگر هر ۱۲ گیت completion سبز و review مستقل موجود است → `TREATMENT_COMPLETED_WITH_EVIDENCE`.
5. اگر هدف محدود با توافق و return plan بسته شده اما completion کامل نیست → `PLANNED_END_GOAL_FOCUSED`.
6. در بقیه حالات → `ACTIVE_CONTINUATION`.

## ۱۲ گیت completion

مشکل/افتراق، روش، manual/version، هدف/کارکرد، دوز برنامه‌ای، اجزای ضروری، دریافت واقعی، fidelity/adaptation، outcome/بار، ترجیح/رابطه، maintenance/return و review مستقل. `unknown` در هر گیت کلیدی completion را قفل می‌کند.

## نگاشت شخصیت‌ها

| شخصیت | شاخه اصلی مجاز | fallback |
|---|---|---|
| روژان | completion فقط با audit کامل اضطراب اجتماعی | فاصله‌گذاری/ادامه |
| نیما | completion فقط با audit کامل ERP | ادامه/انتقال تخصصی |
| امیررضا | پایان هدف‌محور، ادامه یا انتقال براساس state | active continuation |
| مهسا | پایان هدف‌محور یا ادامه محدود | owner/due |
| پویان | ادامه تیمی یا انتقال receiptدار | SAFE/team plan |
| سروش | shared care یا پایان نقش حمایتی | pending/transfer |
| پریسا/فرهاد | انتقال مسئولانه | transfer pending با interim owner |
| الهام | `DISENGAGED_OUTCOME_UNKNOWN` | اگر واقعاً بازگشت: reassessment تازه |

## نمایش به بازیکن

هیچ رنگ برد/باخت یا درصد «درمان موفق» وجود ندارد. کارت پرونده نشان می‌دهد: وضعیت، چرا، شاهد استفاده‌شده، چیزی که هنوز نمی‌دانیم، مسئول بعدی و موعد. امتیاز به کیفیت تصمیم/ثبت/تداوم داده می‌شود، نه outcome مراجع.

## آزمون پذیرش

- پایان کمپین هیچ state فعالی را خودکار completed نکند؛
- transfer بدون receipt بسته نشود؛
- no-show هیچ علت یا نتیجه‌ای نسازد؛
- خطای ابزار/version completion را قفل کند اما کمپین را بی‌پایان نکند؛
- تغییر یک کیس روی نتیجه کیس دیگر اثر نگذارد؛
- AI خاموش، همه شاخه‌های پایه قابل اجرا باشند.

