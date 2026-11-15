# نمونه بازبینی مرحله اول روان پلاس

این پوشه یک نمونه محلی سبک برای بازبینی محسن است، نه کد تولید بازی نهایی.

## اجرا

```text
npm install
npm run dev
```

نشانی پیش‌فرض: `http://127.0.0.1:5173/`

برای پاک‌کردن فقط ذخیره محلی همین نمونه و شروع مسیر از ابتدا:

```text
http://127.0.0.1:5173/?restart=1
```

برای دیدن مستقیم هر نما در حالت توسعه از پارامتر `review` استفاده می‌شود؛ برای نمونه:

```text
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
```

## کنترل ساخت

```text
npm run build
```

## مرز نمونه

- تصویر ثابت + متن + انتخاب؛ بدون صدا و حرکت آزاد سه‌بعدی.
- همه تعامل‌ها authored هستند؛ AI زمان اجرا وجود ندارد.
- داده‌ها فقط در localStorage مرورگر نمونه ذخیره می‌شوند.
- معماری، ذخیره نهایی، سرویس آنلاین و فناوری production باید با مهدیار تعیین شوند.

گزارش‌ها:

- `docs/implementation/prototypes/ROUND-195-IMAGE-BASED-PHASE-01-REVIEW-PROTOTYPE.md`
- `docs/implementation/prototypes/ROUND-196-FIRST-CLINICAL-LOOP-REVIEW-PROTOTYPE.md`
- `docs/implementation/prototypes/ROUND-197-ONBOARDING-JOB-SEARCH-AND-SESSION-EXPANSION.md`
- `docs/implementation/prototypes/ROUND-198-TOUR-ASSETS-AND-AVATAR-SIMPLIFICATION.md`
- `docs/implementation/prototypes/ROUND-199-CHARACTER-TO-RESUME-FLOW-FIX.md`
