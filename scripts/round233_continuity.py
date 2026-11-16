"""Reconcile authored continuity documents; never reads/writes player or knowledge-base data."""
from pathlib import Path
import json,copy

ROOT = Path(__file__).resolve().parents[1]
SYSTEMS = ROOT / 'docs/game-design/systems'

def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(data, ensure_ascii=False, indent=2) + '\n'
    path.write_bytes(text.encode('utf-8'))

ledger = json.loads((ROOT / 'docs/quality/clinical-repairs/round-226/CASE-DOSE-SCOPE-LEDGER.json').read_text(encoding='utf-8-sig'))
specific = {
 'نیلوفر': 'خروج پایه پایان مشترک هدف محدود در۲؛ سابقه تمام۷تماس/سوپرویژن/برنامه بازگشت باقی است. اگر شرط پایان اجرا نشده، وضعیت واقعی و مسئول ادامه منتقل شود؛ نیلوفر خودکار در۳/۴ دیده نمی‌شود.',
 'آرش': 'خروج۳: نمونه روز سخت/آسان، خواب/تمرکز و درخواست کمک واقعی؛ نتیجه همسر از نقش‌آفرینی ساخته نشود. در۴پس از D15، ادامه فعال در D28/42/55 محتوای مستقل دارد. پایان یا فاصله مشترک این تماس‌ها را حذف می‌کند. شماره تماس۵ پویاست.',
 'رها': 'علت مراجعه و یک تماس۱ محفوظ؛ نبود نوبت۲ به معنی درمان کامل نیست. فقط رویداد بازگشت معتبر، ارزیابی تازه و رضایت می‌تواند درمان بازیکن را باز کند.',
 'کیان': 'دو تماس۱ و نیاز/برنامه واقعی ذخیره؛ در۲ نوبت خودکار ندارد. داده فقدان پیگیری مجهول می‌ماند، نه نتیجه مثبت.',
 'مهتاب': 'مسئول حاضر و تحویل واقعیِ فصل۱ حفظ؛ ارسال یا درخواست کمک با دریافت یکی نیست. بازیکن درمان بعدی انجام‌نشده را به حساب خود نمی‌گذارد.',
 'روژان': 'خروج۳: گفت‌وگوی کمترآشنا با آمادگی معمول و توجه به سؤال واقعی. رخداد مدیر در۴ اتفاق تازه است، نه تکلیف قبلیِ حتماً انجام‌شده. CBT اضطراب اجتماعی از مهارت DBT عمومی جدا؛ ادعای اجرای کامل Heimberg بدون تطبیق روش/دوز/فاصله ممنوع.',
 'فرهاد': 'پانیک/اجتناب و وضعیت جسمی زمان‌مند؛ PTSD از ترس مترو ساخته نشود. خروج۳ هنوز نتیجه پزشکی تازه یا سفر فرضی ندارد. D44+14=D58ِ۴→D2ِ۵؛ تماس شرطی واقعی شماره بعد را تعیین می‌کند؛ slotروز۲۴ جایگزین موعد نیست.',
 'شیوا': 'خروج۳: روشن‌کردن فوریت پیام کاری، داده خواب/روز و موضوع تعادل/دارو. دفترچه یا پاسخ محل کار فرض نشود. ادامه فعال۴ درD19/26/33/41/54 و مرورD47؛ فاصله۳۵روزه فقط با تصمیم موجه، نه پیش‌فرض.',
 'کامران': 'انتقال داخل مرکز از۲ به دکتر شعبانی؛ سابقه بازیکن حفظ، نوبت/درآمد جدید برای او ساخته نمی‌شود. دریافت واقعی و مسئول فعلی از آخرین داده خوانده شود.',
 'مهین': 'چهار تماس۲، غیبت۳ با نتیجه نامعلوم، بازگشت۴ با پرسش بدون سرزنش. ادامه فعال D12/18/32/46 در کنار۴slotپایه؛ شمار بعد پویاست. رخداد همسر فقط پس از وقوع و به‌اندازه اطلاعات افشاشده بر رابطه/پرونده/SUP اثر دارد.',
 'نیما': 'سه تماس پیش از ارجاع جدا از عملکرد بازیکن؛ تمرین مختصر۳ فقط با اجرای واقعی شمرده شود. سلسله‌مراتب اختصاصی مسئولیت/وارسی در۴، ادامهD43/50؛ تماس۱۲ برچسب پروتکل کامل نیست. بودجه/دریافت ERP و رضایت جدا به۵–۱۲ می‌روند.',
 'پریسا': 'دو تماس حمایت پیش از ارجاع درمان کامل نیست. مقایسه دانسته‌های هنگام حادثه/پس از آن در۳ مشروط بوده؛ در۴ مرور/تعمیم است، نه کشف دوباره. CT-PTSD با اختیار و اجزای واقعی؛ هماهنگی‌های۷/۸ درمان یا درآمد نیستند.',
 'سامان': 'خروج۳: متن یک کلاس پس از استراحت و مانع خودسرزنشی؛ نه پیاده‌روی یا همراهی دخترِ توافق‌نشده. حمایت/ایمنی از پاسخ جاری و سابقه به تناسب، نه وضعیت اضطراری خودکار؛ آینده از درمان فعال به حفظ فقط با شواهد و توافق؛ تماس فعال شرطی D25 وD53، سپس موعدP5D4.',
 'نگار': 'خروج۳: نگاه دوم تا پایان پرسش‌وپاسخ کوتاه کلاس و توجه به شاگرد. نگرانی سلامت/بدن/بیماری پدر از وسواس مسئولیت نیما جداست. علامت جسمی تازه بررسی متناسب می‌خواهد؛ نبود برگه پزشکی مساوی خطر حاد یا تعطیلی همه درمان نیست.',
 'حمید': '۴۷ساله تعمیرکار لوازم خانگی؛ تماس۱ارزیابی+۳تماس اولیه۴، نه۴جلسه کامل یک روش. درد واقعی و کارکرد، علت/نوع درد هنوز تابع داده پزشکی؛ SSD یا درد اولیه از درد مزمن تنها نتیجه نشود.۵از دریافت واقعی ادامه می‌یابد.',
 'مریم': '۳۲ساله مترجم/ویراستار مستقل؛ کمال‌گرایی فرایند است، نه تشخیص خودکار شخصیت/OCD. نقش‌آفرینی مذاکره با مذاکره انجام‌شده بیرون فرق دارد. در۵–۱۲ شغل و نتیجه تمرین ثابت بمانند.',
 'کیارش': 'آغاز۵: نگرانی ظاهر، رفتار/کارکرد/افتراق؛ تشخیص از تصویر چهره یا رضایت زیبایی نتیجه نشود. مسیر۵–۱۰ و ادامه۱۱ از هدف/دوز/نیاز واقعی؛ تماس‌های آینده شرطی‌اند.',
 'لاله': 'آغاز۵: بازسازی نوع/دوز/اجرای درمان قبلی و موانع، پیش از برچسب پاسخ‌ندادن یا مقاومت. تغییر دارو نقش بازیکن نیست؛ هماهنگی و دریافت تخصصی جدا ثبت شوند.',
 'نازنین': 'نگرانی و مراقبت دیابت با برنامه پزشکی واقعی؛ تماس‌های۶/۷دریافت روش را خودکار ثابت نمی‌کنند. مراقبت ضروری بیماری با رفتار اطمینانی اشتباه نشود؛ مرور۸به‌بعد فقط با نیاز/موعد.',
 'بهرام': 'سوگ همسر با فقدان۴ماه در ورود۶؛ حمایت/فرهنگ/کارکرد از تشخیص سوگ طولانی جدا. تقویم داستان مدت فقدان را ادامه می‌دهد؛ تفاوت مدت DSM/ICD و دیگر معیارها حفظ، پایان سوگ تحمیل نمی‌شود.',
 'سروش': 'آغاز۷ ارزیابی طولی خلق و همکاری تخصصی؛ نظر متخصص/دارو/ثبات بدون دریافت واقعی فرض نشود. active_shared_care در۸هم مسیر معتبر دارد؛ مرور۱۲در صورت نیاز واقعی.',
 'مهسا': 'آغاز۸ افت پس از فقدان شغل و افتراق خلق/سازگاری. استخدام شرط خودکار موفقیت نیست؛ موافقت/اجرا/عدم تغییر/ترمیم رابطه جدا؛ پایان۹یا مرور۱۲ شرطی.',
 'امیررضا': 'ارزیابی الگوهای طولی/اضطراب اجتماعی/رابطه و افتراق، نه تشخیص شخصیت از یک صحنه.۱۲+۱۲+۶+۱slot۹–۱۲ پروتکل کامل شخصیت نیست؛ نیاز/روش/دوز/رابطه و پایان مستقل منتقل شوند.',
 'پویان': 'ورود۱۰ مسیر تیمی ساختارمند و ارزیابی الگوی مرزی؛۱۹تماس برنامه‌ای۱۰–۱۲ به معنی DBT جامع نیست. نقش تیم/پاسخ بحران/مشورت و دریافت واقعی محفوظ؛ پایان بازی پایان اجباری درمان نیست.',
 'الهام': 'ورود۱۱چهارتماس سپس عدم حضور و پیگیری محدود؛ هیچ بیمار حاضر یا نتیجه بهبود خیالی در۱۲ ساخته نشود. نتیجه نامعلوم، مسئولیت پیگیری و حق بازگشت محفوظ‌اند.'
}
states = {
 'active_targeted': 'continue_actual_target_method_due_and_consent',
 'active_shared_care': 'continue_defined_team_role_and_actual_received_care',
 'spaced_review': 'only_when_due_or_valid_current_need',
 'ended_with_return_plan': 'archive_no_automatic_reopening',
 'transfer_pending': 'interim_responsibility_until_acceptance_and_receipt',
 'transferred_with_receipt': 'no_player_treatment_without_new_role_referral_consent',
 'disengaged_outcome_unknown': 'proportionate_authorized_outreach_without_inferred_outcome',
 'paused_medical': 'current_medical_review_and_only_affected_components_on_hold',
 'paused_safety': 'proportionate_current_safety_action_not_whole_game_lock',
 'unknown_legacy': 'preserve_raw_and_reconcile_no_clinical_inference'
}
known_aliases={
 'نیلوفر':['NIL','NILOUFAR'],'آرش':['ARA','ARASH'],'رها':['RAH','RAHA'],
 'کیان':['KIAN'],'مهتاب':['MAHTAB'],'روژان':['ROZ','ROZHAN'],
 'فرهاد':['FAR','FARHAD'],'شیوا':['SHI','SHIVA'],'کامران':['KAM','KAMRAN'],
 'مهین':['MAH','MAHIN'],'نیما':['NIM','NIMA'],'پریسا':['PAR','PARISA'],
 'سامان':['SAM','SAMAN'],'نگار':['NEG','NEGAR'],'حمید':['HAM','HAMID'],'مریم':['MAR','MARYAM']}
cases=[]
for old in ledger['cases']:
    name=old['display_name'].split()[0]
    if name not in specific:
        raise ValueError(name)
    chapters=[]
    for ch in range(1,13):
        count=old['planned_conditional_clinical_counts'].get(str(ch),0)
        coord=old['coordination_counts'].get(str(ch),0)
        chapters.append({'chapter':ch,'legacy_template_slots':count,'coordination_templates':coord,
                         'route':'before_introduction' if ch<old['entry_phase'] else 'actual_state_and_due_not_slot_count',
                         'preserve_all_prior_notes_and_supervision':ch>=old['entry_phase']})
    cases.append({'case_id':old['case_id'],'display_name':name,'introduced_in':old['entry_phase'],
       'known_case_aliases':known_aliases.get(name,[]),
       'source':old['source'],'prior_referrer_contacts':old['prior_referrer_contacts_not_player_performance'],
       'clinical_scope':old['scope'],'specific_continuity_rule':specific[name],'chapters':chapters,
       'counter_rule':'derive_from_completed_unique_events_not_template_suffix',
       'method_received_minutes':None,'independent_clinical_review':'pending'})
write(SYSTEMS/'TWELVE-CHAPTER-CASE-ROUTES-R233.json',{
 'schema_version':'1.0.0','revision':'r233','status':'authored_continuity_contract_not_player_state',
 'authority':'Mohsen 2026-11-16 targeted1-3 repair; all12 continuity; full4 authoring before construction',
 'source_inventory':'docs/quality/clinical-repairs/round-226/CASE-DOSE-SCOPE-LEDGER.json',
 'canonical_states':states,'cases':cases,
 'chapter4_active_additions':{'آرش':[28,42,55],'شیوا':[19,26,33,41,54],'نیما':[43,50],'مهین':[12,18,32,46],'پریسا':[30,52],'سامان':[25,53],'نگار':[31],'حمید':[53]},
 'chapter4_farhad_followup_windows':[37,44,51],
 'all_therapy_appointments_story_minutes':45,
 'future_count_rule':'legacy_template_slots_are_not_received_counts_or_final_p4_r233_capacity',
 'authored_future_dialogue_limit':'5-12 requires individual chapter full authoring review before runtime; continuity alignment is not every-dialogue rewrite',
 'route':'AUTHORED'})
write(SYSTEMS/'CASE-ID-ALIASES-R233.json',{
 'revision':'r233','rule':'exact_known_alias_resolution; canonical_id_is_primary; display_name_or_prefix_never_creates_or_merges_a_case',
 'unknown_alias':'preserve_unresolved_id_and_request_mapping; do_not_merge_or_create_patient_from_guess',
 'cases':[{'canonicalCaseId':c['case_id'],'displayName':c['display_name'],
           'aliases':[c['case_id']]+c['known_case_aliases']} for c in cases]})

# Existing incoming ledgers receive an explicit normalized overlay without deleting source semantics.
for ch in range(8,12):
    directory=ROOT/f'docs/game-design/phase-{ch}-adult-individual'
    p=next(directory.glob('*ENTRY-CONTINUITY-LEDGER*.json'))
    x=json.loads(p.read_text(encoding='utf-8-sig'))
    if 'legacy_state_contract_before_r233' not in x:
        x['legacy_state_contract_before_r233']={k:x[k] for k in ['allowed_incoming_states','route_by_state'] if k in x}
    x['allowed_incoming_states']=list(states)
    x['route_by_state']=states
    x['continuity_contract_r233']='../systems/TWELVE-CHAPTER-CASE-CONTINUITY-R233.md'
    x['legacy_state_mapping']='conditional_on_end_or_receipt_evidence; ambiguous_preserved_as_unknown_legacy; see_canonical_contract'
    x['all_therapy_appointments_story_minutes']=45
    x['clinical_counter_rule']='actual_unique_completed_events; template_suffix_is_not_ordinal'
    x['inactive_feature_rule']='education_tests_capacity_workload_course_discount_story_gift_inactive_until_explicit_activation; not_player_progress_gates'
    if 'legacy_admission_contract_before_r233' not in x:
        x['legacy_admission_contract_before_r233']={k:copy.deepcopy(x[k]) for k in ['entry_gate','execution_rule','new_case'] if k in x}
    x['entry_gate']=f'phase{ch-1}_actual_exit_snapshot_present_and_current_clinical_responsibility_preserved'
    x['execution_rule']=f'run_only_when_actual_phase{ch-1}_state_due_current_need_consent_scope_and_safety_match; authored_calendar_commitments_checked_by_content_not_dormant_workload_feature'
    if 'new_case' in x:
        x['new_case']['admission']='current_need_scope_consent_and_required_team_support; authored_calendar_commitments_preserved_without_capacity_feature_gate'
        if 'next_phase_route' in x['new_case']:
            x['new_case']['next_phase_route']='continue_from_actual_latest_contact_state_and_due_not_fixed_contact_number'
    if 'counts' in x:
        if 'legacy_counts_before_r233' not in x:x['legacy_counts_before_r233']=dict(x['counts'])
        if 'conditional_carryover_encounters' in x['counts']:
            x['counts']['carryover_contact_minutes_max']=45*x['counts']['conditional_carryover_encounters']
        x['counts_interpretation_r233']='legacy_authored_template_upper_bounds_not_received_care; planned_method_minutes_are_not_actual_delivery_or_final_runtime_capacity'
    def names(v):
        if isinstance(v,dict):
            for k,val in v.items():
                if k.startswith('legacy_'):continue
                if k=='name' and isinstance(val,str) and val.split()[0] in specific:v[k]=val.split()[0]
                else:names(val)
        elif isinstance(v,list):
            for val in v:names(val)
    names(x)
    write(p,x)

print(json.dumps({'case_routes':len(cases),'chapter_cells':sum(len(c['chapters']) for c in cases),'incoming_ledgers_updated':[8,9,10,11]}))
