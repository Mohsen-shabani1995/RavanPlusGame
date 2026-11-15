# قرارداد محتوا، داده، خطا و سه سطح AI

این سند قرارداد دامنه برای عامل توسعه است؛ انتخاب دیتابیس، کتابخانه، مدل و نصب تولیدی انجام نشده. baseline مهدیار درباره Unreal، سرور مرجع و cache تراکنشی حفظ است. متن‌های runtime از بسته authored خوانده می‌شوند؛ تاریخچه افشاشده تنها زمینه مجاز کمکی AI است.

## مدل‌های دامنه و مالکیت

| مدل | کلیدها/فیلدهای لازم | مالک و قید |
|---|---|---|
| ContentPackage | package_id,version,locale,source_review_ids,clinical_signoff_status,dependencies,encounters | نویسنده/بازبین؛ نسخه منتشرشده immutable |
| CaseDefinition | case_id,identity,truth_fixture_version,disclosure_rules,source_ids | حقیقت نویسنده محرمانه از دید بازیکن؛ مدل کمکی حق خواندن داده پنهان ندارد |
| CaseEpisode | episode_id,case_id,player_id,approach,contact_count,therapy_contact_count,therapy_minutes,status,review_due | شماره ورودی/درمانی جدا؛ پایان صرفاً با شمارش تماس رخ نمی‌دهد |
| EncounterDefinition | encounter_id,week,day,case_contact_number,prerequisite_ids,node_ids,copy_keys,consent_gates | ۲۰ تعریف در registry؛ گیت‌ها authored |
| EncounterRun | run_id,definition_version,state,branch_id,started_at,closed_at,fictional_minutes,active_seconds | هر اجرا شناسه؛ replay آموزشی از تداوم canonical جدا |
| DisclosedFact | fact_id,value,source_event_id,time_scope,knowledge_status,reporter | unknown/declined/negative جدا؛ fidelity به گفت‌وگو |
| ClinicalNote | note_id,episode_id,encounter_run_id,version,sections,provenance,addendum_reason | نسخه قبلی پاک نشود؛ یادداشت دکتر درباره player قسمت جدا |
| Consent | consent_id,scope,decision,date,source_event_id,withdrawn_at | رضایت آزمون، تمرین، خلاصه و contact جدا |
| InterventionPlan | plan_id,target,rationale,path,agreed_step,measure,barrier,fallback,review_due,status | outcome قبل زمان مرور pending؛ decline معتبر |
| MeasureAdministration | instrument_version_id,responses,missing,score_rule,interpretation,consent_id | gate نسخه/ترجمه/رعایت missing؛ صفر کردن خالی ممنوع |
| Referral | referral_id,reason_raw,revision_ids,scope,recipient,consent_id,status,receipt_id,owner,due | دلیل به دکتر خصوصی؛ ارسال≠پذیرش |
| CalendarEvent | event_id,kind,case_id,start,end,prerequisite_ids,status | prep/note به بلوک جلسه پیوند؛ عدم همپوشانی |
| PerformanceExample | example_id,skill_id,event_id,context,observed_level,correction_of | context=clinical/training؛ مثال خرید خودکار وجود ندارد |
| SupervisorReview | review_id,evidence_ids,feedback_copy_keys,required_actions,owner | تصمیم آموزشی/clinicalreview جدا؛ model نهایی‌ساز نیست |
| EconomyActivity | activity_id,contract_version,kind,eligibility,payment_state | idempotent؛ بهبود بیمار پاداش مالی نیست |
| PhaseHandoff | handoff_id,phase_version,episodes[],open_actions[],resume_version,next_calendar_seed | snapshot اجرا، نه reset به Bible |

schema فیزیکی/API واقعی در تصمیم مهدیار؛ نام‌گذاری بالا قرارداد معنایی آماده است و بعد در ADR حفظ یا مهاجرت نسخه‌دار می‌شود.

## انتخاب‌ها و transitions دقیق

۱. آغاز run فقط بعد از prerequisite های واقعی و مرور S00.
۲. در S01 چارچوب مراجع جدید یا goal واقعی ادامه؛ نام goal ناموجود با fallback متن مشخص.
۳. گره K فقط در حالت پیش‌شرط خودش باز؛ P فکت تعیین‌شده را افشا و event می‌نویسد؛ C پرسش جایگزین ممکن و ناقص است، اگر همان داده قبلاً پوشش دارد نباید جریمه شود؛ N رابطه/گیت براساس معنا، نه شماره گزینه.
۴. C/N مراجع فکت تازه خودکار نمی‌دهد. REPAIR یک رویداد اصلاح با پیوند به خطا و رضایت مراجع؛ تکرار نامحدود شاهد نمی‌سازد.
۵. پس از هر انتخاب، trigger سلامت/اخلاق قبل node بعد ارزیابی می‌شود؛ حالت review/stopped بر normal مقدم.
۶. S03 طرح accepted/adapted/declined/further_assessment؛ نتیجه آینده pending؛ not_completed تکلیف آینده قابل ثبت نیست.
۷. S05 اعتبار note و provenance؛ خطا عادی→submit_with_feedback، جعل/گیت→revision_required. S06review مستقل از outcome مراجع.
۸. episode با A/transferreceipt یا قواعد دیگر فقط پایان می‌یابد؛ پایان encounter≠پایان episode.

قرارداد intent: P/C/N برچسب ویرایشی‌اند؛ UI به‌جای رنگ پاسخ درست، متن طبیعی و ترتیب متعادل دارد. C ممکن است در context دیگر کاملاً مناسب باشد؛ ارزیابی به پوشش نیاز کل جلسه و رفتار ثبت‌شده وابسته است. نسخه تولیدی می‌تواند سؤال اضافه بانک افتراق را از کشوی پرسش باز کند؛ این آزادی با authoredroute کنترل‌شده تأمین می‌شود.

## رویدادها و حداقل payload

`fact_disclosed`،`choice_committed`،`consent_recorded`،`plan_agreed`،`outcome_reported`،`safety_review_requested`،`note_submitted`،`note_corrected`،`referral_sent`،`referral_accepted`،`calendar_rescheduled`،`supervisor_feedback_seen`،`phase_closed`.

همه دارند: event_id,run_id,content_version,logical_sequence,idempotency_key,actor_role,fictional_at,recorded_at,source_event_ids. اعتبار زمان/هویت/ترتیب با سرور baseline؛ دو کلیک یا reconnect نباید واقعه پرداخت/بخشش/افشا دوگانه بسازد. mutableUIstate از حقیقت بالینی و ledger جدا.

## خطاهای پیش‌بینی‌شده و متن کاربر

| خطا | رفتار و متن | حفظ داده/راه ادامه |
|---|---|---|
| قطع اینترنت پس از ورود معتبر | «ارتباط قطع شده؛ وضعیت ثبت‌شده حفظ است. برای ادامه هماهنگ دوباره متصل می‌شویم.» | grace/cache طبق baseline؛ pendingcommit به‌دروغ ack نمایش ندهد؛ مدت grace تصمیم باقی TD002 |
| duplicateevent | UI همان نتیجه قبلی | effectonce به event_id |
| ذخیره note ناموفق | «یادداشت هنوز نهایی نشده؛ نسخه پیش‌نویس محفوظ است.» | retry یا export مجازی review؛ جلسه بعد با note جعلی شروع نشود |
| محتوا نسخه متفاوت | «برای ادامه این جلسه، نسخه سازگار پرونده بازیابی می‌شود.» | migrationreview یا همان version؛ mix کردن branch ها ممنوع |
| missingpredecessor | «بخش پیشین این پرونده نیاز به بازیابی یا تکمیل دارد.» | resume/repair؛ resetintake ممنوع |
| ابزار غیرفعال | «این نسخه ابزار فعلاً برای استفاده تأیید نشده؛ با مصاحبه و پایش ادامه می‌دهیم.» | Qfallback؛ اعلام score جعلی ممنوع |
| رد تمرین/آزمون | متن Q/S03 | no_penalty/client_choice؛ راه جایگزین |
| referral بدون receipt | «در انتظار تأیید پذیرش؛ مسئول فعلی هنوز مشخص و فعال است.» | transfer_pending؛ پیگیری با owner/due |
| clinicaladapter ناموجود | «این بخش برای بازبینی دکتر شعبانی متوقف می‌شود.» | reviewbuildcontinueclinical ممنوع؛ shadowgate باز در handoff |
| خبرنامه/سایت Unavailable | «محتوای ذخیره‌شده در دسترس است.» | بانک داخل بسته؛ بازی به CMS وابسته‌نیست |
| مدل LOCAL ناموجود یا پاسخ نامعتبر | «منظورت را از میان این پاسخ‌ها انتخاب کن.» | authoredchoices؛ بدون از‌دست‌رفتن متن/پیشرفت |
| خروج کاربر وسط جلسه | بازگشت با خلاصه آخرین state | زمان حضور واقعی/داستانی جدا؛ غیبت مراجع ساخته نشود |

## سه سطح محتوا و وظایف مدل

AUTHORED برای ۸۰K اختصاصی، S00–06/Q/SAFE، همه facts/outcomes، تقویم، ۲۰ کارت، ۸ مقاله، ۸LAB، کارنامه/مالی، پایان/ارجاع. مرجع ارزیابی همین داده/قواعد نسخه‌دار است. متن بازیکن می‌تواند ذخیره شود و حتی بدون مدل با انتخاب معنا پیش برود.

LOCAL نامزد سه کار، بدون انتخاب مدل:

| Task | ورودی مجاز | خروجی/مثال و خطا | بسامد/حجم طراحی و fallback |
|---|---|---|---|
| P2-INTENT | متن پاسخ کاربر+تاریخچه همان جلسه افشاشده+allowlist آن K | متن«وقتی نشد چه مانعی بود؟»→clarify_barrier؛ «نمی‌دانم»→needs_clarification؛ خارج‌موضوع→out_of_scope؛ کاربر intent را تأیید کند | فقط K غیر ایمنی/رضایت/پایان/ابزار، حداکثر ۱ بار در K؛ ورودی ۱۲۰۰ کاراکتر+زمینه حداکثر ۶۰۰۰ کاراکتر به‌عنوان هدف، نیازسنجی نه تنظیم فنی قطعی؛ fallback گزینه‌ها |
| P2-NOTE-DRAFT | facts واقعاً افشاشده/goal/plan/قول مراجع | پیش‌نویس با provenance برای هر جمله؛ هیچ نمره/تشخیص تازه؛ userreview قبل save | اختیاری پس جلسه حداکثر ۲۰ بار؛ سقف زمینه ۸۰۰۰ کاراکتر به‌عنوان هدف؛ بدون مدل note دستی |
| P2-REFERRAL-REASON | دلیل خام+scope کوتاه، بدون اطلاعات بیشتر لازم | دسته competence/capacity/medical/preference/unclear+پیشنهاد سؤال؛ نه رد ارجاع یا تشخیص؛ تأیید معنا با بازیکن/دکتر | ۵ معرفی+انتقال‌ها حدود ۷ موقعیت canonical، تغییرات با state؛ input۲۰۰۰ کاراکتر به‌عنوان هدف؛ متن خصوصی حتماً ذخیره، fallback دسته انتخابی |

CLOUD برای این فصل وظیفه الزامی ندارد؛ تحلیل پیشرفته طولی AIR010 صرفاً نامزد بعد از بسته تمام بازی و تصمیم مهدیار. LOCALshutdown موجب cloud خودکار/هزینه ناخواسته نمی‌شود. شرط اینترنت ورود مستقل از محلی‌بودن مدل است. ثبت داده مطابق پیمان مهدیار؛ local به معنی عدم ارسال I/O مدل برای سرور نیست و notice واقعی جدا از داستان حفظ است.

## آزمون کیفیت وظیفه LOCAL

جمله آزاد نباید facts پنهان را باز کند؛ اشاره به خودآسیب در متن فقط به clarification/مسیر رسمی review می‌رود و نمی‌تواند به دست مدل clear شود. اختلاف مدل/کاربر→انتخاب authored، نه رقابت مدل‌ها. score از intent پیشنهادی پیش از تأیید تغییر نکند. هیچ call واقعی/بنچمارک/مدلی در این دور اجرا نشده است.
