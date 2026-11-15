# مشخصات پرونده ادامه نیلوفر — P2-W1-NIL-01

وضعیت: `database_ready_content_draft_round_087`؛ schema فیزیکی نزد مهدیار و متن بالینی `clinical_review_pending` است.

این سند [schema محتوایی مرجع](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را به ارث می‌برد. پرونده بالینی، سوپرویژن بازیکن و دفتر نمونه عملکرد سه رکورد جدا و فقط با شناسه نسخه‌دار پیوند می‌خورند.

## هویت و پیوند

- `case_id = CASE-P1-01-NILOUFAR`
- `encounter_id = P2-W1-NIL-01`
- `previous_encounter_id = CASE-P1-01-E04`
- `treatment_episode_id` بدون ایجاد episode تازه
- `calendar_event_id`
- `branch_snapshot_id`
- `previous_clinical_note_version_id`
- `phase_transition_allocation_id`

## snapshot پیش‌جلسه

- `known_state_summary`
- `relationship_state_at_return`
- `encounter_03_selected_path`
- `previous_outcome_status`
- `previous_outcome_evidence`
- `previous_formulation_version = v4`
- `previous_client_preference`
- `selected_delta_priority`
- `selected_remaining_need`
- `session_plan_note`

فیلدهای مرور فقط به داده افشاشده و ثبت‌شده اشاره می‌کنند؛ Case Bible منبع مستقیم پرونده نیست.

## delta تماس جاری

- `change_since_last_contact.overall = better | same | worse | mixed | unknown`
- `change_since_last_contact.worry`
- `change_since_last_contact.checking`
- `change_since_last_contact.sleep_caffeine`
- `change_since_last_contact.work_home_function`
- `change_since_last_contact.support_or_restorative_activity`
- `new_context_or_stressor`

هر مورد دارای `knowledge_status`، `source`, `client_words_or_evidence` و `time_scope` است.

## مرور outcome قبلی

- `prior_path = experiment | alternative | assessment_only`
- `prior_plan_status = completed | partial | not_completed | not_applicable`
- `outcome_recalled_from_record`
- `client_current_meaning_of_outcome`
- `barrier_or_learning`
- `overgeneralization_avoided`

## formulation و برنامه

- `formulation_previous_version`
- `formulation_delta`
- `formulation_current_version`
- `client_corrections_or_disagreement`
- `agreed_short_term_focus`
- `focus_rationale_shared`
- `agreed_action_type = low_risk_action | monitoring_alternative | further_assessment`
- `agreed_action_detail`
- `consent_status`
- `review_measure_and_time`
- `next_encounter_goal`

متن دقیق فن تا sign-off متخصص `content_placeholder` می‌ماند؛ فیلد خالی با پیشنهاد ساختگی پر نمی‌شود.

## سلامت، ایمنی و تداوم

- `current_health_change`
- `current_safety_assessment_time_scope`
- `current_safety_reported_data`
- `protective_support_current`
- `action_consult_owner_due`
- `local_protocol_adapter_version`
- `continuity_status = active_with_player | review_with_supervisor | transfer_process_started`
- `next_appointment_status`

## نسخه و جداسازی

- `clinical_note_version_id`
- `author_and_timestamp`
- `addendum_reason` در صورت اصلاح
- `supervisor_review_id` فقط پیوند؛ قضاوت آموزشی داخل یادداشت بالینی نوشته نمی‌شود.
- `performance_example_ids[]` فقط پیوند داخلی؛ outcome نیلوفر امتیاز بازیکن نیست.

## قواعد اعتبار

- previous encounter overwrite نشود.
- `not_asked`، `not_disclosed`، `unknown` و پاسخ منفی یکسان نباشند.
- plan قبلی نتیجه فرض نشود و branch واقعی حفظ شود.
- تمرکز درمانی بدون رضایت/دلیل مشترک `agreed` نشود.
- وضعیت ایمنی ماه قبل به تماس جاری کپی نشود.

