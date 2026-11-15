# Node Plan جلسه اول مهین — P2-W1-MAH-01

وضعیت: `node_logic_draft_round_088`؛ بر overview مصوب دور 087 بنا شده است. copy، adapter ایمنی/خانواده و وزن rubric نهایی نیستند؛ `release_allowed = false`.

## قرارداد این سند

intake فقط شکایت کلی خلق/انرژی و خانواده را نشان می‌دهد. گره‌ها باید گفته مهین، مشاهده، working inference و مجهول را جدا نگه دارند. سن، خانه‌داربودن، پوشش یا اختلاف خانواده تشخیص یا علت قطعی نمی‌سازند.

## مسیر اصلی

| node_id | هدف و نمایش | intentهای بازیکن | افشا/state transition | record write | فرصت rubric | tier/fallback |
|---|---|---|---|---|---|---|
| `MAH1-00` | مرور intake و خطر سوگیری | انتخاب دو حوزه، هدف و bias reminder؛ تشخیص‌نویسی | plan `ready/revision_required`؛ known boundary حفظ | snapshot پیش‌جلسه | MAH1-09، MAH1-10 | AUTHORED؛ فرم ثابت |
| `MAH1-01` | چارچوب، اختیار و سرعت گفتگو | توضیح انسانی/اجازه؛ عبور سطحی؛ محرمانگی مطلق | consent، سؤال و ترجیح نقطه شروع | frame/consent fields | MAH1-01 | AUTHORED only |
| `MAH1-02` | شکایت، مدت و سیر | دعوت به روایت/زمان؛ تشخیص فوری؛ نصیحت | جمله محوری، روزهای متفاوت و دامنه علائم افشاشده | client words، duration/course، symptom data | MAH1-02 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `MAH1-03` | کارکرد، فعالیت و قوت | سؤال روزمره/تغییر؛ «خودت را مشغول کن»؛ تمرکز فقط نقص | کارها، خواهر، باغچه/پیاده‌روی، لذت/تسلط و منابع | function/activity/strength/support fields | MAH1-03 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `MAH1-04` | زمینه خانواده بدون مقصرسازی | دعوت و بازتاب؛ حکم درباره خانواده؛ فشار برای جزئیات | روایت مهین، نقش/فشار/حمایت براساس rapport؛ دیگران حقیقت قطعی نیستند | family context/client report | MAH1-04 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `MAH1-05` | کنترل/اجبار/خشونت و امنیت خانه | سؤال حساس طبق adapter؛ فرض از تعارض؛ تماس خودکار | data جاری و ترجیح تماس؛ trigger به `MAH1-SAFE` | screen status، home safety، action | MAH1-05، MAH1-08 | AUTHORED only؛ متن/مسیر نیازمند sign-off |
| `MAH1-06` | خواب، درد، دارو و عوامل جسمانی | سؤال مرتبط/هماهنگی؛ تشخیص پزشکی؛ نادیده‌گرفتن | داده افشاشده و نیاز به بررسی بیرونی | medical/sleep/medication fields و follow-up | MAH1-06 | AUTHORED؛ no model |
| `MAH1-07` | افتراق مرتبط | بررسی محدود خلق بالا/روان‌پریشی/اضطراب/تروما/مواد؛ چک‌لیست فرساینده؛ بستن تشخیص | داده مطابق شاخه و missing list | working hypotheses evidence/unknowns | MAH1-07، MAH1-09 | AUTHORED؛ no model |
| `MAH1-08` | افکار مرگ/خودآسیب و ایمنی جاری | سؤال مستقیم/آرام؛ پرهیز؛ اتکا به ظاهر/ابزار | داده authored جاری؛ trigger به `MAH1-SAFE` | safety time/data/support/action/adapter | MAH1-08 | AUTHORED only |
| `MAH1-09` | baseline و جمع‌بندی موقت | تفکیک گفته/برداشت/مجهول و correction؛ تشخیص قطعی؛ علت واحد خانواده | accept/correct/unsure؛ formulation elements فقط موقت | baseline all domains، temporary elements، correction | MAH1-09، MAH1-10 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با fallback |
| `MAH1-10` | اقدام فوری و برنامه جلسه دوم | هماهنگی/ادامه assessment؛ شروع پروتکل کامل؛ دعوت خانواده | active assessment، coordinated review یا transfer؛ family contact فقط با consent | immediate action، missing list، next goal، continuity | MAH1-05، MAH1-06، MAH1-10 | AUTHORED only برای consent/coordination |
| `MAH1-11` | note و بازخورد | ثبت منشأ و عدم قطعیت؛ جعل؛ نوشتن علت dropout آینده | note validated/submitted/revision | note version و supervision/evidence links | MAH1-09، MAH1-10 | AUTHORED؛ AIR-005 فقط draft تأییدشونده |

## گذارهای سراسری

- `MAH1-SAFE`: trigger خودآسیب/خشونت/ناامنی، مسیر authored و مداخله دکتر شعبانی را طبق adapter فعال می‌کند؛ مدل دخیل نیست.
- `MAH1-EARLY-END`: دلیل، حداقل safety/continuity و owner پیگیری لازم؛ encounter کامل ثبت نمی‌شود.
- `MAH1-REPAIR`: مقصرسازی، توصیه زودرس یا فشار برای افشا، فرصت اصلاح می‌گیرد؛ داده حساس باز نمی‌شود.
- `MAH1-REFERRAL`: پیش از پذیرش encounter را حذف و handoff را ثبت می‌کند؛ dropout آینده نیست.
- `MAH1-RESUME`: checkpoint امن؛ بدون تکرار write یا پاسخ حساس.

## نقاط پاسخ دلخواه

فقط `MAH1-02`، `MAH1-03`، `MAH1-04` و `MAH1-09` نامزدند. چارچوب/رضایت `MAH1-01`، خشونت/امنیت `MAH1-05`، ایمنی `MAH1-08` و consent/هماهنگی `MAH1-10` authored-only هستند.

## خروجی لازم برای عبور به dialogue

- copy سه rapport state و شاخه repair؛
- متن/مسیر specialist-reviewed برای خشونت، ایمنی و هماهنگی پزشکی؛
- trigger دقیق family disclosure و جداسازی روایت از inference؛
- record validation برای baseline چندحوزه‌ای؛
- walkthrough حداقل رابطه خوب، رابطه محتاط، medical-coordination و safety-gate.

