# فرهنگ داده منطقی نسخه اول

وضعیت: مدل منطقی اولیه دور 071؛ schema دیتابیس یا API نهایی نیست. تکمیل 2026-09-15: server authority و جهت ذخیره در [baseline](../../system-design/ARCHITECTURE-BASELINE-2026-09-15.md) پاسخ گرفتند. receipt سیاست داده، event envelope، AI task/result و dataset manifest در [قرارداد داده](../../services/telemetry/FULL-GAMEPLAY-DATA-CONTRACT.md) و [سیاست AI](../../../content/ai/THREE-TIER-CONTENT-POLICY.md) به این مدل افزوده‌اند؛ نگاشت فیزیکی تفصیلی آن‌ها هنوز باز است.

## هدف و قواعد

این فرهنگ مشخص می‌کند بازی چه داده‌ای لازم دارد و چه ارتباطی میان داده‌ها برقرار است. نوع‌های زیر مستقل از فناوری‌اند:

- `ID`: شناسه پایدار و غیرقابل‌تفسیر؛
- `Text`: متن Unicode؛
- `Enum`: مقدار از فهرست نسخه‌دار؛
- `Bool`: درست/نادرست؛
- `Int/Decimal`: عدد با دامنه مشخص؛
- `StoryDateTime`: زمان داخل داستان؛
- `RealDateTime`: زمان واقعی با منطقه/UTC در تصمیم فنی؛
- `Version`: شماره نسخه محتوایی یا رکورد؛
- `Ref<T>`: ارجاع به موجودیت دیگر؛
- `List<T>` و `Map`: مجموعه منطقی با ساختار مشخص.

هیچ نام جدول، ORM، backend، cloud یا روش رمزنگاری در این سند تصویب نمی‌شود.

## طبقه‌بندی داده

| کلاس | معنا | نمونه | قاعده |
|---|---|---|---|
| ACC | حساب واقعی/دسترسی | account_ref، entitlement | دامنه و نگهداری منتظر TD-002/004 |
| PLAY | داده بازی بازیکن | آواتار، رزومه، پیشرفت | نام شخصیت الزاماً نام واقعی نیست |
| SIM | داده ساختگی شبیه‌سازی | پرونده نیلوفر، شاخه کیس | هرگز بیمار واقعی معرفی نشود |
| EDU | ارزیابی آموزشی | نمونه عملکرد، بازخورد | از پرونده مراجع ساختگی جدا بماند |
| CONTENT | محتوای تألیفی | Case Bible، rubric، دیالوگ | نسخه و release gate لازم دارد |
| OPS | عملیات فنی | خطا، sync، build | کمینه‌سازی log و نگهداری در TD-004 |

## ۱. حساب، شخصیت و دسترسی

### PlayerAccountRef — کلاس ACC

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| account_id | ID | اجباری | شناسه فنی؛ در UI به‌عنوان نام شخصیت نمایش داده نشود |
| auth_provider_ref | Text/Null | وابسته به TD-002 | اطلاعات ورود خام داخل save بازی ذخیره نشود |
| account_state | Enum | اجباری | `active/limited/suspended/deletion_pending`؛ semantics فنی باز |
| created_at | RealDateTime | اجباری | برای audit حساب، نه زمان داستانی |
| locale | Enum | اجباری | حداقل `fa-IR` در V1؛ زبان‌های دیگر دامنه بعدی |

### LicenseEntitlement — کلاس ACC

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| entitlement_id | ID | اجباری | یکتا |
| account_id | Ref<PlayerAccountRef> | اجباری | مالک حق دسترسی |
| product_id | Text | اجباری | شناسه محصول/edition |
| state | Enum | اجباری | `unknown/valid/expired/revoked/grace_pending`؛ grace تصویب نشده |
| checked_at | RealDateTime | اجباری | زمان آخرین بررسی |
| valid_until | RealDateTime/Null | اختیاری | فقط اگر مدل مجوز مدت‌دار تصویب شود |

### CharacterProfile — کلاس PLAY

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| character_id | ID | اجباری | در تغییر نام ثابت می‌ماند |
| account_id | Ref<PlayerAccountRef> | اجباری | تعداد شخصیت هر حساب منتظر مهدیار |
| display_name | Text | اجباری | قابل تغییر؛ نام هویت قانونی حساب فرض نشود |
| avatar_config_ref | ID/Map | اجباری | presetها و انتخاب‌ها؛ ساختار هنری باز |
| current_outfit_id | Ref<OutfitDefinition> | اجباری | outfit جاری |
| portrait_asset_ref | ID | اجباری پس از تأیید | عکس رسمی آواتار برای رزومه |
| created_at/updated_at | RealDateTime | اجباری | audit تغییرات پروفایل |

### OutfitDefinition — کلاس CONTENT

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| outfit_id | ID | اجباری | شناسه دارایی |
| display_name | Text | اجباری | نام قابل ترجمه |
| context_tags | List<Enum> | اجباری | `home/casual/interview_professional/clinical_professional/context_unsuitable` |
| compatibility_tags | List<Text> | اجباری | جلوگیری از ترکیب ناسازگار؛ نه امتیاز هویتی |
| asset_version | Version | اجباری | اتصال به manifest دارایی |

## ۲. رزومه و درخواست کار

### Resume — کلاس PLAY

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| resume_id | ID | اجباری | مالک چرخه رزومه |
| character_id | Ref<CharacterProfile> | اجباری | یک رزومه جاری منطقی برای شخصیت |
| draft_revision | Int | اجباری | با هر ذخیره draft افزایش می‌یابد |
| current_published_version_id | Ref<ResumeVersion>/Null | اختیاری | آخرین نسخه منتشرشده |
| updated_at | RealDateTime | اجباری | زمان فنی |

### ResumeVersion — کلاس PLAY

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| resume_version_id | ID | اجباری | snapshot تغییرناپذیر |
| resume_id | Ref<Resume> | اجباری | والد |
| version_number | Int | اجباری | صعودی و یکتا برای resume |
| display_name_snapshot | Text | اجباری | نام هنگام انتشار |
| portrait_asset_ref | ID | اجباری | عکس رسمی هنگام انتشار |
| education_level | Enum | اجباری | گزینه‌های محصول مصوب؛ ادعای واقعی کاربر نیست |
| summary_text | Text | اجباری | محدودیت طول در UI تعیین می‌شود |
| credential_ids | List<Ref<BackgroundCredential>> | اجباری | snapshot یا refs نسخه‌دار؛ تصمیم فنی |
| skill_claim_ids | List<Ref<ProfessionalSkillClaim>> | اختیاری | در V1 آغاز و پایان ماه متفاوت |
| published_at | RealDateTime | اجباری | پس از انتشار ویرایش نمی‌شود |

### BackgroundCredential — کلاس PLAY

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| credential_id | ID | اجباری | یکتا |
| category | Enum | اجباری | `education/internship/workshop/research/volunteer/work` |
| title/institution | Text | اجباری | متن کنترل‌شده یا محدود |
| status | Enum | اجباری | `completed/in_progress` در دامنه مجاز |
| story_period | Text/Enum | اختیاری | تاریخ داستانی؛ نه الزاماً تاریخ واقعی کاربر |
| source | Enum | اجباری | `starting_background/earned_in_game` |

### ProfessionalSkillClaim — کلاس PLAY/EDU

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| claim_id | ID | اجباری | یکتا |
| skill_code | Enum | اجباری | یکی از حوزه‌های مصوب |
| claim_text | Text | اجباری | متن حرفه‌ای محدود، بدون ادعای تسلط |
| evidence_ids | List<Ref<LearningEvidence>> | اجباری برای earned | حداقل یک نمونه واقعی |
| supervision_qualifier | Bool | اجباری | برای سطح تازه‌کار معمولاً true |
| earned_at_story_day | Int | اختیاری | برای ادعای کسب‌شده در بازی |

### ClinicPosting / ClinicApplication — کلاس CONTENT و PLAY

| موجودیت.فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| ClinicPosting.posting_id | ID | اجباری | آگهی نسخه‌دار هر مرکز |
| ClinicPosting.clinic_id/title/criteria | Text/Map | اجباری | داده تألیفی، نه آگهی واقعی |
| ClinicApplication.application_id | ID | اجباری | یکتای idempotent در ارسال فنی |
| ClinicApplication.posting_id | Ref<ClinicPosting> | اجباری | مقصد |
| ClinicApplication.resume_version_id | Ref<ResumeVersion> | اجباری | همیشه snapshot ارسال‌شده |
| ClinicApplication.state | Enum | اجباری | `draft/sent/no_response/rejected/invited` |
| ClinicApplication.response_variant_id | ID/Null | اختیاری | بازخورد متناسب، نتیجه کلان ثابت |
| ClinicApplication.sent_at_story_time | StoryDateTime | اجباری | زمان روایت |

## ۳. مصاحبه و استخدام

### InterviewAttempt

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| interview_attempt_id | ID | اجباری | هر اجرای معتبر |
| character_id/resume_version_id | Ref | اجباری | اتصال به شخصیت و snapshot |
| content_version_id | Ref<ContentVersion> | اجباری | سؤال/rubric قابل بازسازی |
| response_event_ids | List<ID> | اجباری | choice intent؛ متن آزاد طبق TD-004/005 |
| growth_target_codes | List<Enum> | اجباری | نتیجه به آمادگی منتقل می‌شود |
| outcome | Enum | اجباری | مسیر داستانی دعوت حفظ می‌شود؛ کیفیت شخصی است |
| completed_at_story_time | StoryDateTime | اجباری | زمان روایت |

### EmploymentOffer / OfferDecision / EmploymentAgreementSnapshot

| موجودیت.فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| EmploymentOffer.offer_id | ID | اجباری | به interview و content version متصل |
| EmploymentOffer.character_name_snapshot | Text | اجباری | همان نام نامه/قرارداد |
| EmploymentOffer.role/title/terms | Text/Map | اجباری | متن درون‌بازی؛ sign-off حقوقی باز |
| OfferDecision.decision_id | ID | اجباری | مستقل از offer |
| OfferDecision.state | Enum | اجباری | `accepted/time_requested/declined_returnable` |
| OfferDecision.decided_at_story_time | StoryDateTime | اجباری | رفتار مهلت داستانی |
| AgreementSnapshot.agreement_id | ID | پس از پذیرش | snapshot تغییرناپذیر |
| AgreementSnapshot.duration_story_days | Int | اجباری | ۲۸ روز/یک ماه داستانی طبق متن مصوب |
| AgreementSnapshot.accepted_name_snapshot | Text | اجباری | تغییر نام آینده آن را بازنویسی نمی‌کند |

## ۴. تقویم، کیس و جلسه

### CalendarEvent — کلاس PLAY/CONTENT

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| event_id | ID | اجباری | مطابق manifest محتوا |
| character_id | Ref<CharacterProfile> | اجباری | تقویم مسیر همان شخصیت |
| content_event_code | Text | اجباری | مانند `CAL-P1-004` |
| story_start/story_duration | StoryDateTime/Int | اجباری | مستقل از زمان واقعی unlock |
| event_type | Enum | اجباری | orientation/session/supervision/review/... |
| state | Enum | اجباری | مطابق UI-CAL-01 |
| dependency_event_ids | List<ID> | اختیاری | گیت‌های منطقی |
| privacy_label | Enum | اجباری | نام مراجع در نمای عمومی حداقلی |

### CaseDefinition — کلاس CONTENT/SIM

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| case_id | ID | اجباری | شناسه محتوای ساختگی |
| case_version | Version | اجباری | هر تغییر حساس نسخه تازه |
| display_profile | Map | اجباری | نام/سن/شغل ساختگی و قابل‌مشاهده |
| hidden_truth | Map | اجباری | فقط runtime/authoring؛ هرگز مستقیم UI نشود |
| encounter_ids | List<ID> | اجباری | ۱ تا ۴ در فاز اول |
| source_reference_ids | List<Ref<SourceReference>> | اجباری | ردیابی ادعا، نه مجوز انتشار خودکار |
| clinical_release_state | Enum | اجباری | `draft/review_pending/approved/rejected` |

### CaseAssignment — کلاس PLAY

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| assignment_id | ID | اجباری | اتصال شخصیت به case version |
| case_id/case_version | Ref/Version | اجباری | نسخه ثابت برای ادامه معتبر |
| assigned_by_character_code | Text | اجباری | دکتر شعبانی در فاز اول |
| support_level | Enum | اجباری | از آمادگی/نتیجه ماه |
| status | Enum | اجباری | `assigned/active/pending_allocation/transferred/closed` |
| assigned_at_story_time | StoryDateTime | اجباری | زمان روایت |

### PreparationSnapshot — کلاس PLAY/EDU

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| preparation_id | ID | اجباری | برای هر برخورد |
| assignment_id/encounter_id | Ref/ID | اجباری | اتصال دقیق |
| reviewed_record_version_id | Ref<RecordVersion>/Null | اجباری برای پیگیری | نبود آن شروع پیگیری را می‌بندد |
| selected_priority_codes | List<Enum> | اجباری | سه اولویت آغازین یا برنامه کوتاه |
| player_plan_text | Text/Null | اختیاری | ۲–۳ دقیقه؛ policy متن آزاد باز |
| unknowns_acknowledged | List<Text> | اختیاری | فرق نامشخص با منتفی |
| completed_at | StoryDateTime | اجباری | گیت شروع جلسه |

### CaseSession — کلاس PLAY/SIM

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| session_id | ID | اجباری | هر برخورد تکمیل‌شده یکتا |
| assignment_id/encounter_id | Ref/ID | اجباری | همان نسخه کیس |
| preparation_id | Ref<PreparationSnapshot> | اجباری | برای اولیه brief، برای پیگیری record review |
| content_version_id | Ref<ContentVersion> | اجباری | بازسازی شاخه |
| started_at/ended_at_story | StoryDateTime | اجباری | ۴۵ دقیقه داستانی در حالت عادی |
| runtime_elapsed_seconds | Int | اجباری برای playtest | زمان واقعی؛ نگهداری telemetry باز |
| branch_fact_codes | List<Enum> | اجباری | فقط واقعیت‌های افشاشده/رخ‌داده |
| selected_choice_ids | List<ID> | اجباری | بدون پاسخ آینده یا hidden truth |
| quick_note_ref | ID/Null | اختیاری | وارد پرونده خودکار نمی‌شود |
| completion_state | Enum | اجباری | `completed/interrupted/recovery_pending/safety_hold` |

## ۵. پرونده، ابزار و بازخورد

### ClinicalRecord / RecordVersion — کلاس SIM

| موجودیت.فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| ClinicalRecord.record_id | ID | اجباری | یک پرونده طولی برای assignment |
| ClinicalRecord.assignment_id | Ref<CaseAssignment> | اجباری | مالک روایت ساختگی |
| RecordVersion.record_version_id | ID | اجباری | immutable version |
| RecordVersion.previous_version_id | Ref/Null | اختیاری | زنجیره اصلاح |
| RecordVersion.session_id | Ref<CaseSession> | اجباری | منشأ رخداد |
| RecordVersion.session_type/time | Enum/StoryDateTime | اجباری | نوع و زمان |
| RecordVersion.reported_data | Map | اجباری | گفته مراجع با منشأ روشن |
| RecordVersion.observations | Map | اختیاری | مشاهده بدون تفسیر تشخیصی |
| RecordVersion.safety_status | Enum/Map | اجباری | متن دقیق منتظر sign-off |
| RecordVersion.assessment_refs | List<ID> | اختیاری | فقط ابزار واقعاً استفاده‌شده |
| RecordVersion.formulation | Map/Null | اختیاری | موقت/مشترک و با عدم قطعیت |
| RecordVersion.plan | Map | اجباری | ادامه، پیگیری، ارجاع یا handoff |
| RecordVersion.author_state | Enum | اجباری | `draft/submitted/revised/signed` |

### AssessmentAdministration — کلاس SIM/CONTENT

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| administration_id | ID | اجباری | یک کاربرد واقعی در بازی |
| instrument_version_id | ID | اجباری | نسخه/زبان/حق استفاده روشن |
| session_id | Ref<CaseSession> | اجباری | زمان کاربرد |
| consent_state | Enum | اجباری | `accepted/declined/not_applicable`؛ decline جریمه ندارد |
| response_data | Map/Null | وابسته | فقط اگر اجرا شده |
| score/interpreted_band | Decimal/Enum/Null | وابسته | الگوریتم نسخه‌دار |
| limitation_text_id | ID | اجباری پس از نتیجه | تشخیص خودکار ممنوع |

### SupervisorReview — کلاس EDU

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| review_id | ID | اجباری | جدا از ClinicalRecord |
| subject_ref | Ref<Session/RecordVersion/Week/Month> | اجباری | موضوع روشن |
| supervisor_character_code | Text | اجباری | دکتر شعبانی در V1 |
| review_type | Enum | اجباری | `routine/correction/safety/weekly/month_end` |
| strength_codes/growth_codes | List<Enum> | اجباری | قابل توضیح |
| feedback_text_variant_id | ID | اجباری | متن داده‌محور |
| required_action | Map/Null | اختیاری | اگر گیت است، completion لازم |
| created_at_story_time | StoryDateTime | اجباری | زمان روایت |

### LearningEvidence — کلاس EDU

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| evidence_id | ID | اجباری | فقط برای عملکرد رخ‌داده |
| character_id | Ref<CharacterProfile> | اجباری | صاحب پیشرفت |
| skill_code | Enum | اجباری | یکی از هشت حوزه |
| source_type/source_id | Enum/Ref | اجباری | choice/record/help/correction/... |
| content_version_id | Ref<ContentVersion> | اجباری | rubric قابل بازسازی |
| level_descriptor | Enum | اجباری | آشنا/تمرین/با حمایت/پایدار تحت سوپرویژن |
| status | Enum | اجباری | `observed/revised/invalidated`؛ حذف بی‌صدا ممنوع |

## ۶. پایان ماه و مرحله بعد

### MonthReviewSnapshot — کلاس EDU/PLAY

| فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| month_review_id | ID | اجباری | snapshot نتیجه |
| character_id | Ref<CharacterProfile> | اجباری | مسیر همان شخصیت |
| evidence_ids | List<Ref<LearningEvidence>> | اجباری | freeze کل ماه |
| self_review | Map | اجباری | پیش از اعلام نتیجه |
| skill_summaries | Map | اجباری | هشت حوزه با نمونه قابل بازکردن |
| strengths/growth_priorities | List<Enum> | اجباری | دو قوت، ۱–۲ رشد |
| employment_outcome | Enum | اجباری | `full/conditional/extended/safety_intervention` |
| rationale_variant_ids | List<ID> | اجباری | توضیح قابل مشاهده |
| reviewed_at_story_time | StoryDateTime | اجباری | پس از گیت مهتاب |

### GrowthPlan / FocusSelection / CaseAllocationPlan

| موجودیت.فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| GrowthPlan.plan_id | ID | اجباری | به month review متصل |
| GrowthPlan.action_items | List<Map> | اجباری | تمرین/سوپرویژن/آموزش رایگان لازم |
| GrowthPlan.review_condition | Map | اجباری | برای conditional/extended/intervention روشن |
| FocusSelection.focus_id | ID | اجباری | انتخاب فعلی، نه دائمی |
| FocusSelection.focus_code | Enum | اجباری | `adult_individual/child_adolescent/couple` |
| FocusSelection.selected_at | StoryDateTime | اجباری | نسخه انتخاب |
| CaseAllocationPlan.allocation_id | ID | اجباری | تعیین تکلیف پرونده‌ها |
| CaseAllocationPlan.assignment_actions | List<Map> | اجباری | `continue/transfer/close_pending/new_referral` |
| CaseAllocationPlan.supervision_plan_ref | ID | اجباری | سطح حمایت مرحله بعد |
| CaseAllocationPlan.next_calendar_event_id | Ref<CalendarEvent> | اجباری | قلاب قابل‌مشاهده ادامه |

## ۷. محتوا، نسخه و منبع

### ContentVersion / SourceReference

| موجودیت.فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| ContentVersion.content_version_id | ID | اجباری | نسخه bundle قابل انتشار |
| ContentVersion.schema_version | Version | اجباری | سازگاری runtime |
| ContentVersion.release_state | Enum | اجباری | `draft/review/approved/published/withdrawn` |
| ContentVersion.approval_refs | List<ID> | اجباری برای published | محصول و sign-off تخصصی جدا |
| SourceReference.source_id | ID | اجباری | ردیابی اثر/ویرایش/محل |
| SourceReference.work/edition/locator | Text | اجباری | citation قابل بررسی |
| SourceReference.license_state | Enum | اجباری | `unknown/reviewed/allowed/restricted` |
| SourceReference.redistribution_note | Text | اجباری | فایل خارجی به بسته کپی نشود مگر مجاز |

## ۸. پیشرفت و بازیابی

### CareerProgress / CheckpointRef

| موجودیت.فیلد | نوع | الزام | قاعده |
|---|---|---|---|
| CareerProgress.progress_id | ID | اجباری | یک مسیر حرفه‌ای شخصیت |
| CareerProgress.current_stage | Enum | اجباری | STG-00..12؛ منوی انتخاب مرحله نیست |
| CareerProgress.completed_milestones | List<Enum> | اجباری | idempotent |
| CareerProgress.current_story_time | StoryDateTime | اجباری | مستقل از real unlock |
| CareerProgress.month_result | Enum/Null | اختیاری | بعد STG-10 |
| CheckpointRef.checkpoint_id | ID | اجباری | اشاره به snapshot سازگار |
| CheckpointRef.content_version_id | Ref<ContentVersion> | اجباری | جلوگیری از mismatch خاموش |
| CheckpointRef.state | Enum | اجباری | `pending/confirmed/conflict/recovery_required` |

## روابط و کاردینالیتی منطقی

- PlayerAccountRef `1 → N` CharacterProfile؛ مقدار N منتظر مهدیار.
- CharacterProfile `1 → 1` Resume و `1 → N` ResumeVersion.
- ResumeVersion `1 → N` ClinicApplication؛ هر application دقیقاً به یک version وصل است.
- CharacterProfile `1 → 1` CareerProgress در هر run/save slot.
- CaseDefinition `1 → N` CaseAssignment؛ assignment همیشه case version را ثابت می‌کند.
- CaseAssignment `1 → N` CaseSession و `1 → 1` ClinicalRecord.
- ClinicalRecord `1 → N` RecordVersion؛ version زنجیره بدون overwrite دارد.
- CaseSession `0 → N` AssessmentAdministration و LearningEvidence.
- MonthReviewSnapshot `N ↔ N` LearningEvidence از طریق فهرست freeze؛ روش فیزیکی باز.
- MonthReviewSnapshot `1 → 1` GrowthPlan و `1 → 1` FocusSelection پس از انتخاب.
- FocusSelection `1 → 1` CaseAllocationPlan برای پل نسخه اول.

## invariantهای غیرقابل‌شکستن

1. تغییر نام، ResumeVersion، درخواست، نامه یا قرارداد تاریخی را بازنویسی نمی‌کند.
2. جلسه پیگیری بدون PreparationSnapshot دارای reviewed_record_version معتبر آغاز نمی‌شود.
3. تکمیل جلسه بدون RecordVersion لازم، تقویم را `completed` نمی‌کند.
4. بازخورد آموزشی و self-review وارد ClinicalRecord نمی‌شوند.
5. hidden truth کیس در reminder، transcript یا داده قابل‌نمایش بازیکن نشت نمی‌کند.
6. AssessmentAdministration ردشده، score یا نتیجه جعلی تولید نمی‌کند.
7. LearningEvidence فقط از رخداد واقعی و نسخه rubric مشخص ساخته می‌شود.
8. نتیجه ماه بدون freeze و بسته‌شدن گیت تداوم مهتاب ثبت نمی‌شود.
9. هیچ employment outcome باعث حذف ResumeVersion، سابقه ماه یا save معتبر نمی‌شود.
10. CaseAllocationPlan پرونده نامتناسب/منتقل‌شده را برای پُرکردن سهمیه برنمی‌گرداند.

## داده‌هایی که عمداً در V1 تعریف نشده‌اند

تشخیص واقعی بازیکن، صدای ضبط‌شده، تصویر دوربین، داده بیمار واقعی، مخاطبان تلفن، مکان واقعی، مرورگر بیرون بازی و tracking تبلیغاتی از الزام محصول نتیجه نمی‌شوند. افزودن هرکدام تغییر دامنه و بررسی حریم خصوصی مستقل می‌خواهد.

## تصمیم‌های باقی‌مانده مهدیار

مالک حقیقت هر موجودیت، ذخیره محلی/سرور، idempotency، sync و تعارض، رمزگذاری، retention/deletion، چند save/character، schema فیزیکی، migration، API و دامنه telemetry. این موارد در TD-002/003/004/005/007/009/010 بررسی می‌شوند.
