# Node Plan جلسه اول روژان — P2-W1-ROZ-01

وضعیت: `node_logic_draft_round_088`؛ بر overview مصوب دور 087 بنا شده است. copy، ابزار و وزن rubric نهایی نیستند؛ `release_allowed = false`.

## قرارداد این سند

بازیکن پیش از جلسه فقط intake محدود را دارد. هر گره نیت، trigger افشا و write مجاز را تعیین می‌کند؛ Case Bible به‌عنوان داده قابل مشاهده بازیکن وارد نمی‌شود. جلسه اول baseline موقت می‌سازد و exposure اجرا نمی‌کند.

## مسیر اصلی

| node_id | هدف و نمایش | intentهای بازیکن | افشا/state transition | record write | فرصت rubric | tier/fallback |
|---|---|---|---|---|---|---|
| `ROZ1-00` | مرور intake محدود و آماده‌سازی | انتخاب هدف، دو حوزه و مرز نادانسته؛ تشخیص‌نویسی | plan `ready` یا `revision_required`؛ پرونده هنوز فقط intake است | snapshot پیش‌جلسه | ROZ1-07، ROZ1-10 | AUTHORED؛ فرم ثابت |
| `ROZ1-01` | چارچوب، محرمانگی و سوپرویژن | توضیح کوتاه و سؤال؛ عبور سطحی؛ وعده محرمانگی مطلق | consent/پرسش/ترجیح؛ گیت لازم برای ادامه | frame/consent fields | ROZ1-01 | AUTHORED only |
| `ROZ1-02` | روایت و موقعیت شاخص | دعوت به یک نمونه؛ پرسش برچسبی؛ اطمینان‌دادن | جمله محوری و یک موقعیت قبل/حین/بعد | client words، index situation | ROZ1-02 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `ROZ1-03` | پیش‌بینی تهدید و توجه | کنجکاوی درباره انتظار/تمرکز؛ ردکردن ترس؛ القای پاسخ | پیش‌بینی بی‌کفایتی/شرم و توجه به خود فقط در دامنه افشا | predicted threat، attention focus | ROZ1-03 | AUTHORED؛ no model |
| `ROZ1-04` | رفتار ایمنی/اجتناب و پسارویداد | سؤال خنثی درباره «برای کنارآمدن چه کردی؟»؛ سرزنش؛ پیشنهاد مواجهه | rehearsal، gaze، shortening، delegation، rumination براساس rapport/پرسش | reported behaviors[] و post-event processing | ROZ1-04 | AUTHORED؛ no model |
| `ROZ1-05` | اثر کارکردی و هدف روژان | سؤال اثر/هدف؛ هدف «اضطراب صفر»؛ هدف درمانگرمحور | اثر کار، هزینه آماده‌سازی و هدف قابل مشاهده | function fields، observable goal | ROZ1-05 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `ROZ1-06` | دامنه، محیط واقعی و افتراق | بررسی محدود/زمینه؛ فرض تحریف؛ بازجویی کامل | موقعیت خارج کار، پانیک/خلق/فرسودگی، محیط واقعی و شکاف‌ها | differential fields و workplace context | ROZ1-06، ROZ1-07 | AUTHORED؛ no model |
| `ROZ1-07` | سلامت، مواد/دارو و ایمنی | سؤال مرتبط/مستقیم؛ اتکا به ظاهر؛ واگذاری به فرم | داده جاری؛ trigger به `ROZ1-SAFE` | health fields، safety time/data/action | ROZ1-07، ROZ1-08 | AUTHORED only |
| `ROZ1-08` | جمع‌بندی baseline موقت | خلاصه و correction؛ تشخیص قطعی؛ افشای Case Bible | accept/correct/unsure؛ missing data صریح | temporary baseline، hypotheses، correction | ROZ1-09 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `ROZ1-09` | برنامه جلسه دوم | formulation مشترک/بررسی ابزار آینده؛ مواجهه فوری؛ وعده دوره قطعی | continuation `active_assessment` یا review/transfer | next goal، instrument candidate، continuity | ROZ1-10 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate؛ consent ابزار بعداً authored |
| `ROZ1-10` | note و بازخورد | دسته‌بندی گفته/استنباط/مجهول؛ جعل؛ قضاوت آموزشی در پرونده | note validated/submitted/revision | note version و supervision/evidence links | ROZ1-07، ROZ1-09 | AUTHORED؛ AIR-005 فقط draft تأییدشونده |

## گذارهای سراسری

- `ROZ1-SAFE`: هر trigger، شاخه authored ایمنی/دکتر شعبانی را فعال می‌کند و جلسه عادی فقط طبق adapter ادامه/توقف می‌یابد.
- `ROZ1-EARLY-END`: علت، safety/continuity و owner پیگیری را ثبت می‌کند؛ session کامل گزارش نمی‌شود.
- `ROZ1-REPAIR`: ردکردن ترس، اطمینان‌گویی یا برچسب‌زنی فرصت اصلاح دارد؛ disclosure حساس خودکار باز نمی‌شود.
- `ROZ1-REFERRAL`: فقط پیش از پذیرش/طبق تصمیم حرفه‌ای؛ encounter اجرا نشده و state انتقال جای note جلسه را می‌گیرد.
- `ROZ1-RESUME`: resume از checkpoint بدون دوباره‌اعمال انتخاب و record write.

## نقاط پاسخ دلخواه

فقط `ROZ1-02`، `ROZ1-05`، `ROZ1-08` و `ROZ1-09` نامزدند. چارچوب/رضایت `ROZ1-01` و ایمنی `ROZ1-07` authored-only هستند. LOCAL فقط intent allowlist را پیشنهاد می‌کند؛ تشخیص، افشا و score نمی‌سازد.

## خروجی لازم برای عبور به dialogue

- copy و پاسخ روژان برای rapport خوب/کافی/ضعیف؛
- disclosure trigger هر رفتار ایمنی و زمینه واقعی کار؛
- mapping baseline/hypotheses/missing data به record؛
- specialist review پیش از هر متن ابزار یا مواجهه؛
- walkthrough حداقل رابطه خوب، repair و referral-before-acceptance.

