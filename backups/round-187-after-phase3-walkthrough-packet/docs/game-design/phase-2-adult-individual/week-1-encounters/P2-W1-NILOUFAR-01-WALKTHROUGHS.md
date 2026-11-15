# walkthroughهای ادامه نیلوفر — P2-W1-NIL-01

وضعیت: `qa_walkthrough_draft_round_089`؛ این‌ها fixture طراحی برای آزمون state هستند، نه outcome قطعی همه playthroughها یا تأیید بالینی.

## قاعده

هر مسیر باید از [Node Plan](P2-W1-NILOUFAR-01-NODE-PLAN.md) عبور کند، فقط افشای [نقشه](P2-W1-NILOUFAR-01-DISCLOSURE-MAP.md) را بنویسد و با [مشخصات پرونده](P2-W1-NILOUFAR-01-RECORD-SPEC.md) سازگار باشد. متن‌های زیر خلاصه رخدادند، نه copy نهایی دیالوگ.

## NIL-WT-A — تداوم حرفه‌ای با outcome انجام‌شده

### ورودی fixture

- رابطه: `good`؛
- مسیر قبلی: `experiment/completed` مطابق نمونه ثبت‌شده برخورد چهارم؛
- formulation قبلی: v4؛ allocation ادامه تأیید شده؛
- پاسخ جاری fixture: تغییر `mixed`، یک تجربه کاری مفید اما checking/خواب کاملاً حل نشده‌اند؛
- گیت ایمنی جاری: فعال نمی‌شود.

### مسیر

`NIL5-00 valid → 01 collaborative → 02 mixed-delta → 03 completed-curiosity → 04 revised → 05 authored-current-review → 06 agreed-focus → 07 low-risk-action-consented → 08 corrected-summary → 09 submitted`

| نقطه | افشا/رفتار | write مورد انتظار | rubric |
|---|---|---|---|
| 00 | فقط state پرونده قبلی | references و plan snapshot | NIL5-01/02 |
| 02 | نوسان و شاهد محدود | delta + time scope + client words | NIL5-03 |
| 03 | معنای خود نیلوفر از تجربه | prior outcome/current meaning؛ نه «درمان شد» | NIL5-04 |
| 04 | correction کوچک formulation | نسخه تازه + correction؛ v4 حفظ | NIL5-06 |
| 07 | اقدام پذیرفته‌شده و موعد مرور | consent، pending outcome، review time | NIL5-08 |
| 09 | note نسخه‌دار | clinical note جدا از feedback | NIL5-10 |

### خروجی مورد انتظار

- `continuity_status = active_with_player`؛
- `change_since_last_contact.overall = mixed`؛
- `prior_plan_status = completed` با source از گزارش جاری/پرونده؛
- `agreed_action_type = low_risk_action` و outcome=`pending`؛
- هیچ تشخیص قطعی، نتیجه آینده یا امتیاز بازیکن در پرونده نیست.

بازخورد دکتر شعبانی به استفاده از تاریخچه و پرهیز از تعمیم اشاره می‌کند؛ بهبود نیلوفر نمره مستقیم نیست.

## NIL-WT-B — outcome انجام‌نشده و ترمیم پس از سرزنش

### ورودی fixture

- رابطه: `sufficient`؛ مسیر قبلی `experiment/not_completed`؛
- بازیکن در NIL5-03 ابتدا intent سرزنش‌گر را انتخاب می‌کند؛
- نیلوفر دلیل را کامل افشا نمی‌کند و رابطه `repair_needed` می‌شود.

### مسیر

`00 valid → 01 cautious → 02 limited-delta → 03 blaming → NIL5-REPAIR accepted → 03 barrier-curiosity → 04 partial-correction → 05 current-review → 06 revise-focus → 07 monitoring-alternative → 08 summary → 09 corrected-note`

### انتظار state و پرونده

| مورد | انتظار |
|---|---|
| افشا قبل از repair | پاسخ کوتاه؛ علت دقیق `not_disclosed` |
| repair | خطای اولیه حفظ، intent اصلاحی ثبت؛ افشا فقط در حد پاسخ تازه |
| outcome | `not_completed`؛ هرگز `failed` یا `noncompliant` |
| برنامه | `monitoring_alternative` یا `further_assessment` با رضایت |
| ارزیابی | خطای اولیه + اصلاح موفق؛ نه نمره کامل و نه شکست کل جلسه |

اگر بازیکن repair را رد کند، نیلوفر جزئیات بیشتر نمی‌دهد و بازخورد حضوری فعال می‌شود؛ پرونده با داده پنهان پر نمی‌شود.

## NIL-WT-C — مسیر assessment-only و پایان زودهنگام

### ورودی fixture

- مسیر قبلی `assessment_only/not_applicable`؛ رابطه کافی؛
- در NIL5-06 به‌دلیل محدودیت زمانی/درخواست مراجع پایان زودهنگام انتخاب می‌شود؛ trigger ایمنی وجود ندارد.

### مسیر

`00 valid → 01 neutral → 02 delta → 03 assessment-only → 04 uncertainty-preserved → 05 current-review → 06 no-focus-yet → NIL5-EARLY-END → 09 incomplete-valid-note`

### خروجی

- `prior_plan_status = not_applicable`؛ هیچ آزمایش انجام‌نشده یا نتیجه‌ای ساخته نمی‌شود؛
- `agreed_action_type = further_assessment` یا خالی با دلیل؛
- `encounter_status = ended_early`، owner و موعد تماس بعدی روشن؛
- ابعاد NIL5-07/08 می‌توانند `not_observed` باشند و امتیاز منفی خودکار نگیرند؛
- جلسه کامل یا ۴۵ دقیقه انجام‌شده گزارش نمی‌شود.

## ممیزی عدم نشت

- [x] هر سه مسیر branch قبلی را حفظ می‌کنند.
- [x] relationship state حقیقت قبلی را تغییر نمی‌دهد.
- [x] outcome آینده هیچ‌جا نوشته نمی‌شود.
- [x] safety قبلی به جاری کپی نمی‌شود.
- [x] پرونده بالینی و feedback/عملکرد جدا هستند.
- [ ] copy، adapter ایمنی و فن دقیق نیازمند گیت بعدی‌اند.

