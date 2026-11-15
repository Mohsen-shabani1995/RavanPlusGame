# Node Plan تماس ششم نیلوفر — P2-W2-NIL-02

وضعیت: `node_logic_draft_round_093_based_on_product_approved_ending_model`؛ معنای بالینی/فن `clinical_review_pending` و `release_allowed = false`.

## قرارداد

این سند نیت، افشا، state و write پرونده را مشخص می‌کند؛ متن دیالوگ نهایی نیست. تماس ششم فقط یک هدف اصلی را پیش می‌برد. هیچ node تشخیص GAD، درمان کامل یا نتیجه فاصله جلسه را جعل نمی‌کند. مرجع: [برنامه علمی تماس‌های 5–7](../../cases/CASE-P1-01-NILOUFAR/PHASE-2-CONTINUATION-AND-ENDING-PLAN-V1.md).

## پیش‌شرط‌ها

- تماس پنجم با note معتبر یا addendum تأییدشده ثبت شده باشد؛
- formulation v5، هدف و شاخص انتخابی قابل بازیابی باشند؛
- outcome برنامه فاصله‌ای یکی از وضعیت‌های صریح باشد؛
- اگر تماس پنجم گیت سلامت/ایمنی ساخته، مسیر عادی قفل بماند؛
- مرور پرونده 2–3 دقیقه قبل از ورود انجام شود.

## مسیر اصلی

| node_id | هدف/نمایش | intentهای بازیکن | افشا و transition | record write | فرصت ارزیابی | tier/fallback |
|---|---|---|---|---|---|---|
| `NIL6-00` | مرور اجباری v5، هدف، baseline و برنامه | انتخاب هدف/شاهد/مجهول؛ یا ساختن نتیجه | نتیجه ساختگی رد؛ snapshot معتبر `ready` | `pre_session_snapshot`، `selected_goal`، `known_outcome_status` | NIL6-01 تداوم | AUTHORED فرم ثابت |
| `NIL6-01` | ورود و agenda کوتاه | دعوت به اولویت نیلوفر؛ شروع با نصیحت؛ اعلام موفقیت از پرونده | هدف امروز `confirmed/revised/uncertain`؛ repair اگر رابطه محتاط | `client_priority_today`، `relationship_state_current` | NIL6-02 مشارکت | AUTHORED؛ متن آزاد فقط LOCAL-candidate با fallback |
| `NIL6-02` | نتیجه فاصله جلسه | پرسش رخداد/زمینه/معنا؛ دوگانه موفق/شکست؛ فشار برای انجام | فقط شاخه واقعی `completed/partial/not_completed/declined/alternative/unsuitable` | `between_session_data_status` و شاهد | NIL6-03 مرور بدون قضاوت | AUTHORED |
| `NIL6-03` | وصل‌کردن داده به چرخه | hypothesis مشترک؛ تشخیص‌گویی؛ نادیده‌گرفتن داده خلاف انتظار | formulation v5→v6 با پذیرش/اصلاح/عدم اطمینان | `formulation_delta`، `client_correction` | NIL6-04 reasoning | AUTHORED؛ LOCAL فقط نگاشت intent |
| `NIL6-04` | سلامت/ایمنی و تناسب جاری | مرور زمان‌مند؛ کپی پاسخ قبلی؛ اتکا به ظاهر | `clear_for_planning` یا `NIL6-SAFE/MEDICAL/UNSUITABLE` | health/safety scope، trigger و owner | NIL6-05 ایمنی/صلاحیت | AUTHORED only |
| `NIL6-05` | انتخاب مسیر امروز | آزمایش checking؛ حل مسئله؛ پایش بیشتر؛ تحمیل فن | `experiment/problem_solving/monitoring/further_assessment/deferred` پس از انتخاب نیلوفر | `selected_intervention_path` و rationale | NIL6-06 تناسب | AUTHORED؛ مقدار canonical برابر `problem_solving` است |
| `NIL6-06A` | اگر آزمایش کم‌خطر مناسب است: مرز کنترل لازم/اضافه | معیار شغلی + پیش‌بینی + حق توقف؛ حذف کنترل لازم؛ توصیه کلی «کمتر چک کن» | plan `agreed/adapted/declined`؛ outcome آینده pending | target report، required checks، excess loop، prediction، consent | NIL6-07 طراحی ایمن | AUTHORED only؛ متن فن منتظر sign-off |
| `NIL6-06B` | اگر نگرانی مسئله قابل اقدام است | تعریف مسئله/هدف/قدم؛ حل همه نگرانی‌ها؛ advice دادن | یک قدم عملی یا return to monitoring | problem، goal، chosen step، barrier/review | NIL6-07 طراحی متناسب | AUTHORED only |
| `NIL6-06C` | اگر داده کافی/تناسب نیست | پایش/ارزیابی و توضیح دلیل؛ پرکردن وقت با فن دیگر | uncertainty حفظ؛ plan بررسی | missing data، monitoring choice، consult | NIL6-07 تحمل عدم قطعیت | AUTHORED |
| `NIL6-07` | teach-back و پیش‌بینی مانع | درخواست بازگویی/اصلاح؛ امتحان حافظه؛ وعده اثر | نیلوفر plan را تأیید/اصلاح/رد می‌کند | `client_understanding`، `anticipated_barrier`، `fallback` | NIL6-08 ارتباط | AUTHORED؛ LOCAL-candidate اختیاری |
| `NIL6-08` | مرور آمادگی تماس هفتم | توضیح review؛ وعده پایان؛ تهدید ادامه | `ending_readiness = likely/uncertain/not_ready` با شاهد و counterevidence | readiness، evidence[]، counterevidence[] | NIL6-09 صداقت پایان | AUTHORED |
| `NIL6-09` | پایان و موعد | جمع‌بندی دوطرفه؛ پایان مبهم؛ نتیجه آینده | زمان/owner تماس هفتم روشن | shared summary، next encounter goal/status | NIL6-10 تداوم | AUTHORED |
| `NIL6-10` | note پساجلسه | داده/فرضیه/plan جدا؛ ادغام یا جعل | submitted یا revision required | note v6 و پیوند rubric جدا | NIL6-11 مستندسازی | AUTHORED؛ خلاصه‌ساز فقط draft قابل تأیید |
| `NIL6-11` | مرور دکتر شعبانی | شواهد موافق/مخالف پایان؛ درخواست rubber stamp | `proceed_to_ending_review/continue_or_transfer_review/urgent_action` | supervisor review id و reason | NIL6-12 استفاده از سوپرویژن | AUTHORED only |

## گذارهای استثنا

- `NIL6-SAFE`: روند عادی و پایان برنامه‌ریزی‌شده متوقف؛ دکتر شعبانی طبق adapter وارد می‌شود.
- `NIL6-MEDICAL`: یافته تازه نیازمند هماهنگی پزشکی؛ هیچ نتیجه آزمایش پزشکی جعل نمی‌شود.
- `NIL6-UNSUITABLE`: آزمایش کم‌خطر نیست یا با وظیفه شغلی تعارض دارد؛ مسیر B/C انتخاب می‌شود.
- `NIL6-DECLINED`: نپذیرفتن تمرین معتبر است؛ plan جایگزین/مرور ترجیح.
- `NIL6-REPAIR`: برداشت/لحن نامناسب اصلاح و پاسخ اولیه در history حفظ می‌شود.
- `NIL6-EARLY-END`: دلیل، وضعیت جاری، مسئول و موعد ثبت؛ پایان episode رخ نمی‌دهد.
- `NIL6-RESUME`: بازگشت از checkpoint بدون اجرای دوباره write/امتیاز.

## disclosure truth table

| state ورودی | آنچه نیلوفر می‌تواند بگوید | آنچه نباید ساخته شود |
|---|---|---|
| completed | موقعیت، مقدار تقریبی، اضطراب/میل، پیامد و یادگیری واقعی | «هیچ خطایی نشد» مگر authored branch آن را دارد |
| partial | بخش انجام‌شده، نقطه برگشت به checking و اطلاعات مفید | ناموفق/مقاوم |
| not_completed | مانع/شرایط/ترجیح در حد branch | علت روان‌شناختی پنهان |
| declined | دلیل انتخابی یا عدم تمایل بدون بازجویی | بی‌انگیزگی/عدم همکاری |
| alternative | داده همان پایش یا حل مسئله | تبدیل خودکار به آزمایش checking |
| unsuitable | تغییر زمینه شغلی/سلامت یا کشف معیار کنترل لازم | نتیجه اجرای فن |

## rubric محتوایی تماس ششم

| id | بُعد | شاهد قابل مشاهده |
|---|---|---|
| NIL6-01 | تداوم | v5/goal/outcome واقعی مصرف شد |
| NIL6-02 | مشارکت | اولویت و اصلاح نیلوفر وارد agenda شد |
| NIL6-03 | مرور غیرتنبیهی | outcome برچسب موفق/شکست نگرفت |
| NIL6-04 | reasoning | formulation با داده موافق/مخالف تغییر کرد |
| NIL6-05 | سلامت/صلاحیت | بررسی جاری و توقف در trigger |
| NIL6-06 | تناسب فن | یک مسیر با دلیل و preference |
| NIL6-07 | ایمنی آزمایش | کنترل کاری لازم حذف نشد؛ پیش‌بینی/رضایت/مرور |
| NIL6-08 | teach-back | plan قابل اصلاح و مانع/جایگزین روشن |
| NIL6-09 | آمادگی پایان | evidence و counterevidence هر دو ثبت |
| NIL6-10 | تداوم/پرونده | موعد، owner و note نسخه‌دار |
| NIL6-11 | صداقت داده | unknown/not_asked/negative جدا |
| NIL6-12 | سوپرویژن | تصمیم دکتر شعبانی دلیل‌دار، نه امضای صوری |

وزن/آستانه هنوز `assessment_review_pending` است. outcome بالینی نیلوفر نمره مستقیم نیست.

## مسیر محتوا و AI

- AUTHORED: همه stateها، disclosureها، رضایت، سلامت/ایمنی، مداخله، آمادگی پایان و rubric.
- LOCAL candidate: فقط intent mapping در NIL6-01/03/07؛ خروجی clinical state تازه نمی‌سازد.
- CLOUD: none.

## آماده‌سازی بعدی

پس از sign-off منطق: record spec و disclosure map مستقل، walkthroughهای حرفه‌ای/repair/edge، سپس copy غیرحساس. متن دقیق آزمایش و ایمنی تا review تخصصی نوشته/منتشر نمی‌شود.
