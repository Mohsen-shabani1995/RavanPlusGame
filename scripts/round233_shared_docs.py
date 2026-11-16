"""Apply bounded R233 authoring/handoff corrections. No game runtime or KB writes."""
from pathlib import Path
import json,re
R=Path(__file__).resolve().parents[1]
P=R/'docs/game-design/phase-4-adult-individual'
def save(p,s):p.write_bytes((s.rstrip()+'\n').encode('utf-8'))
def prepend(p,text):
 s=p.read_text(encoding='utf-8-sig')
 if text not in s:save(p,text+'\n\n'+s)

p=P/'PHASE4-EXIT-SNAPSHOT-SCHEMA.json'
x=json.loads(p.read_text(encoding='utf-8-sig'))
x['schema_id']='ravanplus.phase4.exit.v2.r233'
x['document_role']='authored_handoff_contract_not_runtime_or_actual_player_snapshot'
x['continuity_contract']='../systems/TWELVE-CHAPTER-CASE-CONTINUITY-R233.md'
x['legacy_schema_id']='ravanplus.phase4.exit.v1'
x['required']=list(dict.fromkeys(x['required']+['history','content_versions','dormant_features','story_clock']))
x['story_clock']={'chapter':4,'chapter_day':56,'absolute_story_day':'derived_from_versioned_calendar_origin','next_due_conversion':'chapter4_day58_equals_chapter5_day2','pause_at_unpublished_boundary':True}
x['player']['root_save_ref']='source_identity_resume_avatar_contract_not_gender_inference'
x['player']['resume_history_refs']=['versioned_submitted_and_current_resume_refs']
x['player']['contract_version_ref']='effective_contract_at_each_service_time'
x['history']={'case_record_refs':['all25_known_case_records_including_archived_transferred_unknown'],
 'session_note_revisions':['source_encounter_id_case_id_content_revision_author_timestamp_and_revisions'],
 'case_supervision_notes':['every_case_specific_note_with_supervision_id_and_original_encounter_refs'],
 'player_growth_notes':['all_versions_with_evidence_links'],
 'selected_choice_evidence':['immutable_seen_cue_choice_reply_quality_and_version'],
 'agreements':['proposed_accepted_practiced_reported_outcome_separate_events'],
 'referral_and_consent_history':['scope_destination_acceptance_receipt_interim_responsibility'],
 'inbox_and_read_receipts':['real_appearance_event_and_read_status_not_future_notifications'],
 'financial_event_refs':['unique_completed_billable_event_and_contract_version'],
 'display_policy':'clinical_summary_not_full_transcript; full_dialogue_only_in_separate_educational_review'}
x['case_states'][0]['current_status']='active_targeted|active_shared_care|spaced_review|ended_with_return_plan|transfer_pending|transferred_with_receipt|disengaged_outcome_unknown|paused_medical|paused_safety|unknown_legacy'
x['case_states'][0]['legacy_state_raw']='preserved_original_value_with_mapping_evidence'
x['case_states'][0]['contact_counts']={'with_player':'unique_completed_clinical_events','before_referral':'confirmed_external_history_only','coordination':'separate_not_treatment'}
x['case_states'][0]['supervision_note_refs']=['all_prior_and_current_notes_for_this_case']
x['case_states'][0]['next_due_absolute_story_day']='integer|null_with_reason_not_chapter_slot_default'
x['case_states'][0]['display_name']='first_name_only'
x['case_states'][0]['current_task']={'proposed':'event_ref|null','agreed':'event_ref|null','performed_in_session':'event_ref|null','reported_between_sessions':'event_ref|null','outcome':'sourced_fact_ref|null'}
x['supervision']={'latest_review_event_id':'P4-SUP-08','sessions':[{'id':'P4-SUP-01..08_each_actual_event','legacy_alias':'SUP4-01..08','seen_choice_evidence_refs':['source_revision_and_actual_choice'], 'case_note_revision_refs':['all_reviewed_case_notes'],'growth_note_ref':'string|null','completion_basis':'actual_error_review_or_good_decision_prevention_analysis','result_band':'good|conditional|remedial|case_specific_critical_action'}], 'notes_from_prior_chapters':'preserved_not_replaced_by_latest', 'rubric_version':'P4-R233'}
x['content_versions']={'current_authoring':'p4-r233','past_encounters':'preserve_their_actual_revision','unknown_legacy':'no_silent_reinterpretation'}
x['dormant_features']={'education_and_tests':False,'capacity_and_workload':False,'course_sales_discount_news_story_gift':False,'future_activation':'separate_explicit_instruction','no_progress_gate':True}
x['write_receipt']['validation']='content_contract_only_not_selected_storage_architecture'
save(p,json.dumps(x,ensure_ascii=False,indent=2))

for n in range(2,13):
 p=R/f'docs/game-design/phase-{n}-adult-individual/README.md'
 if p.exists():prepend(p, '> **تداوم دور۲۳۳:** [قرارداد مشترک پرونده در دوازده فصل](../systems/TWELVE-CHAPTER-CASE-CONTINUITY-R233.md) و [دفتر۲۵پرونده](../systems/TWELVE-CHAPTER-CASE-ROUTES-R233.json) بر فرض‌های قدیمی شمار/موعد/وضعیت تقدم دارند. تمام ملاقات‌های درمانیِ تألیف جدید۴۵دقیقه داستانی‌اند؛ شماره slot، دریافت روش یا پایان درمان نیست. سابقه و یادداشت‌های همه فصل‌ها محفوظ‌اند؛ سامانه‌های معوق تا دستور جدا غیرفعال‌اند. این هماهنگی، اجرای فصل یا تأیید مستقل بالینی نیست.')

p=P/'PHASE4-SUPERVISION-AND-MONTHLY-REVIEWS-V1.md'
save(p,'''# هشت سوپرویژن و دو ارزیابی ماهانه فصل چهارم

نسخه تألیفی دور۲۳۳ بر طرح دور۱۲۰ تقدم دارد. [متن کامل جلسه‌ها و بازخوردها](authored-r233/SUPERVISION-FLOW.md) مرجع ساخت بعدی است. هشت جلسه هفتگی در روزهای۵،۱۲،۱۹،۲۷،۳۳،۴۰،۴۷،۵۶ ساعت۱۶:۳۰ وجود دارد؛ ارزیابی ماهانه در جلسه۴ و۸ ادغام است.

مرور، از انتخاب واقعی و نسخه‌ای که بازیکن دیده می‌آید: حرف مراجع، پاسخ انتخابی، واکنش، دلیل اشکال و جایگزین مشخص. همه موارد نیازمند مرور در کارت‌های قابل جلو/عقب حاضرند؛ انتخاب چند شاهد برجسته نباید بقیه خطاهای همان هفته را حذف کند.

سؤال‌های پرونده‌محور از پیشرفت درمان، داده مخالف، مانع، روش و برنامه آینده‌اند. اگر مراجع آن هفته دیده نشده یا رخداد اتفاق نیفتاده، سؤال مربوط اجرا نمی‌شود. یادداشت درمانی هر نفر به پرونده خودش می‌رود؛ یادداشت رشد عمومی به پنل بازیکن. تمام هشت سوپرویژن و سوابق فصل‌های قبل حفظ می‌شوند.

بازیکنِ بدون خطا با تحلیل تصمیم خوب، شناخت عدم قطعیت یا پیشگیری مستند جلو می‌رود؛ شرط اجباری «اصلاح یک اشتباه» حذف است. هیچ گزارش مثبت عمومی بدون شاهد تولید نمی‌شود. رخداد محرمانگیِ حل‌نشده با نمره کلی پاک نمی‌شود و رسیدگی لازمِ همان زمان منتظر جلسه هفتگی نمی‌ماند.

ثبت یادداشت ابتدا خالی، کمک‌نگارش اختیاری، نسخه‌ها محفوظ و بدون مدل زنده است. قابلیت‌های غیرفعال آموزش، ظرفیت و تجارت شرط پیشروی نیستند. چارچوب و متن، برای مرور محتوایی آماده می‌شوند؛ تأیید مستقل بالینی و اجرای فنی جدا باقی‌اند.
''')

p=P/'PHASE4-PREREAD-NOTE-AND-SCHEDULING-CONTRACT-V1.md'
s=p.read_text(encoding='utf-8-sig')
s=s.replace('فرم یک سند پیوسته و ترکیبی است؛ چند فیلد ساختاریافته + متن‌های کوتاه. wizard تب‌دار یا گزارش بلند اجباری نیست.', 'فرم مرحله‌ای همان الگوی پسندیده فصل دوم است: خلاصه بالینی، کار انجام‌شده، برداشت و برنامه، با جلو/عقب و اسکرول در هر بخش. ابتدا خالی است؛ کمک‌نگارش تنها با دکمه «ساخت پیش‌نویس» و تأیید بازیکن وارد می‌شود. کل گفت‌وگو جای خلاصه بالینی نیست.')
s=s.replace('بازیکن پیش از بازشدن صحنه گفت‌وگو، 2 تا 3 دقیقه واقعی برای مرور و نوشتن هدف جلسه دارد.', 'بازیکن پیش از بازشدن صحنه گفت‌وگو پرونده را مرور و هدف جلسه را می‌نویسد؛ زمان خواندن او محدود یا اجباری نیست.')
s=s.replace('- `plan`: اقدام، owner، due، شرط توقف و plan جایگزین.', '- `plan`: متن برنامه مشترک و شرط تغییر آن. مسئولیت و موعد از برنامه/تقویم حفظ می‌شود؛ دو کادر حذف‌شده «مسئول قدم بعدی» و «موعد یا شرط مرور» در UI برنمی‌گردند.')
s=s.replace('- `supervisor_review_link`: بازخورد آموزشی جدا از متن پرونده مراجع.', '- `supervisor_review_link`: تمام یادداشت‌های سوپرویژن مرتبط با این فرد در پرونده قابل مرورند؛ متن آموزشی انتخاب‌ها جدا از خلاصه بالینی و یادداشت رشد عمومی نگه داشته شود.')
s=s.replace('- خلاصه LOCAL در صورت وجود فقط draft است، باید source/unknown را نگه دارد و بدون تأیید بازیکن ذخیره نمی‌شود؛ فرم دستی همیشه موجود است.', '- کمک‌نگارش این نسخه AUTHORED و فقط از اطلاعات افشاشده است؛ مدل زنده فعال نیست. منبع و مجهول حفظ و نوشته دستی بدون خواست بازیکن جایگزین نمی‌شود.')
start=s.index('### فاصله خاص SHI7 تا SHI8')
end=s.index('## 4. درآمد',start)
s=s[:start]+'''### فاصله درمان فعال

فاصله۳۵روزه شیوا و فاصله بلند آرش فقط برای وضعیتِ فاصله‌گذاری مشترک و مستند قابل استفاده‌اند. در ادامه فعال، صرف جابه‌جایی یک slot کافی نیست: متن و نوبت‌های مستقل دور۲۳۳ برای آرشD28/42/55، شیواD19/26/33/41/54، نیماD43/50 و مهینD12/18/32/46 تألیف می‌شوند. هرکدام فقط با نیاز و مسئولیت معتبر باز می‌شوند؛ پایان/انتقال/عدم نیاز، آنها را به جلسه اجباری تبدیل نمی‌کند.

تاریخ نوبت و predecessor واقعی مقدم بر شماره داخل شناسه‌اند. بدترشدن یا نیاز نزدیک‌تر، مرور متناسب مسئول حاضر می‌خواهد و نباید به انتظار تا slot عادی تبدیل شود. نبود تاریخچه یا علت فاصله با «همه‌چیز خوب است» پر نمی‌شود. هیچ جلسه یا نتیجه‌ای میان دو تاریخ بی‌صدا ساخته نمی‌شود.

''' +s[end:]
save(p,s)

for rel in ['PHASE4-ENTRY-CONTINUITY-AND-CAPACITY-V1.md','PHASE4-EXIT-AND-PHASE5-HANDOFF-V1.md','PHASE4-CONTENT-COMPLETENESS-AUDIT-V1.md']:
 prepend(P/rel, '> **اصلاح دور۲۳۳:** [قرارداد تداوم](../systems/TWELVE-CHAPTER-CASE-CONTINUITY-R233.md)، [محتوای کامل تازه](authored-r233/README.md) و [ظرف انتقال نسخه۲](PHASE4-EXIT-SNAPSHOT-SCHEMA.json) مرجع فعلی‌اند. نتیجه و شماره تماس از اجرای واقعی می‌آید؛ عبارات خروج پایه و «کامل» در متن قدیمی، آمادگی بالینی/اجرایی این دور نیستند. ادامه‌های فعالِ افزوده، تمام یادداشت‌های سوپرویژن و موعد واقعی به فصل بعد منتقل می‌شوند.')

for rel in ['PHASE5-INTEGRATED-CALENDAR-AND-CAPACITY-AUDIT-V1.md','PHASE5-ENTRY-CASE-MIX-AND-CAPACITY-PROPOSAL-V1.md','PHASE5-EXIT-CONTINUITY-LEDGER-V1.md']:
 p=R/'docs/game-design/phase-5-adult-individual'/rel
 prepend(p, '> **تقدم ورود واقعی دور۲۳۳:** [قرارداد مشترک](../systems/TWELVE-CHAPTER-CASE-CONTINUITY-R233.md) حاکم است. موعد۱۴روزه فرهاد بعد از روز۴۴فصل۴، روز۲فصل۵ است؛ slotروز۲۴ به همان موعد منتقل می‌شود و ملاقات اضافی نمی‌سازد. شمار بعدی همه پرونده‌ها از تماس‌های واقعاً انجام‌شده می‌آید؛ ادامه‌های شرطی جدید آرش/شیوا/نیما/مهین شماره‌های نمونه را تغییر می‌دهند. ظرفیت ثابت یا نیاز به سامانه غیرفعال مانع درمان/پیشروی نیست؛ مسئولیت و تناسب مراقبت مستقل حفظ می‌شوند.')

print('Shared continuity, supervision, note and handoff documents updated')
