# manifest پرونده و منبع نمونه عملکرد در ۱۲ برخورد

وضعیت: `content_audit_complete_product_boundary_approved`. این فایل نشان می‌دهد هر برخورد از کدام سند پرونده و کدام منابع رفتاری برای بازخورد استفاده می‌کند. جداسازی محتوایی پرونده مراجع از «یادگیری من» در دور 049 مصوب است؛ این فایل schema فیزیکی نیست.

مرجع مشترک: [schema محتوایی پرونده/سوپرویژن/نمونه عملکرد](CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md)

| برخورد | سند تخصصی پرونده | برنامه پیش‌جلسه | منبع اقدام بازیکن | نمونه‌های داخلی | وضعیت پس از ممیزی |
|---|---|---|---|---|---|
| P1-NIL-01 | `CLINICAL-RECORD-SPEC.md` | خلاصه واگذاری/سه اولویت | دیالوگ + نسخه یادداشت + بازخورد | EVI-NIL01-01..04 | پوشش دارد؛ encounter ID صریح افزوده شد |
| P1-NIL-02 | `FOLLOW-UP-RECORD-SPEC.md` | اجباری | flow + ابزار + note versions | EVI-NIL02-01..03 | پوشش دارد؛ داده آموزشی جدا علامت‌گذاری شد |
| P1-RAH-01 | `CLINICAL-RECORD-SPEC.md` | خلاصه ارجاع | دیالوگ + disclosure state + note | EVI-RAH01-01..04 | پوشش دارد؛ encounter ID صریح افزوده شد |
| P1-MAH-01 | `CLINICAL-RECORD-SPEC.md` | خلاصه ارجاع | دیالوگ + baseline note + feedback | EVI-MAH01-01..03 | پوشش دارد؛ instance برخورد ۱ صریح شد |
| P1-NIL-03 | `ENCOUNTER-03-RECORD-SPEC.md` | اجباری | دیالوگ + formulation revision + note | EVI-NIL03-01..03 | پوشش دارد؛ feedback جدا علامت‌گذاری شد |
| P1-ARA-01 | `CLINICAL-RECORD-SPEC.md` | خلاصه ارجاع | دیالوگ + note + supervisor rubric | EVI-ARA01-01..03 | پوشش کامل مفهومی |
| P1-KIA-01 | `CLINICAL-RECORD-SPEC.md` | خلاصه ارجاع | دیالوگ + provenance + plan | EVI-KIA01-01..03 | پوشش دارد؛ encounter ID صریح افزوده شد |
| P1-MAH-02 | `FOLLOW-UP-RECORD-SPEC.md` | اجباری | دیالوگ + delta + same-day review | EVI-MAH02-01..03 | پوشش دارد؛ review جدا علامت‌گذاری شد |
| P1-NIL-04 | `ENCOUNTER-04-RECORD-SPEC.md` | اجباری | دیالوگ + month summary + allocation | EVI-NIL04-01..03 | پوشش دارد؛ feedback جدا علامت‌گذاری شد |
| P1-ARA-02 | `FOLLOW-UP-RECORD-SPEC.md` | اجباری | دیالوگ + instrument/fallback + note | EVI-ARA02-01..03 | پوشش کامل مفهومی |
| P1-KIA-02 | `FOLLOW-UP-RECORD-SPEC.md` | اجباری | dialogue + medical provenance + plan | EVI-KIA02-01..03 | پوشش دارد؛ envelope مشترک افزوده شد |
| P1-MAH-03 | `ENCOUNTER-03-RECORD-SPEC.md` | اجباری + پیام | safety flow + role actions + handoff | EVI-MAH03-01..03 | پوشش دارد؛ adapter/حریم خصوصی گیت سخت |

## منابع لازم برای ساخت نمونه عملکرد

پرونده مراجع به‌تنهایی برای ارزیابی بازیکن کافی نیست. منبع هر نمونه می‌تواند ترکیبی از این موارد باشد:

- انتخاب و اقدام واقعی در دیالوگ.
- وضعیت شاخه و مقدار افشای واقعاً رخ‌داده.
- برنامه پیش‌جلسه.
- نسخه اولیه و اصلاح‌شده یادداشت.
- اقدام/زمان کمک‌خواستن.
- بازخورد و sign-off دکتر شعبانی.

نتیجه مراجع و حقیقت پنهان Case Bible منبع معتبر عملکرد بازیکن نیستند.

## اصلاحات محتوایی لازم

1. همه اسناد پرونده باید schema مشترک را به ارث ببرند.
2. شناسه برخورد برای نیلوفر ۱، رها ۱، کیان ۱ و instance اول مهتاب صریح شود.
3. `player_self_reflection` و `supervisor_feedback` از متن پرونده بالینی جدا و با پیوند نگهداری شوند.
4. کارت بازخورد و نمونه عملکرد از action/branch/note ساخته شوند، نه فقط متن نهایی یادداشت.
5. ابزارهای تأییدنشده مسیر fallback کامل داشته باشند.
6. داده حساس مهتاب در دفتر عملکرد فقط به رفتار حرفه‌ای عمومی تبدیل شود.
