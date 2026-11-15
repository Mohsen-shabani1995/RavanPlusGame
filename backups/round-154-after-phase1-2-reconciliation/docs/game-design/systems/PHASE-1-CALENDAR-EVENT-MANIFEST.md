# manifest محتوایی رویدادهای تقویم فاز اول

وضعیت: ترتیب محتوایی و قواعد بار روزانه در دور 045 `product_approved` شدند. این فایل ورودی آینده برای مدل فنی است؛ schema ذخیره‌سازی، timezone، قفل واقعی و recovery در TD-003/TD-007/TD-010 منتظر مهدیارند.

مرجع زمان‌بندی: [تقویم دقیق ماه آزمایشی](../progression/PROBATION-MONTH-CALENDAR-V1.md)

## رویدادهای لنگر

| شناسه محتوایی | روز/ساعت داستانی | نوع | وابستگی | خروجی اجباری |
|---|---|---|---|---|
| CAL-P1-001 | ۱ / ۰۹:۰۰ | orientation | پذیرش پیشنهاد | تور و شناخت مرکز |
| CAL-P1-002 | ۱ / ۱۰:۱۵ | readiness_review | CAL-P1-001 | سطح حمایت و هدف رشد |
| CAL-P1-003 | ۲ / ۰۹:۱۵ | case_assignment | CAL-P1-002 | خلاصه نیلوفر و اولویت‌ها |
| CAL-P1-004 | ۲ / ۱۰:۰۰ | clinical_encounter | CAL-P1-003 | `P1-NIL-01` و یادداشت |
| CAL-P1-005 | ۶ / ۱۰:۰۰ | weekly_supervision | CAL-P1-004 | هدف هفته دوم |
| CAL-P1-006 | ۸ / ۰۹:۳۰ | week_briefing | CAL-P1-005 | برنامه هفته دوم |
| CAL-P1-007 | ۹ / ۱۰:۰۰ | clinical_encounter | chart review | `P1-NIL-02` و delta پرونده |
| CAL-P1-008 | ۹ / ۱۴:۰۰ | clinical_encounter | ثبت نیلوفر + referral brief | `P1-RAH-01` و برنامه ادامه |
| CAL-P1-009 | ۱۲ / ۱۴:۰۰ | clinical_encounter | referral brief | `P1-MAH-01` و خط پایه |
| CAL-P1-010 | ۱۳ / ۱۰:۰۰ | weekly_supervision | notes week 2 | هدف هفته سوم |
| CAL-P1-011 | ۱۵ / ۰۹:۳۰ | week_briefing | CAL-P1-010 | برنامه هفته سوم |
| CAL-P1-012 | ۱۶ / ۱۰:۰۰ | clinical_encounter | chart review | `P1-NIL-03` و شاخه آزمایش/جایگزین |
| CAL-P1-013 | ۱۶ / ۱۴:۰۰ | clinical_encounter | ثبت نیلوفر + referral brief | `P1-ARA-01` و baseline |
| CAL-P1-014 | ۱۸ / ۱۴:۰۰ | clinical_encounter | referral brief | `P1-KIA-01` و برنامه پزشکی/روانی |
| CAL-P1-015 | ۱۹ / ۱۴:۰۰ | clinical_encounter | chart review | `P1-MAH-02` و مرور همان‌روز |
| CAL-P1-016 | ۲۰ / ۱۰:۰۰ | weekly_supervision | notes week 3 | هدف هفته چهارم |
| CAL-P1-017 | ۲۲ / ۰۹:۳۰ | week_briefing | CAL-P1-016 | برنامه و بار کاری هفته چهارم |
| CAL-P1-018 | ۲۳ / ۱۰:۰۰ | clinical_encounter | chart review | `P1-NIL-04` و allocation plan مشروط |
| CAL-P1-019 | ۲۳ / ۱۴:۰۰ | clinical_encounter | ثبت نیلوفر + chart review | `P1-ARA-02` و continuity |
| CAL-P1-020 | ۲۴ / ۱۶:۰۰ | safety_message | CASE-P1-05 state | ثبت پیام، flag و اطلاع سوپروایزر |
| CAL-P1-021 | ۲۵ / ۱۴:۰۰ | clinical_encounter | chart review | `P1-KIA-02` و continuity |
| CAL-P1-022 | ۲۵ / ۱۶:۰۰ | safety_supervision | CAL-P1-020 | readiness برای پاسخ مهتاب |
| CAL-P1-023 | ۲۶ / ۱۴:۰۰ | safety_encounter | chart review + supervisor | `P1-MAH-03` و handoff |
| CAL-P1-024 | ۲۶ / پس از جلسه | safety_continuity_gate | CAL-P1-023 | مسئول، مقصد و زمان پیگیری تأییدشده |
| CAL-P1-025 | ۲۷ / ۰۹:۳۰ | evidence_freeze | تمام یادداشت‌های لازم | snapshot شواهد ماه |
| CAL-P1-026 | ۲۷ / ۱۴:۰۰ | month_review | CAL-P1-024 + CAL-P1-025 | کارنامه و نتیجه استخدام |
| CAL-P1-027 | ۲۷ / ۱۵:۰۰ | resume_and_path_transition | CAL-P1-026 | نسخه رزومه و انتخاب مسیر |

## قواعد یکپارچگی

- شناسه برخورد باید دقیقاً با [رجیستری ۱۲ برخورد](../cases/PHASE-1-ENCOUNTER-REGISTRY.md) برابر باشد.
- `clinical_encounter` بدون رویداد ثبت پرونده کامل تلقی نمی‌شود.
- برخورد پیگیری بدون snapshot مرور پرونده به وضعیت `ready_to_start` نمی‌رسد.
- `CAL-P1-024` گیت ایمنی است؛ شکست رابط یا انتخاب بازیکن نمی‌تواند آن را silently complete کند.
- `evidence_freeze` تاریخچه را بازنویسی نمی‌کند؛ فقط نسخه‌های موجود و اصلاح‌های ثبت‌شده را مرجع گزارش می‌کند.
- نام مراجع در نمای عمومی/قفل‌شده تقویم حداقلی یا پوشانده می‌شود.
- زمان‌های این manifest هدف طراحی‌اند و هنوز قرارداد runtime نیستند.
- روز دو‌جلسه‌ای فقط وقتی مجاز است که جلسه اول، ثبت آن و زمان بازیابی پیش از آماده‌سازی جلسه دوم کامل شوند؛ شروع دو جلسه پشت‌سرهم مجاز نیست.

## حالت‌های محتوایی پیشنهادی

- `scheduled`
- `preparation_required`
- `ready_to_start`
- `in_progress`
- `documentation_required`
- `supervision_required`
- `completed`
- `safety_hold`
- `rescheduled_without_penalty`

معنای فنی، persistence و recovery این حالت‌ها نباید بدون تصمیم مهدیار استنباط شوند.
