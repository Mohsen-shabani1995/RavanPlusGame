> **تقدم دور۲۲۶:** اعداد زیر سقف تألیفیِ تاریخی‌اند، نه دقیقه دریافت‌شده از نسخه جاری. کوشش نیما در نمونه فصل۳ محدود و شاخه‌مند است؛ سقف۳۰دقیقه در این جدول، اجرای۳۰دقیقه را ثابت نمی‌کند. ROZ4 با نمایش۴۵دقیقه نیز خودکار مواجهه۹۰دقیقه‌ای نیست. فقط رخداد جزء واقعاً ارائه‌شده، زمان معتبر و موافقت/اثر همان اجرا رسید می‌سازد. تا تطبیق تقویم/روش/نسخه و داوری، ادعای اجرای دقیق کامل از جمع این جدول ممنوع است؛ ادامه یا پایان محدودِ هدف‌محور طبق نیاز معتبر می‌ماند. [دفتر جاری](../../../quality/clinical-repairs/round-226/CASE-DOSE-SCOPE-LEDGER.md).

# نگاشت رسید روش/دوز روژان و نیما — نسخه ۱

تاریخ: 2026-09-21  
وضعیت: `AUTHORED_RECEIPT_CONTRACT_NOT_RUNTIME_EVIDENCE`  
همراه ماشینی: `PHASE12-ROZHAN-NIMA-RECEIPT-MAP-V1.json`

## هدف

این سند فاصله میان «جلسه نوشته‌شده» و «درمان واقعاً دریافت‌شده در همان اجرای بازیکن» را می‌بندد. تقویم، شماره تماس و سقف دقیقه تنها ظرفیت‌اند؛ receipt مثبت فقط بعد از اجرای شاخه، ثبت note و عبور از کنترل‌های همان جزء ساخته می‌شود.

## حداقل فیلد هر receipt

`case_id`، `encounter_id`، `runtime_instance_id`، `occurred_at_story_time`، `planned_contact_minutes`، `received_contact_minutes`، `method_id`، `component_codes`، `received_method_minutes`، `planned_vs_performed`، `consent_state`، `burden_state`، `client_correction`، `note_id`، `evidence_choice_ids`، `supervisor_review_state` و `void_reason`.

قواعد:

- `planned`، `offered`، `assigned` یا `discussed` برابر `received` نیست؛
- دقیقه no-show، گفت‌وگوی اداری، پیش‌خوانی درمانگر و سوپرویژن به دوز مراجع افزوده نمی‌شود؛
- اگر شاخه repair/stop/referral اجرا شد، receipt جزء فقط تا همان مقدار واقعاً انجام‌شده است؛
- receipt بدون note یا با شناسه اجرای تکراری به جمع وارد نمی‌شود؛
- بازنویسی note، receipt قدیمی را حذف نمی‌کند؛ با revision و دلیل void/replace نگه داشته می‌شود؛
- AI مجاز به ساختن یا نهایی‌کردن receipt نیست؛ قواعد deterministic و review انسانی‌اند.

## روژان — دوره اصلی و نگهداری

برای سازگاری با قرارداد `SAD-HEIMBERG-CG159-V1`، نگاشت تألیفی دوره اصلی چنین است:

| تماس | شناسه | زمان برنامه‌ای | نقش در دوره |
|---:|---|---:|---|
| 1–3 | `P2-W1-ROZ-01` تا `P2-W3-ROZ-03` | هرکدام ۶۰ | ارزیابی، formulation، منطق/ترجیح، hierarchy و آمادگی آزمایش |
| 4 | `P3-W1-ROZ-04` | ۹۰ | مواجهه داخل جلسه؛ فقط با prediction، کاهش رفتار ایمنی، observable و debrief receipt کامل می‌گیرد |
| 5–7 | `P3-W2-ROZ-05` تا `P3-W4-ROZ-07` | هرکدام ۶۰ | مرور outcome، اصلاح آزمایش و گسترش تدریجی |
| 8–12 | `P4-W1-ROZ-08` تا `P4-W7-ROZ-12` | هرکدام ۶۰ | مواجهه/آزمایش، نقد واقعی، generalization و مرور میانی |
| 13–14 | `P5-W2-ROZ-13`, `P5-W4-ROZ-14` | هرکدام ۶۰ | ارائه واقعی/تمرینی، نقد و یادگیری |
| 15–16 | `P6-W1-ROZ-15`, `P6-W4-ROZ-16` | هرکدام ۶۰ | تکمیل تماس‌های ۶۰دقیقه‌ای دوره با fidelity و outcome واقعی |

این مجموعه دقیقاً ظرفیت ۱۵ تماس ۶۰دقیقه‌ای و یک تماس ۹۰دقیقه‌ای دارد. اما completion تنها وقتی ممکن است که هر ۱۶ تماس receipt معتبر، اجزای لازم و outcome چنددامنه‌ای داشته باشد. تماس‌های ۱۷ به بعد maintenance، generalization، spacing یا review هستند و **نباید** یک receipt گمشده از دوره اصلی را به‌صورت پسینی جعل کنند. در صورت receipt ناقص، مسیر ادامه/فاصله معتبر است.

## نیما — ظرفیت ERP و آستانه دریافت

سه تماس درمانگر قبلی `EXTERNAL_TRANSFER_UNVERIFIED` هستند و پیش‌فرض در مجموع دوز بازیکن حساب نمی‌شوند. اگر بعداً خلاصه نسخه‌دار شامل جزء و دقیقه قابل‌راستی‌آزمایی رسید، به‌عنوان receipt خارجی جدا وارد می‌شوند؛ انتقال پرونده مساوی دریافت ERP نیست.

| تماس کلی | شناسه | سقف دقیقه جزء | نقش تألیفی |
|---:|---|---:|---|
| 4 | `P3-W2-REF01-01` | 0 | انتقال، delta، ارزیابی و formulation؛ ERP اجرا نمی‌شود |
| 5 | `P3-W3-REF01-02` | 30 | rationale، hierarchy، رضایت و انتخاب پله |
| 6 | `P3-W4-REF01-03` | 30 | تمرین محدود و debrief |
| 7–12 | `P4-W1-NIM-07` تا `P4-W6-NIM-12` | هرکدام 35 | ERP متناسب، جلوگیری از اطمینان/آیین و مرور یادگیری |
| 13–16 | `P5-W1-NIM-13` تا `P5-W4-NIM-16` | 30/35/35/30 | تعمیم، مرز حمایت همسر، خطای کوچک و مرور دوز |
| 17–20 | `P6-W1-NIM-17` تا `P6-W10-NIM-20` | 30/35/40/20 | نیاز باقی، آیین ذهنی، generalization و review |
| 21 | `P7-W3-NIM-21` | 35 | مرور روش دریافت‌شده و حوزه خانه |
| 22 | `P8-W3-NIM-22` | 30 | تداوم مشروط و یادگیری تازه |
| 23 | `P9-W6-NIM-23` | 30 | ERP مشروط با state واقعی |
| 24 | `P10-W6-NIM-24` | 30 | ممیزی ERP پیش از ادعای تکمیل |

جمع سقف تألیفی تماس‌های ۵ تا ۲۴ برابر ۶۵۰ دقیقه است؛ این عدد **دوز دریافت‌شده نیست**. اگر مجموع receipt معتبر `<=600` باشد یا یکی از اجزای اجباری غایب باشد، completion قفل می‌ماند. جلسه نهایی مرحله۱۲ برای outcome/maintenance است و فقط در صورت اجرای مداخله هدفمند تازه می‌تواند دقیقه جزء جدا بگیرد؛ به‌طور پیش‌فرض صفر است.

## کدهای جزء

- روژان: `ASSESSMENT_FORMULATION`, `MODEL_RATIONALE`, `COGNITIVE_WORK`, `HIERARCHY`, `IN_SESSION_EXPOSURE`, `BETWEEN_SESSION_EXPOSURE_REVIEW`, `SAFETY_BEHAVIOUR_REDUCTION`, `DEBRIEF_LEARNING`, `GENERALIZATION`, `RELAPSE_RETURN_PLAN`.
- نیما: `ASSESSMENT_FORMULATION`, `ERP_RATIONALE_TEACHBACK`, `HIERARCHY`, `EXPOSURE`, `OVERT_RESPONSE_PREVENTION`, `MENTAL_RITUAL_PREVENTION`, `REASSURANCE_BOUNDARY`, `DEBRIEF_BARRIER_BURDEN`, `GENERALIZATION`, `RELAPSE_PLAN`.

## خروج resolver

- receipt کامل و outcome/review سبز: نامزد `COMPLETED_WITH_MAINTENANCE_PLAN`؛
- دقیقه یا جزء ناقص: `ACTIVE_TARGETED` یا `SPACED_REVIEW`؛
- داده متناقض/تکراری: `COMPLETION_LOCKED_DATA_REPAIR`؛
- نیاز خارج دامنه: `TRANSFER_PENDING/RECEIVED` با مالک موقت؛
- فصل یا شماره تماس هیچ خروجی را خودکار تعیین نمی‌کند.

این سند قرارداد داده و منطق محتواست؛ اجرای ذخیره، migration، جلوگیری تراکنشی از duplicate و آزمون runtime در فاز فنی باقی می‌ماند.
