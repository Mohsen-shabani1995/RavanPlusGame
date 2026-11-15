# ممیزی یکپارچگی مرحله ۹

تاریخ: 2026-09-20 / دور۱۴۱  
وضعیت: `structural_pass_scientific_release_runtime_playtest_pending`

## دامنه

هسته امیررضا، تداوم پرونده‌های قبلی، تقویم، روش/دوز/ابزار، آموزش، سنجش، سوپرویژن، مسیر شغلی، کارگاه و handoff مرحله۱۰ بررسی شدند. این ممیزی ساختاری/محتوایی است و clinical validation یا اجرای بازی نیست.

## نتیجه شمار و هویت

| کنترل | نتیجه |
|---|---:|
| تماس‌های امیررضا | 12 |
| اپیزودهای تداوم شرطی | 14 |
| سقف کل تماس‌ها | 26 |
| گره‌ها | 78 |
| انتخاب‌ها | 234 |
| دقیقه تماس داستانی | 1395 |
| سقف دقیقه جزء روش | 355 |
| پرونده‌های carryover در ledger | 14 |
| شناسه تکراری encounter/node/choice | 0 / 0 / 0 |
| encounter یا node ثبت‌شده و مفقود در متن | 0 |

## کنترل معنا

- همه carryoverها شرط state/need/due/consent/capacity دارند؛ فهرست به caseload اجباری تبدیل نشده است.
- AMI01–12 predecessor و handoff به AMI13 را حفظ می‌کنند.
- هفته‌های سه‌تماسی به دو روز یا بیشتر تقسیم شده‌اند.
- contact minutes با method minutes و received جداست.
- completion روژان/نیما از شماره جلسه ساخته نمی‌شود.
- مهین پس از وقفه از نو و با صدای خودش ارزیابی می‌شود؛ گزارش همسر بدون رضایت وارد پرونده نمی‌شود.
- ابزار استاندارد تا manifest دقیق قفل و fallback تألیفی/مصاحبه فعال است.
- اینستاگرام، دوره پولی، درآمد و محل کار هیچ clinical state را تغییر نمی‌دهند.
- پایان فصل، pendingها را با owner/due تحویل می‌دهد و برای ورود پویان در۱۰ کسی را صوری ترخیص نمی‌کند.

## وضعیت بسته‌ها

| بسته | وضعیت |
|---|---|
| Case Bible و 12 تماس امیررضا | authored |
| 14 carryover و رجیستری | authored conditional |
| تقویم/ظرفیت fixture | authored، playtest pending |
| روش/دوز/ابزار | authored plan، manual/exact-version/review pending |
| 6 درس/سنجش/12 سوپرویژن/شغل/کارگاه | authored |
| entry/exit/reward/handoff | authored logical contract |
| runtime/save/network/UI | not implemented |

## بدهی انتشار

1. انتخاب و مرور مستقل manual/روش طولی امیررضا و حدود دوز؛
2. exact-version هر ابزار واقعاً استفاده‌شده و اتصال مدرک مجوز به ردیف؛
3. clinical/safety/medical/privacy review مستقل؛
4. playtest زمان فعال، بار خواندن، ظرفیت، RTL و repair؛
5. پارامترهای قرارداد/درآمد و persistence فنی نزد مهدیار/حقوق؛
6. asset/scene manifest تولیدی.

## نتیجه

مرحله۹ از `PARTIAL_CHAPTER` به `AUTHORED_WITH_DEBT` ارتقا می‌یابد. این ارتقا فقط یعنی اسناد اصلی فصل به هم متصل و قابل تحویل برای review شده‌اند؛ نه اینکه درمان‌ها تأیید، بازی ساخته یا فصل قابل انتشار شده باشد. گام محتوایی بعدی، یکپارچه‌سازی مرحله۱۰ با همین استاندارد است.
