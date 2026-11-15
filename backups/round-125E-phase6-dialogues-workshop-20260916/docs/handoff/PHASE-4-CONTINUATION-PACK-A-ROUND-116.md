# تحویل دور 116 — بسته A ادامه پرونده‌های مرحله چهارم

2026-09-16 / وضعیت `source_grounded_authored_independent_clinical_review_pending`.

## اقلام تحویل

- [فهرست بسته](../game-design/phase-4-adult-individual/continuations/README.md)
- [دیالوگ‌ها](../game-design/phase-4-adult-individual/continuations/P4-CONTINUATION-PACK-A-DIALOGUES-V1.md)
- [افشا، ثبت و rubric](../game-design/phase-4-adult-individual/continuations/P4-CONTINUATION-PACK-A-DISCLOSURE-RECORD-RUBRIC-V1.md)
- [رجیستری JSON](../game-design/phase-4-adult-individual/continuations/P4-CONTINUATION-PACK-A-REGISTRY.json)
- [نقشه منبع/تداوم](../game-design/phase-4-adult-individual/continuations/P4-CONTINUATION-PACK-A-SOURCE-MAP-V1.md)

## شمار قابل‌ممیزی

| مورد | مقدار |
|---|---:|
| پرونده | 3 |
| جایگاه تماس | 8 |
| گره | 24 |
| انتخاب | 72 |
| جایگاه دیالوگ‌دار کل مرحله چهارم | 16 از 45 |
| جایگاه continuation باقی | 29 |

## قواعد پیاده‌سازی آینده

- شرط state آرش و شیوا قبل از ساخت encounter بررسی شود؛ متن آماده به معنی اجرای اجباری نیست.
- `preread_receipt` و هدف کوتاه پیش از صحنه و note نسخه‌دار بعد صحنه لازم‌اند.
- SAFE/MED/ارجاع/planned end با owner، due و receipt از score مستقل‌اند.
- صحنه ثابت و متن/سه انتخاب؛ صدا و انیمیشن چهره نداریم.
- AUTHORED مسیر کامل است؛ LOCAL فقط کمک اختیاری با تأیید و fallback. CLOUD لازم نیست.

## اعتبار و نقطه ادامه

کنترل ساختاری JSON، شمارش و لینک انجام می‌شود اما جای clinical validation یا playtest نیست. بسته بعدی: 9 تماس روژان/فرهاد؛ سپس 11 تماس نیما/پریسا و 9 تماس سامان/نگار، و در پایان audit مرحله چهارم.
