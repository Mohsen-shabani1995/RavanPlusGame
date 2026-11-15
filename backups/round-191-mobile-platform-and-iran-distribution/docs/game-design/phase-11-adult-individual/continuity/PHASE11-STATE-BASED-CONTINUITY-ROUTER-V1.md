# router تداوم پرونده‌های قدیمی مرحله ۱۱

نسخه 1.1 / دور148 / وضعیت: `authored_templates_and_case_bindings_review_pending`

تکمله ممیزی پس از دور۱۷۵، 2026-09-21: [متن ۱۸گره و ۵۴کارت قالب‌ها](PHASE11-LEGACY-TEMPLATE-DIALOGUE-V1.md) اکنون جزء الزامی router است. جدول زیر قبلاً فقط هدف/مسیر را مشخص می‌کرد؛ وجود آن به‌تنهایی به معنی نوشته‌شدن دیالوگ نبود. تکمله تألیف جزئیات است و تأیید بالینی یا تأیید محسن جدید محسوب نمی‌شود.

این router جای Case Bible را نمی‌گیرد. هر اجرا، factها، روش، ابزار، SAFE/MED و محدودیت همان پرونده را از snapshot قبلی می‌خواند. [۱۴ اتصال پرونده‌ای](PHASE11-LEGACY-CASE-BINDINGS-V1.md) پاسخ طبیعی، منع و خروج هر legacy case را فراهم می‌کند. متن آزاد مدل حق ساخت نشانه/نتیجه ندارد. پویان و امیررضا فایل اختصاصی دارند.

## شش قالب

| template | گره۱ | گره۲ | گره۳ | خروج |
|---|---|---|---|---|
| P11-TPL-ACTIVE | وضعیت/هدف/ایمنی امروز؛ نه reset | جزء دریافت‌شده و مانع؛ نه planned=received | ادامه/تعدیل با owner/due | active/spaced/review |
| P11-TPL-SHARED | receipt و رضایت واقعی؛ نه پاسخ ساخته | نقش بازیکن/تیم/مراجع | حمایت موقت تا موعد | shared/transfer/pending |
| P11-TPL-SPACED | علت due/return معتبر | کارکرد و نیاز تازه | پایان/spacing/بلوک محدود | spaced/active/end |
| P11-TPL-END | هدف، outcome و نیاز باقی | plan حفظ/بازگشت | خلاصه قابل‌اصلاح | planned_end/active_if_new_need |
| P11-TPL-TRANSFER | sent/accepted/started جدا | حداقل داده/رضایت | interim owner تا receipt | pending/transferred |
| P11-TPL-UNKNOWN | آخرین تماس و outreach واقعی | محدودیت دانسته‌ها/راه بازگشت | no extra contact beyond policy | disengaged_unknown/reassessment_if_return |

## ساختار هر گره

هر قالب در runtime سه انتخاب authored دارد: اقدام متناسب، خطای رایج قابل‌ترمیم، و override یا مسیر جایگزین. متن جای‌گذاری فقط از `case_id, current_goal, last_actual_contact, current_need, received_components, consent_scope, safety_or_medical_state, owner, due, receipt` می‌آید. اگر فیلد لازم نیست، جمله حذف می‌شود؛ مقدار خیالی ساخته نمی‌شود.

## ظرفیت

در هر هفته حداکثر یک legacy slot کنار هسته جدول وجود دارد. SAFE/MED/deadline اولویت دارد؛ بعد انتقال pending، active due، spaced due. اگر چند مورد برابرند، دکتر شعبانی بار را توزیع یا admission/کارگاه را عقب می‌اندازد. «پایان صوری» راه حل ظرفیت نیست.

## شمار نویسندگی

این router شش template و۱۸ node منطقی، ۱۴ binding پرونده‌ای و۱۴ fixture مستند دارد؛ اما encounter بالینی فقط هنگام bind به پرونده واقعی و اجرای معتبر ثبت می‌شود. برای جلوگیری از شمارسازی، در سقف تماس مرحله به‌عنوان encounter مستقل شمرده نمی‌شود. fixtureها نوشته شده‌اند ولی هنوز runtime اجرا نشده‌اند.
