# تقویم یکپارچه ۱۲هفته‌ای مرحله ۱۱

نسخه 1.0 / دور143 / وضعیت: `authored_calendar_review_and_playtest_pending`

علامت `*` مشروط به state/due/need/consent/capacity است. `MISS/OUTREACH/UNKNOWN` رویداد اداری/تداوم‌اند، نه تماس درمانی دریافت‌شده.

| هفته | کیس تازه | ادامه فاصله‌دار | آمادگی حرفه‌ای/آموزش | نظارت |
|---|---|---|---|---|
| W1 | ELH01 | POU13* | baseline آمادگی، منشور خدمت | SUP1؛ admission/MED/SAFE |
| W2 | ELH02 | AMI25* | ظرفیت و حوزه خدمت | SUP2؛ صورت‌بندی/دامنه |
| W3 | ELH03 | POU14* | سیاست پرونده/دسترسی | SUP3؛ آموزش≠درمان |
| W4 | ELH04 | AMI26* | انتخاب موقت دو مسیر هم‌ارزش | SUP4+M21 |
| W5 | ELH-MISS | POU15* | policy no-show/outreach | SUP5؛ علت ساخته نشود |
| W6 | ELH-OUTREACH2 | AMI27* | شبکه ارجاع و receipt | SUP6؛ حد تماس |
| W7 | ELH-UNKNOWN | POU16* | چالش کیفیت/حریم | SUP7؛ outcome unknown |
| W8 | — | AMI28* | بودجه ساده و ظرفیت پایدار | SUP8+M22 |
| W9 | — | POU17* | `P11-WORKSHOP-PREP`: آماده‌سازی کارگاه | SUP9؛ evidence scope |
| W10 | — | AMI29* | `P11-WORKSHOP-DELIVERY`: کارگاه یا تمرین داخلی معادل | SUP10؛ بدون paywall |
| W11 | — | POU18* | ارائه طرح حرفه‌ای | SUP11؛ feedback/repair |
| W12 | — | AMI30* | طرح اصلاح‌شده و handoff12 | SUP12+M23 |

در هر هفته یک `legacy slot` اختیاری از [router](continuity/PHASE11-STATE-BASED-CONTINUITY-ROUTER-V1.md) وجود دارد، اما سقف سه برخورد بالینی حفظ می‌شود. W1–4 اگر ELH + POU/AMI + legacy هر سه اجرا شوند در حد سقف‌اند و در دو روز پخش می‌شوند. SAFE/MED می‌تواند هر برنامه تجاری یا admission را عقب بیندازد.

## زمان و شمار

متن قابل نمایش، ارائه کوتاه و پرسش/بازخورد دو رویداد کارگاه در [بسته آمادگی حرفه‌ای](career/PROFESSIONAL-READINESS-AND-EQUAL-PATHS-V1.md) نوشته شده است؛ این دو رویداد از قبل در تقویم بودند و تماس درمانی یا جلسه اضافه نیستند. همراه‌های الزامی گفتگو: [پویان/امیررضا](sessions/PHASE11-CONTINUATION-REPLY-LAYER-V1.md)، [الهام و پیگیری بدون حضور](sessions/ELHAM-REPLY-AND-OUTREACH-FEEDBACK-V1.md)، [شش قالب تداوم](continuity/PHASE11-LEGACY-TEMPLATE-DIALOGUE-V1.md).

- الهام: ۴ تماس واقعی ×۶۰ دقیقه =۲۴۰ دقیقه، ۱۲ گره/۳۶ انتخاب؛ سه رویداد بعدی ۹ گره/۲۷ انتخاب غیرتماسی.
- پویان/امیررضا: حداکثر ۱۲ تماس شرطی ×۴۵ =۵۴۰ دقیقه، ۳۶ گره/۱۰۸ انتخاب.
- سقف تماس بالینی نام‌دار: ۱۶ تماس، ۴۸ گره/۱۴۴ انتخاب و۷۸۰ دقیقه؛ routerهای legacy پس از bind جدا حساب می‌شوند.
- هدف زمان فصل و زمان هر صحنه تا playtest اثبات نشده است.

## گیت خروج

W12 باید state همه پرونده‌های اجراشده، outcome نامعلوم الهام، owner/due، روش/دوز واقعی، ابزار نسخه‌دار، تصمیم آمادگی حرفه‌ای و موارد ترمیم باز را در snapshot مرحله۱۲ بنویسد. خرابی ذخیره repair رایگان دارد؛ مرحله۱۲ state را حدس نمی‌زند.
