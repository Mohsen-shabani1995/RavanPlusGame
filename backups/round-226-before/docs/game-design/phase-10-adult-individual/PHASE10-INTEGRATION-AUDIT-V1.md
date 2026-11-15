# ممیزی یکپارچگی مرحله ۱۰

تاریخ: 2026-09-20 / دور ۱۴۲  
وضعیت: `structural_pass_scientific_release_runtime_playtest_pending`

## دامنه

دو خط اصلی پویان و امیررضا، پرونده‌های تداوم، تقویم، روش/دوز/ابزار، آموزش، سنجش، سوپرویژن، مسیر شغلی، کارگاه و handoff مرحله۱۱ بررسی شدند. این ممیزی ساختاری/محتوایی است؛ clinical validation، بررسی حقوقی، build و اجرای بازی نیست.

## نتیجه شمار و هویت

| کنترل | نتیجه |
|---|---:|
| تماس‌های اصلی پویان + امیررضا | 24 |
| اپیزودهای تداوم شرطی | 14 |
| سقف کل تماس‌ها | 38 |
| گره‌ها | 114 |
| انتخاب‌ها | 342 |
| دقیقه تماس داستانی | 2010 |
| سقف دقیقه جزء روش | 380 |
| پرونده‌های carryover در ledger | 14 |
| شناسه تکراری encounter/node/choice | 0 / 0 / 0 |
| encounter یا node ثبت‌شده و مفقود در متن | 0 |

## کنترل معنا

- پویان به ارزیابی، صورت‌بندی مشترک، طرح تیمی و حمایت ساختاریافته محدود است؛ ۱۲ تماس full DBT/MBT یا پایان درمان اعلام نمی‌شود.
- دقیقه روش تخصصی منتسب به بازیکن برای پویان صفر است؛ اجزای تیم فقط با provider/receipt/actual date ثبت می‌شوند.
- امیررضا ۱۳–۲۴ فقط از state واقعی AMI12 و predecessor واقعی ادامه می‌یابد.
- هر carryover شرط state/need/due/consent/scope/capacity دارد و همه ۱۴ مورد برای یک playthrough اجباری نیستند.
- مسیر معمول فقط یک carryover در هفته دارد؛ W3/W7 capacity resolver دارند.
- تماس، جزء روش برنامه‌ای و جزء دریافت‌شده جدا هستند.
- completion روژان/نیما بدون manual/dose/fidelity/outcome قفل می‌ماند.
- گزارش همسر مهین بدون رضایت حقیقت پرونده نیست؛ بازگشت از صدای خود مهین شروع می‌شود.
- ابزار استاندارد تا manifest دقیق قفل و fallback تألیفی/مصاحبه فعال است.
- دوره، استوری، Instagram، درآمد یا فضای کار هیچ clinical state را تغییر نمی‌دهد.
- pendingها با owner/due و transfer receipt یا نتیجه نامعلوم به مرحله۱۱ می‌روند.

## وضعیت بسته‌ها

| بسته | وضعیت |
|---|---|
| Case Bible پویان و امیررضا | authored |
| 24 تماس اصلی | authored |
| 14 carryover و رجیستری | authored conditional |
| تقویم/ظرفیت fixture | authored، playtest pending |
| روش/دوز/ابزار | authored plan؛ specialist/manual/exact-version review pending |
| 6 درس/سنجش/12 سوپرویژن/شغل/کارگاه | authored |
| entry/exit/reward/handoff | authored logical contract |
| runtime/save/network/UI | not implemented |

## بدهی انتشار

1. انتخاب/مرور مستقل روش تخصصی، تیم، اجزا، manual و دوز طولی پویان؛
2. مرور مستقل روش/دوز و outcome امیررضا و پرونده‌های قدیمی؛
3. exact-version هر ابزار واقعاً مصرف‌شده و اتصال مدرک مجوز به همان ردیف؛
4. clinical/safety/medical/privacy review مستقل؛
5. playtest زمان فعال، بار خواندن، ظرفیت، RTL، repair و خستگی؛
6. پارامتر مالی/قرارداد و persistence فنی نزد مهدیار/حقوق؛
7. asset/scene manifest تولیدی.

## نتیجه

مرحله۱۰ از `PARTIAL_CHAPTER` به `AUTHORED_WITH_DEBT` ارتقا می‌یابد. این یعنی فصل از نظر اسناد اصلی، تداوم و handoff به هم متصل و قابل تحویل برای review است؛ نه اینکه درمان‌ها تأیید، بازی ساخته یا فصل قابل انتشار شده باشد. گام محتوایی بعدی، ساخت قرارداد ورود مرحله۱۱ از snapshot واقعی مرحله۱۰ و سپس تألیف کامل دو فصل پایانی است.
