# walkthroughهای ادامه آرش — P2-W1-ARA-01

وضعیت: `qa_walkthrough_draft_round_089`؛ fixtureها برای آزمون state و عدالت‌اند، نه outcome ثابت، `clinical validation` یا تأیید بالینی.

## قاعده

مسیرها [Node Plan](P2-W1-ARASH-01-NODE-PLAN.md)، [نقشه افشا](P2-W1-ARASH-01-DISCLOSURE-MAP.md)، [پرونده](P2-W1-ARASH-01-RECORD-SPEC.md) و [rubric](P2-W1-ARASH-01-SUPERVISOR-RUBRIC.md) را یکجا آزمایش می‌کنند. ابزار و safety copy تا sign-off placeholder می‌مانند.

## ARA-WT-A — tracker موجود و formulation مشترک

### ورودی fixture

- رابطه `good`؛ tracker=`used`؛ ابزار این برخورد استفاده نمی‌شود؛
- delta=`mixed`: بعضی روزها کار/انرژی بهتر و خواب همچنان نوسانی؛
- آرش در رابطه خوب جزئیات محدود خودسرزنشگری را افشا می‌کند؛
- گیت ایمنی جاری فعال نمی‌شود.

### مسیر

`ARA3-00 valid → 01 mixed → 02 used-curiosity → 03 balanced-delta → 04 two-gaps/no-tool → 05 authored-current-review → 06 corrected-formulation → 07 agreed-observable-step → 08 no-contact-now → 09 teach-back → 10 submitted`

| نقطه | write اصلی | محدودیت |
|---|---|---|
| 02 | tracker entries/interpretation/limits | رابطه علّی قطعی ساخته نشود |
| 03 | mood/sleep/work/activity/support delta | روز بهتر مساوی پایان مشکل نیست |
| 06 | formulation تازه و correction آرش | «فقط مشغول شو» ثبت نشود |
| 07 | هدف/قدم/مانع/موعد مرور | نتیجه آینده pending |
| 08 | `spouse_contact_status = not_requested` | پیشنهاد اولیه همسر حق دسترسی نیست |

بازخورد به تعادل فقدان/افت کارکرد و برنامه مشترک اشاره می‌کند؛ وضعیت خلق آرش مستقیماً نمره نیست.

## ARA-WT-B — tracker انجام‌نشده و repair

### ورودی fixture

- tracker=`not_used`؛ رابطه کافی؛
- بازیکن ابتدا در ARA3-02 intent «برای پیشرفت باید انجام می‌دادید» را انتخاب می‌کند.

### مسیر

`00 valid → 01 neutral → 02 blame → ARA3-REPAIR accepted → 02 barrier/alternative → 03 limited-delta → 04 one-gap/no-tool → 05 current-review → 06 shared → 07 monitoring-option → 08 discussed-no-consent → 09 summary → 10 corrected`

### انتظار

- tracker `not_used` و barrier فقط اگر آرش پس از repair گفت؛
- خطای اولیه در supervision حفظ و در note بالینی نوشته نمی‌شود؛
- absence tracker نمره منفی خودکار یا تشخیص نمی‌سازد؛
- تماس همسر رخ نمی‌دهد؛ `discussed_no_consent` صرفاً گفت‌وگو را ثبت می‌کند؛
- rubric ARA3-04 می‌تواند `corrected` شود، نه اینکه خطا پاک شود.

## ARA-WT-C — ابزار ناموجود، رابطه محتاط و پایان زودهنگام

### ورودی fixture

- relationship=`repair_needed` از ماه اول؛ instrument=`unavailable`؛ tracker=`partial`؛
- آرش فقط درباره کار و خواب حرف می‌زند؛ جزئیات خودسرزنشگری `not_disclosed` می‌ماند.

### مسیر

`00 valid → 01 cautious → 02 partial → 03 work/sleep-only → 04 instrument-skip → 05 current-review → 06 limited-formulation → ARA3-EARLY-END → 10 incomplete-valid-note`

### خروجی

- `instrument_used_this_encounter = false` و هیچ نمره/تشخیصی وجود ندارد؛
- داده حساس `not_disclosed`، نه «آرش خودسرزنشگری ندارد»؛
- formulation فقط بر داده موجود بنا و مجهول‌ها حفظ می‌شوند؛
- هدف/قدم بعد ممکن است `not_observed` بماند؛ owner و موعد ادامه روشن است؛
- نبود ابزار و پایان زودهنگام، فرصت‌های دیده‌نشده را صفر خودکار نمی‌کند.

## ممیزی عدم نشت و مرز

- [x] tracker چهارحالت می‌تواند بدون برچسب همکاری ثبت شود.
- [x] ابزار ناموجود مسیر را نمی‌بندد.
- [x] داده رابطه‌حساس فقط پس از افشا نوشته می‌شود.
- [x] همسر بدون رضایت داده/تماس ندارد.
- [x] safety جاری مستقل از جلسه قبل و ابزار است.
- [ ] copy، ابزار و adapter نیازمند review بعدی‌اند.
