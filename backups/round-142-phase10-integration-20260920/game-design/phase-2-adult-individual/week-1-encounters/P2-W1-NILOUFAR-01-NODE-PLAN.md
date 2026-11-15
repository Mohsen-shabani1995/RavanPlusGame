# Node Plan ادامه نیلوفر — P2-W1-NIL-01

وضعیت: `node_logic_draft_round_088_synced_to_approved_episode_plan_round_093`؛ بر overview مصوب دور 087 و [برنامه ادامه/پایان مصوب دور 092](../../cases/CASE-P1-01-NILOUFAR/PHASE-2-CONTINUATION-AND-ENDING-PLAN-V1.md) بنا شده است. copy دیالوگ، فن بالینی و rubric weight هنوز نهایی نیستند؛ `release_allowed = false`.

## قرارداد این سند

هر گزینه زیر «نیت پاسخ» است، نه متن نهایی. دیالوگ بعداً برای هر intent نوشته می‌شود. موتور فقط state همان playthrough و داده افشاشده را می‌خواند. `record write` به نسخه تازه اشاره دارد و هرگز پرونده ماه اول را overwrite نمی‌کند.

## مسیر اصلی

| node_id | هدف و نمایش | intentهای بازیکن | افشا/state transition | record write | فرصت rubric | tier/fallback |
|---|---|---|---|---|---|---|
| `NIL5-00` | مرور اجباری؛ نمایش outcome، formulation v4، ترجیح و شکاف‌های واقعی | انتخاب یک delta، یک نیاز باقی و هدف جلسه؛ یا نوشتن داده پنهان | داده پنهان رد و برای اصلاح برجسته می‌شود؛ plan معتبر `ready` می‌شود | snapshot همه فیلدهای پیش‌جلسه | NIL5-01، NIL5-02 | AUTHORED؛ فرم و یادآور ثابت |
| `NIL5-01` | بازگشت و بررسی رابطه | خوشامد و دعوت به اصلاح؛ ورود مستقیم به نتیجه؛ فرض بهبود | لحن/جزئیات براساس `relationship_state_at_return`؛ شاخه repair در صورت نیاز | `relationship_state_current` و `client_return_preference` | NIL5-05 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با تأیید intent؛ گزینه‌ها fallback |
| `NIL5-02` | delta از آخرین تماس | پرسش مقایسه‌ای باز؛ چک‌لیست‌خوانی؛ نتیجه‌گیری از ظاهر | تغییر کلی و حداکثر حوزه‌های افشاشده نگرانی/checking، خواب، کار/خانه، حمایت | `change_since_last_contact.*` با شاهد/زمان | NIL5-03، NIL5-02 | AUTHORED؛ no model |
| `NIL5-03` | مرور outcome برخورد سوم/چهارم | کنجکاوی درباره رخداد/معنا؛ تعریف موفق/شکست؛ فشار به تکرار | فقط شاخه واقعی `completed/partial/not_completed/alternative/assessment_only` اجرا می‌شود | prior path/status، current meaning، barrier/learning | NIL5-04 | AUTHORED؛ جدول شاخه کامل |
| `NIL5-04` | بازبینی formulation طولی | جمع‌بندی موقت و درخواست correction؛ تشخیص‌گویی؛ تکرار نسخه قبلی بدون delta | نیلوفر می‌پذیرد/اصلاح می‌کند/مطمئن نیست؛ اطلاعات رابطه‌حساس فقط در state مجاز | formulation delta/current version/correction | NIL5-06، NIL5-02 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate؛ تأیید intent و fallback گزینه‌ای |
| `NIL5-05` | سلامت و ایمنی جاری | سؤال مرتبط و زمان‌مند؛ اتکا به پاسخ ماه قبل؛ اتکا به ظاهر | داده جاری طبق authored adapter؛ trigger تازه مسیر `NIL5-SAFE` را فعال می‌کند | health change، safety time scope/data/action | NIL5-09 | AUTHORED only؛ LOCAL/CLOUD ممنوع |
| `NIL5-06` | توافق بر تمرکز کوتاه‌مدت | پیشنهاد همراه دلیل، یک هدف و یک شاخص؛ تحمیل روش؛ وعده بهبود | focus `agreed/revise/further_assessment`؛ مخالفت نیلوفر معتبر است | episode goal v1، focus، indicator، rationale، preference | NIL5-07 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate و تأیید intent |
| `NIL5-07` | اقدام کم‌خطر یا پایش جایگزین | تمایز کنترل کاری لازم/بازبینی اضافه، انتخاب/معیار/حق توقف؛ اجبار؛ نتیجه آینده | نوع اقدام پس از رضایت؛ outcome فقط `pending/not_applicable` | target، action، consent، baseline status، review measure/time | NIL5-08 | AUTHORED only در رضایت؛ فن دقیق placeholder تا sign-off |
| `NIL5-08` | جمع‌بندی، teach-back و توضیح بازه | خلاصه/اصلاح و توضیح اینکه سه تماس نقطه بازبینی‌اند؛ اعلام درمان کامل یا وعده پایان | نیلوفر برنامه را تأیید/اصلاح می‌کند؛ موعد/owner و نبود تضمین روشن | shared summary، correction، next goal/status، review_window_explained | NIL5-07، NIL5-10 | AUTHORED؛ پاسخ دلخواه LOCAL-candidate با انتخاب intent؛ fallback گزینه‌ای |
| `NIL5-09` | ثبت پساجلسه و بازگشت تقویم | دسته‌بندی داده، مجهول و plan؛ جعل پاسخ؛ مخلوط‌کردن feedback | note draft → validation → submitted/revision_required | clinical note version و links؛ feedback جدا | NIL5-02، NIL5-10 | AUTHORED؛ کمک خلاصه‌سازی AIR-005 فقط draft/تأییدشونده |
| `NIL5-10` | مرور برنامه توسط دکتر شعبانی | ارائه هدف/شاهد/ابهام؛ درخواست تأیید صوری | `proceed/adapt/further_assessment/urgent_action` | supervisor review id، reason، required correction | NIL5-06 تا NIL5-10 | AUTHORED only |

## گذارهای سراسری

- `NIL5-SAFE`: هر trigger ایمنی/اخلاقی، مسیر عادی را متوقف و دکتر شعبانی را طبق adapter مصوب وارد می‌کند؛ مدل تصمیم‌گیر نیست.
- `NIL5-EARLY-END`: دکمه پایان جلسه دلیل، جمع‌بندی حداقلی، وضعیت ایمنی/تداوم و owner تماس بعدی می‌خواهد؛ record `ended_early` می‌گیرد.
- `NIL5-REPAIR`: برای برداشت اشتباه/گسست رابطه، یک فرصت اصلاح authored پیش از کاهش افشای بعدی می‌دهد.
- `NIL5-RESUME`: قطع برنامه/شبکه از آخرین checkpoint گره برمی‌گردد؛ پاسخ ثبت‌شده دوباره اعمال نمی‌شود.

## نقاط پاسخ دلخواه

فقط `NIL5-01`، `NIL5-04`، `NIL5-06` و `NIL5-08` نامزدند. `NIL5-05` ایمنی و `NIL5-07` رضایت همیشه authored هستند. خاموشی/خطای LOCAL، همان گزینه‌های تألیفی را نشان می‌دهد و هیچ state یا امتیازی از دست نمی‌رود.

## خروجی لازم برای عبور به dialogue

- برای هر node، کلید copy خوب/ناقص/خطادار و متن پاسخ نیلوفر؛
- trigger دقیق هر disclosure و `not_observed` منصفانه rubric؛
- schema validation هر record write؛
- specialist sign-off برای فن/ایمنی؛
- walkthrough حداقل سه state: رابطه خوب، رابطه نیازمند ترمیم و outcome انجام‌نشده.

## خروجی همگام‌سازی دور 093

تماس پنجم از این پس baseline معتبر یا نبود آن، یک هدف، یک شاخص و توضیح بازه بازبینی را به [تماس ششم](../week-2-encounters/P2-W2-NILOUFAR-02-NODE-PLAN.md) تحویل می‌دهد. outcome نیلوفر همچنان مستقل از نمره بازیکن است. سه خروجی A/B/C فقط در [تماس هفتم](../week-3-encounters/P2-W3-NILOUFAR-03-NODE-PLAN.md) بعد از گیت آمادگی انتخاب می‌شوند.
