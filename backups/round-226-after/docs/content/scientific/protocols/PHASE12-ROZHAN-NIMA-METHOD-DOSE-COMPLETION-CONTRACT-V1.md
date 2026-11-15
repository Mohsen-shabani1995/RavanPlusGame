> **تقدم دور۲۲۶:** این قرارداد، شرط محتواییِ نامزد پایان است؛ اجرای کامل روش را تأیید نمی‌کند. [دفتر۲۵پرونده و حدود دوز](../../../quality/clinical-repairs/round-226/CASE-DOSE-SCOPE-LEDGER.md) حاکم است. نمایش۴۵دقیقه نمونه فعلی، رسید۶۰/۹۰دقیقه یا مقدار فن نمی‌سازد. فاصله دوره روژان در روایت۲–۶ با حدودچهارماه مدل منتخب هنوز نیازمند سازگارسازی مستند و داوری علمی است؛ عبارت «قفل‌شدن قرارداد» در تاریخ این سند به معنی حل این ناسازگاری نیست. آستانه بیش‌از۱۰ساعت NICE برای شدت CBT/ERP، به‌تنهایی معیار اتمام یا تضمین اثربخشی نیست؛ شرط پایان بازی نیز باید اجزا، کارکرد، بار، ترجیح و ارزیابی معتبر را جدا احراز کند.

# قرارداد روش، دوز و صلاحیت پایان روژان و نیما

نسخه 1.0 / دور۱۵۰ / وضعیت: `method_dose_contract_authored_exact_instrument_and_independent_review_pending`

## دامنه و حکم

این سند قواعد release محتوایی را تعریف می‌کند؛ تعداد جلسه یا رسیدن به مرحله۱۲ به‌تنهایی پایان درمان نیست. شاخه completion فقط با receipt واقعی اجرای بازی، بررسی چندبعدی outcome، تصمیم مشترک و review مستقل باز می‌شود. در غیر این صورت `continue`, `spaced`, `transfer` یا `completion_locked_review_pending` خروج معتبر است.

نگاشت encounter به receipt، دقیقه و جزء در [قرارداد receipt دور۱۵۲](PHASE12-ROZHAN-NIMA-RECEIPT-MAP-V1.md) تعریف شده است. آن سند ظرفیت تألیفی را از داده دریافت‌شده runtime جدا می‌کند.

## منابع خوانده‌شده

### اضطراب اجتماعی

- `KB-SAD-HOPE`: Hope, Heimberg, Juster & Turk، *Managing Social Anxiety: A Cognitive-Behavioral Therapy Approach، Client Workbook*، copyright 2000؛ PDF 61/چاپی47 برای ساخت و رتبه‌بندی موقعیت‌ها و PDF131/چاپی119 برای debrief یادگیری پس از exposure. SHA-256: `fd47b385dca712fdb0c4e84a569d478e2f6033783d572e5036401557600c146c`.
- [NICE CG159، توصیه 1.3.14](https://www.nice.org.uk/guidance/cg159/chapter/recommendations): مدل Heimberg شامل ۱۵جلسه۶۰دقیقه‌ای و یک جلسه۹۰دقیقه‌ای exposure در حدود چهار ماه، همراه آموزش، بازسازی شناختی، مواجهه تدریجی داخل/خارج جلسه، کار روی باورهای بنیادی و پیشگیری از عود. guideline همچنین outcome-informed supervision و سنجش جلسه‌ای را توصیه می‌کند.

### وسواس

- `KB-OCD-CLARK-2004`: David A. Clark، *Cognitive-Behavioral Therapy for OCD*، Guilford Press؛ PDF70–71/چاپی57–58 برای rationale، hierarchy و exposure/response prevention؛ PDF226/چاپی213 برای neutralization و mental control؛ PDF276–278/چاپی263–265 برای relapse prevention، residual symptoms، فاصله‌گذاری و راه بازگشت. SHA-256: `0d49e873ac41324c6ac3d5dc95e93b77f1427bee18105b32c196ac56b91220f7`.
- [NICE CG31، توصیه‌های 1.5.1 و 1.5.2](https://www.nice.org.uk/guidance/cg31/chapter/Recommendations): CBT شامل ERP؛ مداخله کم‌شدت تا۱۰ساعت درمانگر و مداخله پُرشدت بیش از۱۰ساعت؛ برای وسواس بدون اجبار آشکار، مواجهه با افکار و جلوگیری از آیین ذهنی/خنثی‌سازی؛ آموزش و سوپرویژن مناسب؛ پاسخ ناکافی نشانه نیاز به مرور است نه برچسب خودکار پایان/مقاومت.

این منابع معیار تشخیصی جاری، مجوز ابزار یا sign-off مستقل ایران نیستند. مثال‌های کتاب به دیالوگ بازی کپی نشده‌اند.

## روژان — `SAD-HEIMBERG-CG159-V1`

### انتخاب روش

سابقه بازی از مرحله۳ `active_heimberg_course` است و یک جلسه۹۰دقیقه‌ای `P3-W1-ROZ-04` دارد؛ تماس‌های بعدی hierarchy، prediction/outcome، شناخت، رفتار ایمنی، exposure/experiment، generalization و maintenance را دنبال می‌کنند. روش پنهانی به Clark-Wells تغییر نمی‌کند. توجه به self-focus و safety behaviour در صورت‌بندی مجاز است، اما نام course همچنان Heimberg باقی می‌ماند.

### دوز release

برای برچسب «دوره فردی CBT اجتماعی براساس مدل Heimberg تکمیل شد» باید ledger واقعی حداقل این الگو را نشان دهد:

- ۱۵ تماس درمانی۶۰دقیقه‌ای دریافت‌شده؛
- ۱ تماس۹۰دقیقه‌ای دریافت‌شده که exposure داخل جلسه receipt دارد؛
- حدود زمانی course با فاصله‌گذاری/وقفه مستند قابل‌توضیح باشد؛
- no-show، تماس اداری، طراحی تمرین یا جلسه‌ای که exposure آن رد/متوقف شده به‌عنوان exposure دریافت‌شده شمرده نشود؛
- تماس‌های بیش از course می‌توانند review/spacing/booster باشند، نه اینکه نقص اجزای course را با عدد بپوشانند.

### اجزای لازم

| جزء | شاهد حداقل |
|---|---|
| آموزش مدل اضطراب اجتماعی | teach-back مراجع و هدف مشترک |
| بازسازی شناختی | پیش‌بینی/برداشت و پاسخ متعادل در رخداد واقعی |
| hierarchy نسخه‌دار | موقعیت‌ها و درجه سختی با رضایت/حق توقف |
| exposure داخل جلسه | حداقل یک receipt واقعی؛ prediction، رفتار ایمنی، observable و learning |
| exposure بیرون جلسه | چند موقعیت تدریجی با performed/not-performed/context-changed |
| باور بنیادی | بررسی/اصلاح متناسب؛ نه جمله مثبت اجباری |
| generalization | انتقال یادگیری به موقعیت تازه |
| relapse/return plan | نشانه‌های بازگشت، اقدام خودیاری، زمان/راه مراجعه دوباره |

### outcome و پایان

چهار دامنه جدا مرور می‌شوند: هدف شخصی، کارکرد، اجتناب/مشارکت، رفتارهای ایمنی و تجربه/بار درمان. نمره ابزار کمکی است و به‌تنهایی پایان نمی‌دهد. [ممیزی دور۱۵۱](../assessments/ROUND151-EXACT-INSTRUMENT-AUDIT-ROZHAN-NIMA-V1.md) نشان داد فرم «اضطراب اجتماعی اندام» موجود، سازه اضطرابِ ارزیابی ظاهر بدن را می‌سنجد و برای outcome روژان رد می‌شود. exact-version مناسب SAD هنوز در `G145-05` باز است؛ تا mapping و آزمون scoring، نام ابزار/برش در build منتشر نمی‌شود. review مستقل باید dose receipt، fidelity و نتیجه مختلط را ببیند.

خروج:

- همه گیت‌ها + ترجیح پایان + plan → `COMPLETED_WITH_MAINTENANCE_PLAN`؛
- course دریافت شده ولی هدف/نیاز روشن مانده → `ACTIVE_TARGETED` یا `SPACED_REVIEW`؛
- dose/component ناقص → `COMPLETION_LOCKED_REVIEW_PENDING`؛
- نیاز خارج دامنه → `TRANSFER_PENDING/RECEIVED` با interim owner.

## نیما — `OCD-CBT-ERP-INTENSIVE-V1`

### انتخاب روش

نام release «CBT اختصاصی وسواس شامل ERP پُرشدت» است، نه ادعای اجرای کامل یک manual تجاری خاص. Clark 2004 مدل و اجزا را پشتیبانی می‌کند؛ NICE شدت را بر حسب ساعت درمانگر تعریف می‌کند. وجود۲۴تماس یا بیشتر، بدون دقیقه و receipt ERP، course کامل نیست.

### دوز release

- `received_therapist_minutes` برای CBT/ERP باید **بیش از۶۰۰دقیقه** باشد؛ دقیقاً۶۰۰ «بیش از۱۰ساعت» نیست.
- فقط دقیقه اجزای روش که واقعاً دریافت شده‌اند شمرده می‌شود؛ assessment عمومی، no-show، outreach، گفت‌وگوی اداری و homework صرفاً برنامه‌ریزی‌شده در این جمع نیست.
- دوز بیشتر به‌تنهایی completion نیست و exposure شدیدتر خودکار بهتر نیست.
- توقف، تعدیل، رد تمرین و burden مراجع داده معتبرند؛ اطاعت معیار پاداش نیست.

### اجزای لازم

| جزء | شاهد حداقل |
|---|---|
| ارزیابی/صورت‌بندی مشترک | obsession، اجبار آشکار/ذهنی، خنثی‌سازی، reassurance، avoidance، کارکرد و افتراق/ایمنی |
| rationale قابل‌فهم | teach-back درباره چرخه و هدف ERP |
| hierarchy نسخه‌دار | محرک/پیش‌بینی/urge، درجه و انتخاب مشترک |
| exposure دریافت‌شده | چند receipt در سطوح متناسب، داخل یا بیرون جلسه |
| response prevention | رفتار آشکار، آیین ذهنی و neutralization هدف‌گذاری و ثبت شوند |
| مرور یادگیری/مانع | نتیجه واقعی، ritual substitution، reassurance و burden |
| تعمیم و خودمدیریتی | استفاده در موقعیت تازه و توان انتخاب گام متناسب |
| پیشگیری از عود | انتظار واقع‌بینانه residual symptom، trigger، پاسخ به برگشت، عدم neutralization، راه کمک و spacing |

خانواده فقط با رضایت و تناسب در نقش حمایت‌کننده وارد می‌شود و نباید به co-therapist اجباری یا ابزار reassurance تبدیل شود.

### outcome و پایان

دامنه‌ها: فراوانی/زمان و interference وسواس و اجبار، اجتناب، کارکرد، توان جلوگیری از پاسخ آشکار/ذهنی، burden و ترجیح. [ممیزی دور۱۵۱](../assessments/ROUND151-EXACT-INSTRUMENT-AUDIT-ROZHAN-NIMA-V1.md) فایل موجود را به‌عنوان YBOCS **خودگزارشی** ۱۰ماده‌ای/هفت‌روزه شناسایی کرد؛ این فرم نسخه مصاحبه‌گر بالینی نیست و فعلاً فقط نامزد پایش کمکی است. تا review نسخه/ترجمه/scoring/حقوق، آزمون نمونه‌نمره و اتصال manifest انجام نشود، cutoff یا تغییر معنادار release نمی‌شود.

خروج:

- >۶۰۰دقیقه دریافت واقعی + همه اجزا + outcome چندبعدی + توان plan با کلمات خود مراجع + review → `COMPLETED_WITH_MAINTENANCE_PLAN`؛
- اجزا/دوز یا outcome ناقص → `ACTIVE_TARGETED` یا `COMPLETION_LOCKED_REVIEW_PENDING`؛
- پاسخ ناکافی پس از course کافی → مرور چندرشته‌ای/انتقال متناسب، نه سرزنش یا «مقاوم» خودکار؛
- SAFE/MED تازه → مسیر منتشرشده ایمنی/پزشکی مقدم.

## الگوریتم authored مشترک

```text
if SAFE_or_MED_active:
    route_to_published_override()
elif actual_receipt_missing or method_version_missing:
    outcome = COMPLETION_LOCKED_REVIEW_PENDING
elif dose_gate_false or required_component_missing:
    outcome = ACTIVE_TARGETED_or_TRANSFER
elif multidomain_outcome_review_missing or client_preference_missing:
    outcome = COMPLETION_LOCKED_REVIEW_PENDING
elif independent_review_not_signed:
    outcome = COMPLETION_LOCKED_REVIEW_PENDING
else:
    outcome = shared_end_or_spacing_decision
```

AI، خرید، امتیاز بازی، تعداد تماس، پایان فصل یا نظر بازیکن نمی‌تواند گیت را override کند.

## fixtureهای علمی لازم

1. روژان با ۱۵×۶۰ +۱×۹۰ و همه اجزا، نتیجه مختلط و ترجیح spacing؛ completion اجباری نشود.
2. روژان با۲۳تماس ولی بدون receipt exposure۹۰؛ completion قفل بماند.
3. نیما با۶۰۰دقیقه دقیق؛ intensive gate رد شود.
4. نیما با۶۳۰دقیقه اما آیین ذهنی بررسی‌نشده؛ completion قفل بماند.
5. نیما با dose/اجزا کامل و نمره بهتر ولی کارکرد دشوار؛ تصمیم مشترک ادامه ممکن باشد.
6. reload پس از review، receiptها دوباره جمع یا دوبرابر نشوند.

## بدهی باقی‌مانده

- exact-version ابزارهای outcome و مجوز/ترجمه/scoring در manifest؛
- نگاشت برنامه‌ای تماس‌ها و سقف دقیقه در [receipt map دور۱۵۲](PHASE12-ROZHAN-NIMA-RECEIPT-MAP-V1.md) و JSON همراه نوشته شده؛ اجرای receiptهای واقعی، بررسی انطباق جزء/شاخه و review مستقل باقی است؛
- review مستقل علمی/ایمنی/حریم و سیاست بومی؛
- runtime fixture و playtest.

این سند method/dose contract را می‌بندد، نه اینکه داده اجرای آینده یا sign-off را از قبل مثبت اعلام کند.
