# دور ۱۹۲ — ممیزی آمادگی ساخت نسخه Windows

تاریخ: 2026-10-16  
وضعیت: `BLOCKED_ON_DEVELOPMENT_HARDWARE__PREPARATION_CAN_CONTINUE`  
دامنه: بررسی فقط‌خواندنی سیستم فعلی و ابزارهای محلی؛ هیچ موتور یا افزونه‌ای نصب نشد

## نتیجه اجرایی

سیستم فعلی برای ایجاد، کامپایل و اجرای مطمئن پروژه Unreal Engine 5.8 مناسب نیست. نصب Unreal روی این دستگاه توصیه نمی‌شود. کارهای اسنادی، داده‌ای، بررسی محتوا، asset inventory و بسته انتقال ادامه‌پذیرند؛ تولید واقعی Unreal باید روی سیستم قوی مقصد آغاز شود.

## شواهد سیستم فعلی

- سیستم‌عامل: Windows 10 Pro 64-bit، build 19045؛
- RAM: 4 GB؛
- گرافیک مجتمع: Intel HD Graphics 4000؛
- گرافیک مجزا: NVIDIA GeForce GT 720M با حدود 2 GB حافظه اختصاصی؛
- فضای آزاد هنگام ممیزی: حدود 92.8 GB روی C و 213.3 GB روی D؛
- Git، Node.js و Python نصب‌اند؛
- Visual Studio Build Tools 2026، MSVC 14.51 و Windows SDK 10.0.26100 موجودند؛
- UnrealEditor و UnrealBuildTool نصب نیستند؛
- .NET SDK، CMake و Ninja در PATH پیدا نشدند.

## مقایسه با مرجع Epic

مستند رسمی Unreal Engine 5.8 برای توسعه، Windows 11، حداقل 32 GB RAM و GPU سازگار DirectX 12 با 8 GB یا بیشتر حافظه گرافیکی را به‌عنوان سخت‌افزار پیشنهادی ذکر می‌کند. سیستم فعلی فاصله معنادار دارد؛ حتی اگر Launcher و موتور نصب شوند، Editor، shader compilation، asset import و packaging قابل اتکا نخواهند بود.

مرجع رسمی: https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine

## سیستم پیشنهادی عملی برای روان‌پلاس

این مشخصات تصمیم خرید نهایی نیستند، اما baseline عملی پیشنهادی‌اند:

- Windows 11 x64؛
- CPU جدید با 12 تا 16 هسته واقعی/منطقی مناسب کامپایل؛
- حداقل 64 GB RAM؛
- GPU با حداقل 12 GB VRAM، ترجیحاً 16 GB برای محیط‌های سه‌بعدی و رزولوشن‌های توسعه؛
- حداقل 2 TB NVMe SSD برای موتور، پروژه، Derived Data Cache و buildها؛
- حداقل 1 TB فضای آزاد در شروع تولید؛
- یک دیسک یا مقصد پشتیبان جدا؛
- یک سیستم تست متوسط و بعداً یک سیستم نزدیک حداقل سخت‌افزار بازیکن.

## نصب‌های لازم روی سیستم مقصد

1. Epic Games Launcher؛
2. Unreal Engine 5.8.x با نسخه patch ثابت پس از نخستین build سالم؛
3. Visual Studio 2026 با workload توسعه بازی C++، MSVC و Windows SDK سازگار؛
4. Git و Git LFS یا راهکار binary version control انتخابی؛
5. Blender برای مدل/ویرایش عمومی سه‌بعدی؛
6. ابزار texture/material فقط در صورت نیاز و مجوز؛
7. فونت فارسی دارای مجوز و تست UMG/Slate/RTL؛
8. ابزار backup و فضای Derived Data Cache.

## سیاست افزونه شروع

- در Bootstrap هیچ افزونه Marketplace ناشناس نصب نشود.
- ابتدا فقط قابلیت‌های built-in موردنیاز مانند Enhanced Input، UMG/CommonUI و ابزارهای پایه Unreal استفاده شوند.
- MetaHuman، افزونه دیالوگ، lip-sync، AI، analytics و فروشگاه تا اثبات نیاز وارد نشوند.
- هر افزونه بعدی باید نسخه سازگار، مجوز تجاری، اثر packaging، اثر performance و مسیر حذف داشته باشد.

## برنامه شروع روی سیستم قوی

### Gate 0 — یک تا دو روز

ثبت مشخصات دستگاه، نصب ابزارها، تعیین محل پروژه/cache/build و تأیید فضای آزاد.

### Gate 1 — دو تا چهار روز

ایجاد پروژه C++ خالی، کامپایل Development Editor، بازشدن Editor و ساخت نخستین packaged build Windows بدون خطا.

### Gate 2 — سه تا پنج روز

راه‌اندازی version control، Git LFS/جایگزین، ignoreها، naming، پوشه ماژول‌ها، backup و رسید build.

### Gate 3 — دو تا سه هفته

نمونه فنی greybox: حرکت، دوربین، interaction، یک اتاق، متن فارسی RTL، سه انتخاب، تغییر state، save/load و خروجی نصب‌شدنی.

### Gate 4 — هشت تا دوازده هفته بعدی

Vertical Slice از ساخت شخصیت تا نخستین مراجع، ثبت پرونده و بازخورد دکتر شعبانی؛ بدون صدا، lip-sync یا AI زنده.

## تصمیم فعلی

- روی لپ‌تاپ فعلی Unreal نصب نمی‌شود.
- هیچ plugin پولی یا third-party اکنون لازم نیست.
- نصب و ایجاد پروژه به محض اتصال workspace به سیستم قوی انجام می‌شود.
- تمام انتخاب‌ها تا بازگشت مهدیار `provisional_and_reversible` هستند؛ قرارداد سرویس یا خرید دائمی انجام نمی‌شود.
