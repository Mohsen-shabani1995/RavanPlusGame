# Node Plan ادامه آرش — P2-W1-ARA-01

وضعیت: `node_logic_draft_round_088`؛ بر overview مصوب دور 087 بنا شده است. copy، فن بالینی و وزن rubric نهایی نیستند؛ `release_allowed = false`.

## قرارداد این سند

گره‌ها نیت و state را مشخص می‌کنند، نه متن نهایی. فقط اطلاعات پرونده واقعی دو برخورد قبلی و افشای همین جلسه مجاز است. tracker و ابزار هر دو مسیر «استفاده نشد» معتبر دارند.

## مسیر اصلی

| node_id | هدف و نمایش | intentهای بازیکن | افشا/state transition | record write | فرصت rubric | tier/fallback |
|---|---|---|---|---|---|---|
| `ARA3-00` | مرور formulation، ایمنی، tracker، ابزار و شکاف‌ها | انتخاب یک تغییر، یک مجهول و هدف؛ یا بازگویی intake | plan معتبر `ready`؛ داده پنهان رد می‌شود | snapshot پیش‌جلسه و statusها | ARA3-01 | AUTHORED؛ فرم ثابت |
| `ARA3-01` | ورود و delta کلی | دعوت به مقایسه؛ نتیجه‌گیری «هنوز بهتر نشده»؛ خوش‌بینی زودرس | روزهای بهتر/سخت‌تر و حوزه آغازین؛ جزئیات براساس رابطه | overall delta و relationship state | ARA3-02، ARA3-03 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `ARA3-02` | مرور tracker | کنجکاوی؛ سرزنش؛ اعلام رابطه علّی | شاخه `used/partial/not_used/contradictory`؛ هیچ شاخه جریمه نیست | tracker fields، interpretation، barrier/limits | ARA3-04 | AUTHORED؛ no model |
| `ARA3-03` | کارکرد، خواب، فعالیت و حمایت | سؤال مقایسه‌ای؛ تمرکز فقط روی کار؛ فرض از ظاهر | deltaهای افشاشده و رخداد/حمایت تازه | mood/sleep/work/activity/support deltas | ARA3-02، ARA3-03 | AUTHORED؛ no model |
| `ARA3-04` | تکمیل حداکثر دو شکاف و ابزار اختیاری | توضیح دلیل/رضایت/محدودیت؛ چک‌لیست کامل؛ تشخیص از فرم | داده شکاف واقعی؛ ابزار فقط اگر release-enabled، در غیر این صورت skip معتبر | differential data؛ instrument metadata/result/limits یا not_used | ARA3-05 | AUTHORED only برای consent/tool؛ no model |
| `ARA3-05` | ایمنی جاری و معنای فاصله‌گرفتن | روشن‌سازی و سؤال مستقیم؛ اتکا به قبل؛ اتکا به ابزار | داده authored جاری؛ trigger مسیر `ARA3-SAFE` | safety time/data/action/adapter | ARA3-08 | AUTHORED only |
| `ARA3-06` | formulation مشترک | پیوند موقت و correction؛ «فقط مشغول شو»؛ اصطلاح‌گویی | قبول/اصلاح/تردید آرش؛ خودسرزنشگری فقط اگر افشا مجاز | formulation delta/version/corrections | ARA3-05، ARA3-06 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `ARA3-07` | هدف و قدم کوچک | هدف قابل مشاهده و انتخاب؛ تحمیل؛ وعده عملکرد | next step `agreed/revise/further_assessment` با مانع و مرور | goal، action type/detail، barrier، review | ARA3-07 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate؛ فن دقیق pending sign-off |
| `ARA3-08` | مرز همسر/حمایت | بررسی نیاز و رضایت؛ الزام گزارش؛ حذف کامل حمایت | `not_requested/discussed_no_consent/consent_pending/consent_documented` | spouse contact status و scope | ARA3-09 | AUTHORED only؛ رضایت از متن آزاد مستقل نیست |
| `ARA3-09` | جمع‌بندی و ادامه | خلاصه و correction؛ تشخیص/پایان قطعی؛ وعده سریع | teach-back و موعد؛ continuity مطابق state | summary، next appointment/continuity | ARA3-05، ARA3-07، ARA3-10 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `ARA3-10` | note و بازخورد | ثبت منشأ/مجهول/نسخه؛ جعل یا مخلوط ارزیابی | submitted/revision_required؛ feedback جدا | note version و supervision links | ARA3-10 | AUTHORED؛ AIR-005 فقط draft تأییدشونده |

## گذارهای سراسری

- `ARA3-SAFE`: trigger ایمنی مسیر عادی را متوقف/تعدیل و دکتر شعبانی را طبق adapter وارد می‌کند.
- `ARA3-EARLY-END`: دلیل، جمع‌بندی حداقلی، safety/continuity و owner تماس بعدی لازم است.
- `ARA3-REPAIR`: کوچک‌کردن فقدان، برچسب‌زنی یا سوءبرداشت یک فرصت اصلاح authored دارد؛ داده حساس تا ترمیم باز نمی‌شود.
- `ARA3-RESUME`: resume از checkpoint؛ بدون دوباره‌نوشتن پاسخ یا نتیجه ابزار.

## نقاط پاسخ دلخواه

فقط `ARA3-01`، `ARA3-06`، `ARA3-07` و `ARA3-09` نامزدند. ابزار/رضایت در `ARA3-04`، ایمنی در `ARA3-05` و مرز تماس در `ARA3-08` authored-only هستند.

## خروجی لازم برای عبور به dialogue

- copy هر intent و پاسخ آرش با سه state رابطه؛
- نگاشت tracker چهارحالته و ابزار available/unavailable؛
- trigger disclosure خودسرزنشگری/خانواده و `not_observed` rubric؛
- adapter ایمنی و نسخه ابزار sign-off شده یا fallback بدون ابزار؛
- walkthrough حداقل used، not_used و repair-needed.

