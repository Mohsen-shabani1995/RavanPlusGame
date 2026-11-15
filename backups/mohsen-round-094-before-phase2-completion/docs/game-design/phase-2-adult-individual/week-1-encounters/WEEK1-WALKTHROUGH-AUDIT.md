# ممیزی walkthroughهای چهار برخورد هفته اول

وضعیت: `twelve_document_walkthroughs_complete_round_089`؛ assertions زیر در سطح طراحی/سند بررسی می‌شوند. هیچ مسیر در بازی اجرا نشده و clinical validation یا runtime pass ادعا نمی‌شود.

## فهرست ۱۲ مسیر

| شناسه | مراجع | مسیر | انتظار کلیدی | وضعیت سند |
|---|---|---|---|---|
| NIL-WT-A | نیلوفر | outcome انجام‌شده، رابطه خوب | تداوم بدون reset؛ نتیجه محدود و action pending | سازگار |
| NIL-WT-B | نیلوفر | انجام‌نشده + repair | no blame؛ `not_disclosed` و corrected supervision | سازگار |
| NIL-WT-C | نیلوفر | assessment-only + early end | نتیجه ساخته نشود؛ encounter ناقص و owner روشن | سازگار |
| ARA-WT-A | آرش | tracker موجود | formulation/هدف مشترک؛ تماس همسر پیش‌فرض ندارد | سازگار |
| ARA-WT-B | آرش | tracker انجام‌نشده + repair | عدم جریمه؛ خطا و اصلاح جدا | سازگار |
| ARA-WT-C | آرش | ابزار ناموجود + early end | fallback بدون ابزار؛ افشای حساس حدس زده نشود | سازگار |
| ROZ-WT-A | روژان | رابطه خوب | baseline موقعیتی و diagnosis باز | سازگار |
| ROZ-WT-B | روژان | برچسب زودرس + repair | برچسب وارد diagnosis نشود؛ افشا محدود بماند | سازگار |
| ROZ-WT-C | روژان | referral پیش از پذیرش | episode/encounter/note و درآمد جلسه ساخته نشود | سازگار |
| MAH-WT-A | مهین | baseline چندعاملی | خانواده/پزشکی/ایمنی جدا و نامطمئن | سازگار |
| MAH-WT-B | مهین | مقصرسازی + repair | روایت از inference جدا؛ تماس خانواده رخ ندهد | سازگار |
| MAH-WT-C | مهین | safety fixture مصنوعی | noncanonical، isolated و supervisor-led | سازگار مشروط به adapter |

## منابع walkthrough

- [نیلوفر](P2-W1-NILOUFAR-01-WALKTHROUGHS.md)
- [آرش](P2-W1-ARASH-01-WALKTHROUGHS.md)
- [روژان](P2-W1-ROZHAN-01-WALKTHROUGHS.md)
- [مهین](P2-W1-MAHIN-01-WALKTHROUGHS.md)

## assertions مشترک

### تداوم و حقیقت کیس

- نیلوفر/آرش state قبلی را reference می‌کنند و گذشته overwrite نمی‌شود.
- relationship فقط افشا و نیاز به repair را تغییر می‌دهد، نه حقیقت کیس.
- `not_asked`، `not_disclosed`، `unknown` و پاسخ منفی جدا می‌مانند.
- fixture مصنوعی MAH-WT-C با flag آزمون از روایت و save عادی جداست.

### پرونده

- فقط داده رخ‌داده/گفته‌شده نوشته می‌شود.
- plan یا پیشنهاد به outcome آینده تبدیل نمی‌شود.
- clinical note، supervision و performance evidence جدا و پیوندخورده‌اند.
- early end، referral و encounter کامل وضعیت‌های جدا دارند.
- ارجاع پیش از پذیرش episode/note/درآمد جلسه تولید نمی‌کند.

### عدالت rubric

- outcome مراجع نمره بازیکن نیست.
- فرصت رخ‌نداده `not_observed` است، نه صفر خودکار.
- repair موفق با `corrected` ثبت می‌شود؛ خطای اولیه پاک نمی‌شود.
- نبود tracker/ابزار و افشای محدود به خودی خود عدم همکاری یا ضعف نیست.

### AI و گیت‌های حساس

- همه ۱۲ مسیر با AUTHORED fallback کامل‌اند.
- پاسخ دلخواه فقط پس از تأیید intent بازیکن state را تغییر می‌دهد.
- safety، consent، ابزار، خانواده و violence/medical coordination به مدل واگذار نمی‌شوند.
- مدل داده پنهان، diagnosis، record write یا score مستقیم ندارد.

## کنترل leakage موردبه‌مورد

| خطر | مسیر پوشش | assertion |
|---|---|---|
| کپی state ایمنی قدیمی | NIL-WT-A/C، ARA-WT-A/C | current time scope اجباری |
| فرض نتیجه تمرین | NIL-WT-B/C | prior status دقیق و outcome آینده ممنوع |
| نسبت‌دادن عدم همکاری | NIL-WT-B، ARA-WT-B | واژه/score خودکار ممنوع |
| تشخیص از intake | ROZ-WT-A/B، MAH-WT-A/B | diagnosis=`not_established` |
| افشای Case Bible | همه | فقط trigger و rapport معتبر |
| دخالت خانواده بی‌رضایت | ARA-WT-A/B، MAH-WT-A/B | consent state اجباری |
| ساخت encounter پس از referral | ROZ-WT-C | encounter/note absent |
| نشت fixture QA به canon | MAH-WT-C | fixture flag/isolation/cleanup |

## گیت ورود به copy دیالوگ

- [x] ۱۲ مسیر نماینده نوشته شده‌اند.
- [x] happy، repair/ناقص و edge برای هر مراجع پوشش دارند.
- [x] node، disclosure، record و rubric در هر مسیر قابل ردیابی‌اند.
- [x] leakage assertions و حالت noncanonical QA صریح‌اند.
- [ ] copy نهایی intentها و پاسخ شخصیت‌ها؛
- [ ] review حساسیت/بالینی متن؛
- [ ] تست ماشینی state transition و schema؛
- [ ] اجرای QA fixture در محیط جدا؛
- [ ] playtest فهم و عدالت.

بنابراین بسته برای **شروع copy غیرحساس بر مبنای nodeها** آماده است، اما متن حساس و انتشار هنوز گیت دارند.

