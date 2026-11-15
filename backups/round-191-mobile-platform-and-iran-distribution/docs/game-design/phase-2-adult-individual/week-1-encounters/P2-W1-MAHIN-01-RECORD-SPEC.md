# مشخصات پرونده جلسه اول مهین — P2-W1-MAH-01

وضعیت: `database_ready_content_draft_round_087`؛ schema فیزیکی نزد مهدیار و حقیقت/متن بالینی `clinical_review_pending` است.

این سند [schema محتوایی مرجع](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را به ارث می‌برد. referral intake محدود، پرونده بالینی، سوپرویژن بازیکن و evidence چهار بخش جدا هستند.

## هویت و منشأ

- `case_id = CASE-P2-05-MAHIN`
- `encounter_id = P2-W1-MAH-01`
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
- `bias_risk_reminder_selected`
- `selected_required_domains[]`
- `questions_for_supervisor[]`
- `session_plan_note`

## چارچوب، شکایت و کارکرد

- `role_supervision_explained`
- `confidentiality_limits_version`
- `client_questions_and_preferences`
- `presenting_problem_in_client_words`
- `duration_frequency_course`
- `mood_interest_energy_cognition_reported`
- `daily_function_and_self_care`
- `sleep_and_activity_pattern`
- `meaningful_activity_and_mastery`
- `strengths_and_support`

## خانواده و محیط

- `family_context_client_report`
- `family_roles_and_stressors`
- `support_and_conflict_pattern`
- `coercion_control_violence_screen_status`
- `current_home_safety_data`
- `family_contact_preference`
- `family_contact_consent_status = not_requested | discussed_no_consent | consent_pending | consent_documented`

گفته مهین از inference درمانگر و اطلاعات تأییدنشده درباره دیگران جدا ثبت می‌شود.

## جسم، افتراق و ایمنی

- `pain_sleep_menopause_relevant_history`
- `thyroid_anemia_other_medical_followup_status`
- `medication_substance_change`
- `past_elevated_mood_psychosis_anxiety_trauma_relevance`
- `working_hypotheses[]` با داده موافق/مخالف/مجهول؛
- `diagnosis_status = not_established`
- `current_safety_assessment_time_scope`
- `reported_death_self_harm_intent_plan_access`
- `protective_support_and_barriers_current`
- `action_consult_owner_due`
- `local_protocol_adapter_version`

بازی تشخیص پزشکی ثبت نمی‌کند؛ فقط نیاز به بررسی/هماهنگی و مسئول/موعد را نگه می‌دارد.

## baseline، ابزار و برنامه

- `baseline.symptoms`
- `baseline.function`
- `baseline.activity_avoidance`
- `baseline.sleep`
- `baseline.support`
- `baseline.safety`
- `baseline.medical_unknowns`
- `instrument_used = false` مسیر معتبر؛
- `instrument_candidate_status = not_offered | future_consideration`
- `temporary_formulation_elements`
- `client_corrections_or_disagreement`
- `immediate_actions_if_any`
- `missing_data_list[]`
- `next_encounter_goal = assessment_feedback_and_shared_formulation`
- `continuity_status = active_assessment | coordinated_medical_review | supervisor_review | transfer_process_started`

## قواعد اعتبار

- خانه‌داربودن/سن/تعارض خانواده diagnosis field را پر نکنند.
- PHQ-9 بدون نسخه/زبان/حق/scoring/رضایت/sign-off استفاده نشود.
- خانواده بدون رضایت وارد تماس یا اطلاعات مشترک نشود، مگر الزام روشن adapter که هنوز placeholder است.
- `not_disclosed`، `not_asked` و پاسخ منفی جدا بمانند.
- dropout آینده یا علت آن در پرونده جلسه اول پیش‌نویسی نشود.
- قضاوت آموزشی دکتر شعبانی خارج از یادداشت بالینی بماند.

