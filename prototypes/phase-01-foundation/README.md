> دور۲۳۴: [فصل چهارم برای بازبینی](http://127.0.0.1:5174/?review=phase-four-opening) با سابقه فرضی سه فصل قبل آماده است. مسیر `/?chapter=4` ادامه واقعی از پایان فصل سوم است. [دامنه و آزمون‌ها](../../docs/implementation/prototypes/ROUND-234-CHAPTER4-REVIEW.md). این نمونه محلی است؛ انتشار سایت و تأیید مستقل علمی انجام نشده‌اند.

# نمونه بازبینی مرحله اول روان پلاس

این پوشه یک نمونه محلی سبک برای بازبینی محسن است، نه کد تولید بازی نهایی.

دور۲۰۲: میز کار درمانگر، پرونده مبتنی بر یادداشت واقعی، بازخورد مبتنی بر انتخاب، کارنامه پایان فصل و صفحه آغاز تصویری اضافه/اصلاح شده‌اند. [گزارش و محدودیت‌ها](../../docs/implementation/prototypes/ROUND-202-THERAPIST-DESK-AND-SESSION-EVIDENCE.md). شواهد آزمون در `qa/round-202/` است. آزمون بالینی seeded است و مرور کامل استخدام یا همه شاخه‌های علمی نیست.

## اجرا

```text
npm install
npm run dev
```

نشانی پیش‌فرض: `http://127.0.0.1:5173/` است. اگر این درگاه اشغال باشد، Vite نشانی بعدی مثل `5174` را در پنجره اجرا اعلام می‌کند.

برای پاک‌کردن فقط ذخیره محلی همین نمونه و شروع مسیر از ابتدا:

```text
http://127.0.0.1:5173/?restart=1
```

برای دیدن مستقیم هر نما در حالت توسعه از پارامتر `review` استفاده می‌شود؛ برای نمونه:

```text
http://127.0.0.1:5173/?review=story-intro
http://127.0.0.1:5173/?review=character
http://127.0.0.1:5173/?review=resume
http://127.0.0.1:5173/?review=applications
http://127.0.0.1:5173/?review=interview-prep
http://127.0.0.1:5173/?review=interview
http://127.0.0.1:5173/?review=offer
http://127.0.0.1:5173/?review=contract
http://127.0.0.1:5173/?review=orientation
http://127.0.0.1:5173/?review=orientation&tour=reception
http://127.0.0.1:5173/?review=orientation&tour=team
http://127.0.0.1:5173/?review=orientation&tour=rooms
http://127.0.0.1:5173/?review=orientation&tour=record
http://127.0.0.1:5173/?review=readiness
http://127.0.0.1:5173/?review=first-case
http://127.0.0.1:5173/?review=case-review
http://127.0.0.1:5173/?review=clinical-session
http://127.0.0.1:5173/?review=case-note
http://127.0.0.1:5173/?review=supervision
http://127.0.0.1:5173/?review=probation-month
http://127.0.0.1:5173/?review=probation-month&encounter=2&screen=chart
http://127.0.0.1:5173/?review=probation-month&encounter=2&screen=session
http://127.0.0.1:5173/?review=probation-month&encounter=3&screen=session
http://127.0.0.1:5173/?review=probation-month&encounter=12&screen=session
http://127.0.0.1:5173/?review=month-review
http://127.0.0.1:5173/?review=phase-one-complete
```

## کنترل ساخت

```text
npm run build
```

## مرز نمونه

- تصویر ثابت + متن + انتخاب؛ بدون صدا و حرکت آزاد سه‌بعدی.
- همه تعامل‌ها authored هستند؛ AI زمان اجرا وجود ندارد.
- در لینک‌های مستقیم ماه آزمایشی، `encounter` شماره برخورد ۲ تا ۱۲ و `screen` یکی از `chart` یا `session` است. حالت مستقیم جلسه فقط برای بازبینی، برنامه پیش‌جلسه نمونه را پر می‌کند؛ مسیر عادی همچنان پرونده‌خوانی را اجباری نگه می‌دارد.
- برای بازبینی فعلی، پیشرفت فقط تا وقتی همان صفحه باز است نگه داشته می‌شود؛ با بارگذاری دوباره، بازی از آغاز شروع می‌شود.
- پوشه `dist` خروجی وب ایستا برای بررسی و اتصال فنی بعدی به سایت روان‌پلاس است؛ هنوز روی سایت واقعی منتشر نشده است.
- معماری ذخیره نهایی، سرویس آنلاین، حقوق داده واقعی و پرداخت جزو این نمونه نیستند.

گزارش‌ها:

- `docs/implementation/prototypes/ROUND-195-IMAGE-BASED-PHASE-01-REVIEW-PROTOTYPE.md`
- `docs/implementation/prototypes/ROUND-196-FIRST-CLINICAL-LOOP-REVIEW-PROTOTYPE.md`
- `docs/implementation/prototypes/ROUND-197-ONBOARDING-JOB-SEARCH-AND-SESSION-EXPANSION.md`
- `docs/implementation/prototypes/ROUND-198-TOUR-ASSETS-AND-AVATAR-SIMPLIFICATION.md`
- `docs/implementation/prototypes/ROUND-199-CHARACTER-TO-RESUME-FLOW-FIX.md`
- `docs/implementation/prototypes/ROUND-200-WEB-CHAPTER-ONE-COMPLETE-PROTOTYPE.md`
- `docs/implementation/prototypes/ROUND-201-FULL-CLINICAL-LOOP-REBUILD.md`
> **بازکردن بازبینی فصل چهارم:** در ریشه پروژه روی `OPEN-CHAPTER-4.cmd` دوبار کلیک کنید. اجرای محلی را روشن می‌کند و فصل چهارم را با سابقه فرضی سه فصل قبل باز می‌کند. این مسیر از خروجی ساخته‌شده استفاده می‌کند؛ پس از تغییر کد، فرمان ساخت فعلی باید اجرا شود. [رفع مشکل راه‌اندازی ۲۳۵](qa/round-235/README.md).
