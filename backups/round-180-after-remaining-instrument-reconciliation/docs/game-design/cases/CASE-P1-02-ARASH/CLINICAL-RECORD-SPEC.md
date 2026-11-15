# مشخصات پرونده پس از برخورد اول آرش

وضعیت: database-ready در سطح مفهومی؛ schema فیزیکی در TD-003 و متن حقوقی/بالینی در گیت تخصصی باز است.

این سند schema مشترک [پرونده/سوپرویژن/نمونه عملکرد](../../systems/CANONICAL-CLINICAL-RECORD-CONTENT-SCHEMA.md) را برای `CASE-P1-02-E01` به ارث می‌برد؛ بازخورد آموزشی در پرونده یادگیری جدا ثبت می‌شود.

## تجربه بازیکن

پس از خروج آرش، بازیکن فقط اطلاعاتی را ثبت می‌کند که واقعاً در شاخه خودش پرسیده یا مشاهده کرده است. حقیقت‌های پنهان Case Bible خودکار وارد پرونده نمی‌شوند. تکمیل هدف ۶ تا ۸ دقیقه دارد و فرم بخشی از سامانه داخل مرکز است، نه صفحه اصلی یا dashboard بازی.

## هویت و جلسه

| کلید | نوع/قاعده |
|---|---|
| `case_id` | `CASE-P1-02` |
| `encounter_id` | `CASE-P1-02-E01` |
| `session_type` | `initial_assessment` |
| `story_date_time` | از تقویم بازی |
| `scheduled_duration_minutes` | ۴۵ |
| `modality` | حضوری |
| `assessor_player_id` | شخصیت بازیکن |
| `supervisor_id` | دکتر محسن شعبانی |
| `referral_route` | پیشنهاد همسر + تصمیم شخصی؛ نه ارجاع اجباری |

## وضعیت دانسته‌شدن

تمام فیلدهای روایی یکی از این وضعیت‌ها را دارند:

- `known_client_report`
- `known_observed`
- `not_asked`
- `not_disclosed`
- `uncertain`
- `not_applicable`

پاسخ منفی، نپرسیدن و افشانشدن سه وضعیت متفاوت‌اند.

## حوزه‌های ثبت

### چارچوب و ترجیح

- `role_and_supervision_explained`
- `confidentiality_and_limits_explained`
- `consent_obtained`
- `reason_for_help_now`
- `client_goal_and_preferences`

### مسئله و سیر

- `presenting_problem.client_words`
- `bereavement_context`
- `onset_duration_course`
- `recent_change_window`
- `meaning_and_self_appraisal`
- `missing_information`

### کارکرد و حمایت

- `function.work`
- `function.home`
- `function.relationships`
- `function.meaningful_activities`
- `function.self_care`
- `supports_and_strengths`

### خلق و افتراق

- `mood_interest_energy_concentration`
- `sleep_appetite_weight`
- `past_low_mood_or_help`
- `mood_elevation_screen`
- `physical_health`
- `medications_and_changes`
- `alcohol_substances_self_medication`
- `differential_hypotheses[]`

هر فرضیه دارای شواهد موافق، شواهد مخالف، اطلاعات مفقود و وضعیت `open` است.

### مشاهده جلسه

- `observed_behavior`: فقط توصیف حالت‌های واقعاً دیده‌شده.
- `speech_and_response_pattern`: در نسخه متن‌محور، طول پاسخ و مکث‌های نمایش‌داده‌شده.
- `reported_mood` از `observed_affect` جدا باشد.
- `observation_limits = snapshot_of_this_session`.

عبارت «رسمی»، «مرتب» یا «اشک نداشت» به‌تنهایی شاهد تشخیصی نیست.

### ایمنی

- `direct_inquiry_completed`
- `statement_clarified`
- `self_harm_or_death_thoughts_reported`
- `suicidal_ideation_reported`
- `intent_plan_access` فقط در صورت پاسخ مثبت و طبق پروتکل.
- `past_behavior`
- `harm_to_others`
- `self_neglect`
- `protective_factors`
- `current_summary_with_time_scope`
- `consultation_or_action`
- `local_protocol_version`

این بخش تا پروتکل محلی معتبر قابل انتشار نیست.

## formulation و برنامه

- `working_summary_without_final_diagnosis`
- `four_p.preexisting_unknowns`
- `four_p.precipitating`
- `four_p.perpetuating`
- `four_p.protective`
- `client_correction_or_agreement`
- `supervision_questions`
- `follow_up_plan`

ابزار خلق در برخورد اول اجرا نمی‌شود. برای برخورد دوم فقط پس از تعیین نسخه معتبر در OQ-C-004 ثبت خواهد شد.

## نسخه‌گذاری و اصلاح

1. نسخه اولیه بازیکن پیش از بازخورد ذخیره می‌شود.
2. دکتر شعبانی شاهدهای جلسه و شکاف‌ها را نشان می‌دهد.
3. بازیکن فقط بخش‌های لازم را اصلاح می‌کند.
4. نسخه قبل و بعد هر دو برای کارنامه رشد باقی می‌مانند.
5. داده پرسیده‌نشده پس از بازخورد به‌عنوان «پاسخ مراجع» جعل نمی‌شود؛ فقط به فهرست پیگیری می‌رود.
