# پرونده پیگیری برخورد دوم نیلوفر

وضعیت: پیش‌نویس ساختاری؛ نگهداری و اجرای فنی باز است.

این سند schema مشترک [پرونده/سوپرویژن/نمونه عملکرد](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را به ارث می‌برد. `player_self_reflection` و `supervisor_feedback_and_corrections` پیوندهای پرونده یادگیری‌اند و در متن یادداشت بالینی نیلوفر ادغام نمی‌شوند.

## اصل delta

پرونده دوم نباید کپی پرونده اول باشد. داده پایه با ارجاع خوانده می‌شود و بازیکن فقط تغییرها، اطلاعات تازه، اصلاح‌ها و تصمیم جدید را ثبت می‌کند.

## فیلدها

- `encounter_id = CASE-P1-01-E02`
- `previous_encounter_id = CASE-P1-01-E01`
- `relationship_entry_state`
- `client_reported_changes`
- `function_changes`
- `sleep_caffeine_changes`
- `new_or_corrected_history`
- `safety_review_current_scope`
- `supports_used_or_changed`
- `measure_offered`
- `measure_purpose_and_limits_explained`
- `measure_client_choice = accepted | declined | deferred`
- `measure_instrument_id`
- `measure_version_language`
- `measure_result` فقط از بسته ابزار مصوب
- `measure_interpretation_with_limits`
- `measure_client_view_or_questions`
- `shared_formulation_summary`
- `client_corrections_to_formulation`
- `remaining_uncertainties`
- `agreed_monitoring_or_next_step`
- `medical_review_condition`
- `follow_up_or_transition_plan`
- `player_self_reflection`
- `supervisor_feedback_and_corrections`

## وضعیت داده

هر داده تازه به یکی از این وضعیت‌ها وصل می‌شود:

- `new_report`
- `unchanged`
- `improved`
- `worsened`
- `clarified`
- `not_reassessed`
- `not_disclosed`

## قواعد

- نبود اشاره مجدد مساوی «بدون تغییر» نیست؛ از `not_reassessed` استفاده شود.
- formulation موقت و قابل تصحیح ثبت شود.
- نپذیرفتن یا به‌تعویق‌انداختن ابزار به‌عنوان `declined`/`deferred` ثبت شود؛ پاسخ یا نمره ساخته نشود و مصاحبه ادامه یابد.
- نسخه، زبان، نمره و تفسیر GAD-7 تا رفع OQ-C-003 placeholder/locked بمانند و در build قابل انتشار جعل نشوند.
- نتیجه ابزار فقط کنار مصاحبه، عملکرد، مدت و اطلاعات مفقود تفسیر شود و تشخیص خودکار نسازد.
- نظر نیلوفر درباره فهم مشترک و قدم بعدی ثبت شود.
- خطر با محدوده زمانی فعلی و اقدام/مشورت لازم نوشته شود.
- نسخه پیش و پس از بازخورد سوپروایزر جدا بمانند.
