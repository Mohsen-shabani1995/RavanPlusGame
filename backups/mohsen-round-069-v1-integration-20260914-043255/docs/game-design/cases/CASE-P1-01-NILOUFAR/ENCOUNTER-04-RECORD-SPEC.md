# مشخصات پرونده برخورد چهارم نیلوفر

وضعیت: پیش‌نویس محتوایی؛ schema فنی و متن انتقال باز است.

این سند schema مشترک [پرونده/سوپرویژن/نمونه عملکرد](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را به ارث می‌برد. `supervisor_feedback_and_correction` جدا و پیوندخورده می‌ماند.

## فیلدها

- `encounter_id = CASE-P1-01-E04`
- `previous_encounter_id = CASE-P1-01-E03`
- `month_start_goal`
- `current_client_goal`
- `encounter_03_selected_path = experiment | alternative | assessment_only`
- `between_session_plan_status = completed | partial | not_completed | not_applicable`
- `outcome_source_event`
- `experiment_or_alternative_outcome`
- `client_meaning_of_outcome`
- `function_delta_over_month`
- `sleep_caffeine_delta_over_month`
- `checking_delta_over_month`
- `support_use_delta_over_month`
- `current_health_and_safety_review_time_scope`
- `final_month_formulation`
- `formulation_version = v4`
- `client_corrections`
- `remaining_needs_and_uncertainties`
- `client_continuation_preference`
- `conditional_allocation_plan`
- `consent_and_information_sharing`
- `next_contact_owner_and_due_time`
- `client_message_status = not_sent_pending_allocation | sent_after_approval`
- `supervisor_allocation_review_status`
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
- مسیر جایگزین و ادامه ارزیابی outcome مخصوص خود دارند؛ «آزمایش انجام‌نشده» جای آن‌ها نوشته نشود.
- نتیجه فقط از دیالوگ/رخداد برخورد چهارم می‌آید؛ plan برخورد سوم نتیجه تلقی نمی‌شود.
- بهبود محدود با درمان کامل یکی نشود.
- ترجیح نیلوفر و تصمیم سازمانی دو داده جدا هستند.
- انتقال فقط پس از ثبت مسئول، خلاصه، consent و تأیید دریافت کامل می‌شود.
- پیش از تصمیم پایان ماه هیچ پیام قطعی «ادامه با من» یا «انتقال انجام شد» برای نیلوفر ارسال نمی‌شود.
