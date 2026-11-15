# مشخصات پرونده برخورد سوم نیلوفر

وضعیت: پیش‌نویس محتوایی؛ مدل داده نهایی منتظر TD-003 است.

این سند schema مشترک [پرونده/سوپرویژن/نمونه عملکرد](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را به ارث می‌برد. `supervisor_feedback_and_correction` رکورد یادگیری پیوندخورده است، نه بخشی از متن بالینی نیلوفر.

## فیلدهای delta

- `encounter_id = CASE-P1-01-E03`
- `previous_encounter_id = CASE-P1-01-E02`
- `monitoring_reviewed`
- `sleep_caffeine_delta`
- `checking_function_delta`
- `support_use_delta`
- `formulation_revision`
- `client_correction`
- `option_selected = experiment | alternative | assessment_only`
- `consent_and_readiness`
- `experiment_scope_and_prediction`
- `alternative_plan`
- `current_safety_review`
- `encounter_04_review_target`
- `supervisor_feedback_and_correction`

## قواعد

- نپذیرفتن آزمایش `noncompliant` یا شکست نیست.
- نتیجه آزمایش پیش از برخورد چهارم ساخته نمی‌شود.
- داده پایش ناقص، داده واقعی است و جریمه ندارد.
- formulation جدید نسخه قبلی را پاک نمی‌کند.
- هر فرض از گزارش/مشاهده جدا می‌ماند.
