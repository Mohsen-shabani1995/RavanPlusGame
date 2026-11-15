# مشخصات پرونده برخورد چهارم نیلوفر

وضعیت: پیش‌نویس محتوایی؛ schema فنی و متن انتقال باز است.

این سند schema مشترک [پرونده/سوپرویژن/نمونه عملکرد](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را به ارث می‌برد. `supervisor_feedback_and_correction` جدا و پیوندخورده می‌ماند.

## فیلدها

- `encounter_id = CASE-P1-01-E04`
- `previous_encounter_id = CASE-P1-01-E03`
- `month_start_goal`
- `current_client_goal`
- `experiment_or_alternative_outcome`
- `function_delta_over_month`
- `sleep_caffeine_delta_over_month`
- `checking_delta_over_month`
- `support_use_delta_over_month`
- `current_health_and_safety_review`
- `final_month_formulation`
- `client_corrections`
- `remaining_needs_and_uncertainties`
- `client_continuation_preference`
- `conditional_allocation_plan`
- `consent_and_information_sharing`
- `next_contact_owner_and_due_time`
- `supervisor_feedback_and_correction`

## وضعیت تخصیص

تا پیش از جلسه پایان ماه بازیکن:

- `active_pending_allocation`
- `client_prefers_continue_if_eligible`
- `client_prefers_transfer`
- `supervisor_review_required`

هیچ‌کدام به‌تنهایی ادامه قطعی یا انتقال انجام‌شده نیست.

## قواعد

- outcome شاخه سوم دقیقاً مطابق اجرا ثبت شود.
- بهبود محدود با درمان کامل یکی نشود.
- ترجیح نیلوفر و تصمیم سازمانی دو داده جدا هستند.
- انتقال فقط پس از ثبت مسئول، خلاصه، consent و تأیید دریافت کامل می‌شود.
