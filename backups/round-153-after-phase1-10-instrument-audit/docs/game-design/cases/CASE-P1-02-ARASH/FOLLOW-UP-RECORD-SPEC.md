# مشخصات پرونده پیگیری آرش — برخورد دوم

وضعیت: database-ready مفهومی؛ schema فیزیکی و متن تخصصی باز هستند.

این سند schema مشترک [پرونده/سوپرویژن/نمونه عملکرد](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را برای `CASE-P1-02-E02` به ارث می‌برد؛ action log و بازخورد دکتر شعبانی جای متن بالینی آرش را نمی‌گیرند.

## اصل نسخه‌گذاری

برخورد دوم رکورد تازه‌ای با `encounter_id = CASE-P1-02-E02` می‌سازد و برخورد اول را overwrite نمی‌کند. تغییر، ثبات و اطلاعات تازه جدا ثبت می‌شوند.

## ورودی مرور پیش از جلسه

- `previous_encounter_summary`
- `previous_safety_summary_and_date`
- `open_questions_selected[]` حداکثر دو اولویت.
- `session_plan_note`
- `tracker_expected = optional`

## تغییرات هفته

- `client_reported_change`
- `function_change.work`
- `function_change.relationships`
- `function_change.meaningful_activity`
- `sleep_energy_appetite_change`
- `new_stressors_or_supports`

هر مقدار دارای جهت `better`، `same`، `worse`، `mixed` یا `unknown` و یک شاهد روایی است.

## tracker اختیاری

- `tracker_status`: `not_used`، `partial` یا `used`.
- `entries_reviewed_count`
- `pattern_hypothesis`
- `client_interpretation`
- `limits_noted`

`not_used` خطا یا عدم همکاری نیست.

## ابزار خلق

- `instrument_used`
- `instrument_id_and_version`
- `language_and_validation_reference`
- `completion_context`
- `result_raw_or_structured`
- `interpretation_with_limits`
- `client_response`

تا OQ-C-004 بسته نشود، `instrument_used = false` مسیر کامل و معتبر بازی است. نتیجه ابزار هیچ فیلد تشخیص قطعی یا تصمیم خودکار ایمنی را پر نمی‌کند.

## ایمنی

- `direct_inquiry_repeated`
- `change_since_last_contact`
- `thoughts_intent_plan_access`
- `protective_factors_current`
- `action_or_consultation`
- `local_protocol_version`

## formulation و برنامه

- `four_p_revision`
- `client_corrections`
- `working_hypotheses_with_evidence`
- `physical_or_specialist_coordination`
- `agreed_next_step`
- `spouse_contact_status`: پیش‌فرض `not_requested`؛ هر تغییر نیازمند رضایت ثبت‌شده و متن مصوب است.
- `continuity_status`
- `eligibility_reason`

## وضعیت‌های continuity

- `eligible_for_adult_continuation_pool`
- `continue_with_other_clinician`
- `medical_coordination_needed`
- `specialist_referral_needed`
- `planned_end_with_follow_up`

وضعیت باید از نیاز و مسیر پرونده بیاید، نه برای رسیدن به تعداد ازپیش‌تعیین‌شده مراجعان بازگشتی.
