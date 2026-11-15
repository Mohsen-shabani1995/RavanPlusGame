# Node Plan تماس هفتم نیلوفر — P2-W3-NIL-03

وضعیت: `node_logic_draft_round_093_three_endings_product_approved`؛ clinical copy/adapter `pending`؛ `release_allowed = false`.

## قرارداد

این تماس review پایان است، نه مراسم پایان از پیش قطعی. مسیر A پایان توافقی canonical است؛ B ادامه مراقبت با انتقال و C توقف پایان/مداخله دکتر شعبانی نیز مصوب‌اند. انتخاب مسیر از state بالینی و ترجیح نیلوفر می‌آید، نه score بازیکن. مرجع: [برنامه علمی](../../cases/CASE-P1-01-NILOUFAR/PHASE-2-CONTINUATION-AND-ENDING-PLAN-V1.md).

## پیش‌شرط

- note تماس ششم و review دکتر شعبانی موجود باشد؛
- هدف و baseline قابل بازیابی یا نبودشان صریح باشد؛
- outcome فاصله تماس ششم تا هفتم واقعاً تعیین شده باشد؛
- گیت فعال ایمنی/پزشکی اجازه ورود مستقیم به مسیر A ندهد؛
- بازیکن مرور پرونده و یادداشت برنامه جلسه را تکمیل کند.

## مسیر مشترک پیش از A/B/C

| node_id | هدف | intentهای بازیکن | افشا/state | record write | فرصت ارزیابی | tier |
|---|---|---|---|---|---|---|
| `NIL7-00` | مرور کل قوس، نه فقط تماس قبلی | انتخاب هدف/روند/ابهام؛ گزینش فقط داده خوب | snapshot معتبر یا revision | longitudinal snapshot، missing/conflict | NIL7-01 تداوم | AUTHORED |
| `NIL7-01` | agenda مشترک review | توضیح هدف تصمیم؛ اعلام پایان قطعی؛ القای ترس | consent to review و اولویت نیلوفر | review agenda، client priority | NIL7-02 شفافیت | AUTHORED؛ LOCAL-candidate فقط intent |
| `NIL7-02` | نتیجه آخرین برنامه | پرسش مثال و معنا؛ تحسین/سرزنش؛ حدس | outcome واقعی + context | final interval outcome/evidence | NIL7-03 شاهد | AUTHORED |
| `NIL7-03` | روند هدف و کارکرد | مقایسه چند بازه؛ تمرکز یک روز؛ تکیه بر ظاهر | better/mixed/same/worse/unknown با داده موافق و مخالف | goal/function trend و source | NIL7-04 سنجش طولی | AUTHORED |
| `NIL7-04` | یادگیری/استقلال | درخواست توضیح چرخه و پاسخ مفید؛ آزمون حفظی؛ گفتن پاسخ | نیلوفر توضیح/اصلاح/عدم اطمینان | skill use، generalization، support needed | NIL7-05 مهارت واقعی | AUTHORED؛ LOCAL-candidate محدود |
| `NIL7-05` | سلامت/خلق/ایمنی جاری | سؤال زمان‌مند؛ کپی قبلی؛ حذف به‌خاطر پایان | `clear/needs_review/urgent`؛ urgent مستقیماً C | current review و trigger/owner | NIL7-06 ایمنی | AUTHORED only |
| `NIL7-06` | ترجیح نیلوفر | سؤال باز با گزینه روشن؛ فشار به پایان/ادامه | `prefers_end/continue/transfer/uncertain` | client preference + reason in own words | NIL7-07 تصمیم مشترک | AUTHORED |
| `NIL7-07` | ماتریس آمادگی پایان | ارائه evidence/counterevidence؛ تصمیم از score | `A/B/C` با دلیل و supervisor precondition | ending decision draft، unmet criteria | NIL7-08 reasoning | AUTHORED only |

## مسیر A — پایان توافقی canonical

| node_id | هدف | state/write | خطای قابل اصلاح/گیت |
|---|---|---|---|
| `NIL7-A1` | مرور آنچه کمک کرد/نکرد | effective elements با زبان نیلوفر؛ ineffective/uncertain جدا | فهرست کلی کتاب یا ادعای mastery همه فن‌ها |
| `NIL7-A2` | برنامه حفظ دستاورد | نشانه‌های هشدار، قدم اول، حمایت، زمان/راه تماس | «دیگر برنمی‌گردد» یا مسئولیت کامل بر مراجع |
| `NIL7-A3` | generalization محدود | یک موقعیت مرتبط و plan کم‌خطر | تعمیم به همه کار/خانواده |
| `NIL7-A4` | خلاصه کتبی/teach-back | summary تأیید/اصلاح؛ `planned_ending_after_shared_review` | عبارت cured/remission بدون داده |
| `NIL7-A5` | خداحافظی حرفه‌ای | دسترسی بازگشت و مرز رابطه روشن | وابستگی، وعده شخصی یا قطع سرد |

## مسیر B — ادامه مراقبت با انتقال

| node_id | هدف | state/write | خطای قابل اصلاح/گیت |
|---|---|---|---|
| `NIL7-B1` | توضیح صادقانه عدم آمادگی پایان | unmet goal/need بدون شکست‌نامیدن | «درمان جواب نداد» یا blame |
| `NIL7-B2` | گزینه و ترجیح | ادامه/همکار مناسب/مرور دکتر شعبانی | انتقال تنبیهی یا بدون انتخاب |
| `NIL7-B3` | handoff گرم | summary حداقلی با رضایت، owner، موعد و پذیرش | بستن قبل از confirmation |
| `NIL7-B4` | teach-back/سؤال | فهم برنامه و امکان اصلاح | ابهام مسئول بعدی |
| `NIL7-B5` | خروج پرونده بازیکن | `active_care_transferred_with_handoff` فقط پس از receipt | درمان تمام‌شده یا lost-to-follow-up جعلی |

## مسیر C — توقف پایان

| node_id | هدف | state/write | محدودیت |
|---|---|---|---|
| `NIL7-C1` | توقف گفت‌وگوی پایان و ورود دکتر شعبانی | `ending_cancelled_supervisor_action_required` | بازیکن تنها تصمیم نگیرد |
| `NIL7-C2` | تکمیل ارزیابی لازم | فقط authored adapter و داده پاسخ‌داده‌شده | متن آزاد/مدل تصمیم‌گیر نیست |
| `NIL7-C3` | تعیین مسئول/اقدام/زمان | plan نسخه‌دار و مسیر دسترسی | شماره/مقصد ساختگی ممنوع |
| `NIL7-C4` | جمع‌بندی متناسب با نیلوفر | فهم و ترجیح در حد امکان | وعده نتیجه یا نمایش شوک |
| `NIL7-C5` | پرونده فعال | episode بسته نمی‌شود؛ outcome بعدی open | استفاده از C برای هیجان/تنبیه ممنوع |

## پایان مشترک و پساجلسه

| node_id | هدف | transition/write | فرصت ارزیابی |
|---|---|---|---|
| `NIL7-08` | note بالینی مطابق A/B/C | note v7؛ diagnosis status، evidence، preference و owner | NIL7-09 مستندسازی |
| `NIL7-09` | review نهایی دکتر شعبانی | approve/revision/urgent؛ قضاوت آموزشی جدا | NIL7-10 سوپرویژن |
| `NIL7-10` | قفل transition | A archive-returnable؛ B transfer confirmed؛ C active supervisor | NIL7-11 تداوم |
| `NIL7-11` | بازخورد بازیکن | دو قوت/یک رشد/قدم بعد بر عمل بازیکن | outcome بیمار نمره مستقیم نیست |

## ماتریس انتخاب A/B/C

| شرط | A | B | C |
|---|---:|---:|---:|
| هدف/کارکرد با شواهد معنادار | لازم | ممکن است ناکافی باشد | تابع مسئله جاری |
| مهارت/برنامه مستقل | لازم | می‌تواند نیازمند ادامه باشد | بعد از اقدام فوری بررسی می‌شود |
| ترجیح پایان | لازم یا پذیرش آگاهانه | ترجیح ادامه/انتقال/عدم آمادگی | پایان فعلاً موضوع ثانویه |
| مسئله سلامت/ایمنی مانع | نباید فعال باشد | غیرurgent ممکن با هماهنگی | active/urgent یا مانع واضح |
| supervisor approval | لازم | handoff approval/receipt لازم | supervisor owns action |
| نتیجه پرونده | پایان برنامه‌ریزی‌شده | مراقبت فعال منتقل | پایان لغو، مراقبت فعال |

هیچ formula امتیازیِ خودکار جای این ماتریس را نمی‌گیرد. قواعد deterministic authored می‌توانند ناسازگاری روشن را مسدود کنند؛ judgment نهایی در محتوای تألیفی دکتر شعبانی نمایش داده می‌شود.

## rubric محتوایی تماس هفتم

| id | بُعد | شاهد |
|---|---|---|
| NIL7-01 | مرور طولی | همه تماس‌ها و داده مخالف دیده شد |
| NIL7-02 | شفافیت | review پایان به‌عنوان تصمیم مشترک توضیح داده شد |
| NIL7-03 | شاهد outcome | نتیجه واقعی، نه حدس یا score |
| NIL7-04 | هدف/کارکرد | روند زمان‌مند و اهمیت برای نیلوفر |
| NIL7-05 | استقلال مهارت | توضیح/کاربرد به زبان نیلوفر |
| NIL7-06 | ایمنی جاری | کپی پاسخ قدیمی نشد |
| NIL7-07 | ترجیح | پایان/ادامه/انتقال انتخاب واقعی |
| NIL7-08 | تصمیم A/B/C | دلیل و counterevidence ثبت |
| NIL7-09 | پرونده | status درست، نه cured یا completed جعلی |
| NIL7-10 | سوپرویژن | review و correction جدا |
| NIL7-11 | تداوم | راه بازگشت یا owner بعدی روشن |

## گیت‌ها و resume

- پایان زودهنگام جلسه، episode را خودکار نمی‌بندد.
- قطع شبکه از checkpoint برمی‌گردد؛ receipt انتقال/پایان idempotent است، ولی قرارداد فنی نزد مهدیار است.
- تغییر شاخه پس از ثبت نهایی فقط addendum/تصمیم جدید می‌سازد؛ history پاک نمی‌شود.
- اطلاعات حیاتی پشت relationship score پنهان نمی‌شوند.
- نبود opportunity در rubric `not_observed` است؛ انتخاب نامناسب با opportunity واقعی `observed_gap`.

## مسیر محتوا و AI

- AUTHORED: ماتریس A/B/C، ایمنی، ترجیح، handoff، ending، پرونده و feedback.
- LOCAL candidate: فقط intent mapping در NIL7-01/04؛ خروجی به گزینه تألیفی نگاشت می‌شود.
- CLOUD: none.

## آماده‌سازی بعدی

Record spec و disclosure map برای A/B/C، walkthrough سه مسیر، سپس copy غیرحساس. متن ایمنی/انتقال و عبارت‌های نهایی پایان تا sign-off تخصصی/adapter منتشر نمی‌شوند.
