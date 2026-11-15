# مشخصات پرونده جلسه اول روژان — P2-W1-ROZ-01

وضعیت: `database_ready_content_draft_round_087`؛ schema فیزیکی نزد مهدیار و حقیقت/متن بالینی `clinical_review_pending` است.

این سند [schema محتوایی مرجع](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را به ارث می‌برد. پرونده بالینی فقط پس از پذیرش/تخصیص معتبر ساخته می‌شود؛ referral intake نسخه محدود و جدا می‌ماند.

## هویت و منشأ

- `case_id = CASE-P2-01-ROZHAN`
- `encounter_id = P2-W1-ROZ-01`
- `treatment_episode_id`
- `referral_intake_id`
- `referral_decision_id`
- `allocation_and_consent_id`
- `calendar_event_id`
- `branch_snapshot_id`
- `content_version`

## snapshot پیش‌جلسه

- `limited_referral_summary`
- `known_information_boundary`
- `selected_session_goal`
- `selected_required_domains[]` حداکثر دو اولویت افزون بر چارچوب/ایمنی؛
- `questions_for_supervisor[]`
- `session_plan_note`

هیچ فیلدی از Case Bible به پرونده بازیکن prefill نمی‌شود.

## چارچوب و روایت

- `role_supervision_explained`
- `confidentiality_limits_version`
- `client_questions_and_preferences`
- `presenting_problem_in_client_words`
- `index_situation_before_during_after`
- `predicted_social_threat`
- `attention_focus_reported`
- `safety_behaviors_or_avoidance_reported[]`
- `post_event_processing_reported`

هر داده `knowledge_status` و `source` دارد.

## کارکرد، دامنه و baseline

- `function.work_participation`
- `function.presentation_or_disagreement`
- `function.preparation_burden`
- `function.opportunity_impact`
- `situations_in_work[]`
- `situations_outside_work[]`
- `fear_avoidance_baseline`
- `observable_client_goal`
- `strengths_and_support`

## افتراق و سلامت

- `duration_frequency_course`
- `panic_features_in_or_out_of_situation`
- `mood_burnout_sleep`
- `caffeine_medication_substance_physical`
- `real_workplace_context_or_discrimination`
- `developmental_or_prior_treatment_relevance`
- `working_hypotheses[]` با داده موافق/مخالف/مجهول؛
- `diagnosis_status = not_established`

## ایمنی، ابزار و برنامه

- `current_safety_assessment_time_scope`
- `current_safety_reported_data`
- `action_consult_owner_due`
- `local_protocol_adapter_version`
- `instrument_used = false` مسیر معتبر جلسه اول؛
- `instrument_candidate_status = not_offered | future_consideration`
- `temporary_baseline_summary`
- `missing_data_list[]`
- `client_corrections`
- `next_encounter_goal = shared_formulation`
- `continuity_status = active_assessment | supervisor_review | transfer_process_started`

## قواعد اعتبار

- تشخیص از intake، ظاهر یا یک موقعیت ساخته نشود.
- SPIN/LSAS بدون نسخه، زبان، حق استفاده، scoring، رضایت و sign-off ثبت نشوند.
- `not_disclosed` یا `not_asked` پاسخ منفی نیست.
- سلسله‌مراتب/مواجهه جلسه سوم در جلسه اول ثبت انجام‌شده نگیرد.
- سوپرویژن و evidence عملکرد خارج از یادداشت بالینی بمانند.

