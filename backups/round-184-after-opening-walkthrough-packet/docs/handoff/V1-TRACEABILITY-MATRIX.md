# ماتریس ردیابی اجرایی نسخه اول

اصلاح دور 076: STG-11/12 فعلاً فقط به فردی بزرگسال وصل‌اند. پوشش ردیف‌ها به معنی بسته‌بودن همه متن/شرط/پاسخ نیست. وضعیت جاری در [فهرست نقص‌ها](PHASE-1-REMAINING-CONTENT-076.md) ثبت شده است.

وضعیت: ممیزی‌شده در دور 075؛ ردیابی محصول بسته است، اما sign-off و تصمیم فنی همچنان مستقل‌اند.

## پوشش کلان

| مرحله | نیازهای محوری | صحنه | رابط | موجودیت‌های اصلی | پذیرش/مرجع | مانع باقی‌مانده |
|---|---|---|---|---|---|---|
| STG-00 | REQ-NET-001، REQ-OPS-001/002، REQ-PLT-001 | SCN-000 | UI-SHELL-02/03 | PlayerAccountRef، LicenseEntitlement، CheckpointRef | stage overview/acceptance و E2E-V1-05 | TD-002/003/004/006 |
| STG-01 | REQ-CHR-001/002، REQ-IDENT-001/002، REQ-CAM-001، REQ-WORLD-001 | SCN-010 | UI-CHAR-01/UI-WARD-01 | CharacterProfile، OutfitDefinition | stage overview/acceptance | کاتالوگ دارایی و TD-001/011 |
| STG-02 | REQ-HOME-001، REQ-CV-001..008، REQ-ID-001 | SCN-020/021 | UI-RES-01 | Resume، ResumeVersion، BackgroundCredential | stage overview/acceptance | state/error و TD-003 |
| STG-03 | REQ-APP-001..006 | SCN-030/031 | UI-MAP-01/UI-SHELL-04 | ClinicPosting، ClinicApplication | stage overview/acceptance | زمان پیام و retry فنی |
| STG-04 | REQ-INT-001..009، REQ-DRESS-001..003 | SCN-040 | UI-INT-01/UI-WARD-01 | InterviewAttempt، ResumeVersion | stage acceptance | TD-005، متن حساس و playtest |
| STG-05 | REQ-OFR-001..009، REQ-ID-001 | SCN-050 | UI-OFF-01 | EmploymentOffer، OfferDecision، AgreementSnapshot | stage acceptance | sign-off حقوقی و TD-003 |
| STG-06 | REQ-ORI-001..004، REQ-NPC-001..006، REQ-ART-001 | SCN-060/061 | UI-SHELL-01/02 | CareerProgress، CalendarEvent | stage acceptance | layout/asset و playtest |
| STG-07 | REQ-RDY-001..005، REQ-ASM-001..004 | SCN-070 | UI-SUP-01/UI-SES-01 | SupervisorReview، LearningEvidence | stage acceptance/scientific review | sign-off حساس و TD-005/010 |
| STG-08 | REQ-FCA-001..003 | SCN-080 | UI-BRF-01/UI-SES-04 | CaseAssignment، PreparationSnapshot | stage acceptance | TD-003 و playtest |
| STG-09 | REQ-PH1-001..003، REQ-CAL-001..004، REQ-REC-001..008، REQ-TIME-001..003، REQ-SUP-001..004 | SCN-090..094 | UI-CAL/BRF/SES/REC/LRN/SUP | CalendarEvent، CaseSession، RecordVersion، AssessmentAdministration، LearningEvidence | STG-09 acceptance و E2E-V1-01..06 | sign-off کیس‌ها و TD-003/005/007/010/011 |
| STG-10 | REQ-PH1-002، REQ-GROW-001..009، REQ-CAL-004 | SCN-093 | UI-MON-01/UI-SUP-01 | MonthReviewSnapshot، GrowthPlan | STG-10 acceptance و E2E-V1-01..04 | وزن‌دهی فنی و sign-off شاخه ایمنی؛ متن محصول چهار نتیجه مصوب است |
| STG-11 | REQ-PH2-001، REQ-SPC-001..003، REQ-CONT-001/002/006/007 | SCN-110 | UI-RES-02/UI-FOC-01 | ProfessionalSkillClaim، ResumeVersion، FocusSelection | STG-11 acceptance | TD-003/009 و مرور متخصص؛ متن محصول سه مسیر مصوب است |
| STG-12 | REQ-SCOPE-001/002، REQ-PH2-002، REQ-CONT-001..007 | SCN-120 | UI-ALC-01/UI-CAL-01 | CaseAllocationPlan، CalendarEvent، GrowthPlan | STG-12 acceptance | TD-009/010 و sign-off انتقال؛ متن محصول پل مصوب است |

شناسه‌های صحنه در [فهرست صحنه‌ها](../game-design/production-inventory/SCENE-INVENTORY-V1.md)، شناسه‌های رابط در [فهرست UI](../game-design/production-inventory/UI-STATE-INVENTORY-V1.md) و موجودیت‌ها در [فرهنگ داده](../software-architecture/data/domain/DATA-DICTIONARY-V1.md) تعریف شده‌اند.

## وضعیت پوشش قابل شمارش

- ۱۳ مرحله مفهومی `STG-00..12` در ماتریس حضور دارند.
- ۱۹ شناسه صحنه و ۲۴ شناسه رابط ثبت شده‌اند.
- ۲۴ گروه موجودیت/مدل منطقی در Data Dictionary شرح دارند.
- STG-00 تا STG-12 همگی overview و acceptance مستقل دارند؛ عمق آن‌ها یکسان نیست و جزئیات runtime پس از تصمیم‌های مهدیار تکمیل می‌شوند.
- ۱۲ برخورد بالینی فایل دیالوگ دارند، اما هیچ بسته حساس فقط با وجود فایل release-ready نیست.

## شکاف‌های مستنداتی قابل انجام بدون مهدیار

1. استخراج همه choice/responseها و رشته‌های رابط به رجیستری نهایی؛
2. تکمیل registry دارایی با مالک، منبع، مجوز و وضعیت پس از انتخاب/تولید دارایی؛
3. نگاشت دقیق گیت‌های متخصص به content version و `release_allowed`؛
4. هم‌سطح‌کردن state/data/failure پس از بسته‌شدن قراردادهای runtime.

## شکاف‌های تصمیمی

- مهدیار: شش P0 و قراردادهای runtime/data.
- متخصصان: روان‌سنجی، بالینی، پزشکی، ایمنی و حقوق/انطباق.
- محسن: سؤال کلان باز فعلی ندارد؛ OQ-M-115 در دور 073 بسته و متن پایان ماه/تمرکز در دور 074 تأیید شد.

جمع‌بندی بسته‌شدن کشف محصول در [V1-DISCOVERY-CLOSEOUT-ROUND-075](V1-DISCOVERY-CLOSEOUT-ROUND-075.md) ثبت شده است.
