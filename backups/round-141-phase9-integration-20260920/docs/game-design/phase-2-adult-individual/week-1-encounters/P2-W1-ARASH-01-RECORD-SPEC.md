# مشخصات پرونده ادامه آرش — P2-W1-ARA-01

وضعیت: `database_ready_content_draft_round_087`؛ schema فیزیکی نزد مهدیار و متن بالینی `clinical_review_pending` است.

این سند [schema محتوایی مرجع](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را به ارث می‌برد و رکورد تازه می‌سازد؛ دو encounter قبلی overwrite نمی‌شوند.

## هویت و پیوند

- `case_id = CASE-P1-02-ARASH`
- `encounter_id = P2-W1-ARA-01`
- `previous_encounter_id = CASE-P1-02-E02`
- `treatment_episode_id` ثابت
- `calendar_event_id`
- `branch_snapshot_id`
- `previous_clinical_note_version_id`
- `phase_transition_allocation_id`

## snapshot پیش‌جلسه

- `previous_summary`
- `previous_formulation_version`
- `relationship_state_at_return`
- `previous_safety_summary_and_date`
- `tracker_status_at_entry = used | partial | not_used | contradictory`
- `instrument_history_status = valid_result | not_used | declined | deferred | unavailable`
- `selected_change_priority`
- `selected_open_question`
- `session_plan_note`

## تغییر تماس جاری

- `mood_energy_delta`
- `sleep_delta`
- `work_function_delta`
- `meaningful_activity_delta`
- `relationship_support_delta`
- `grief_context_delta`
- `new_stressors_or_supports`

هر delta جهت `better | same | worse | mixed | unknown`، محدوده زمانی و شاهد گفته مراجع دارد.

## tracker و ابزار

- `tracker_reviewed`
- `tracker_entries_used`
- `client_interpretation`
- `barrier_or_alternative_method`
- `limits_noted`
- `instrument_used_this_encounter`
- `instrument_id_version_language`
- `consent_and_context`
- `result_and_interpretation_limits`

مسیر بدون tracker و ابزار کامل است؛ نتیجه ابزار تشخیص/ایمنی خودکار نمی‌سازد.

## formulation، هدف و برنامه

- `four_p_previous_version`
- `four_p_delta`
- `four_p_current_version`
- `client_corrections_or_disagreement`
- `working_hypotheses_with_evidence_and_unknowns`
- `agreed_observable_goal`
- `agreed_next_step_type = meaningful_activity | support_use | monitoring | further_assessment`
- `agreed_next_step_detail`
- `anticipated_barrier`
- `review_time_and_method`
- `spouse_contact_status = not_requested | discussed_no_consent | consent_pending | consent_documented`

## ایمنی و تداوم

- `current_safety_assessment_time_scope`
- `reported_thoughts_intent_plan_access`
- `protective_support_and_barriers_current`
- `action_consult_owner_due`
- `local_protocol_adapter_version`
- `continuity_status = active_with_player | coordinated_care | supervisor_review | transfer_process_started`
- `next_appointment_status`

## اعتبار و جداسازی

- داده افشانشده‌نشده `not_disclosed` و داده نپرسیده `not_asked` بماند.
- سوگ/خلق در `working_hypotheses` است، نه تشخیص قطعی از فرم.
- تماس همسر بدون `consent_documented` اقدام‌پذیر نیست.
- feedback آموزشی و self-reflection در پرونده سوپرویژن جدا هستند.
- نتیجه آرش evidence مهارت بازیکن نیست؛ رفتار بازیکن evidence است.

