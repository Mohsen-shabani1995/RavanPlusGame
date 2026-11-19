"""Build portable review views and structural evidence, without altering game content."""
import json, re, hashlib
from pathlib import Path

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def write(name, value):
    (OUT/name).write_text(json.dumps(value, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')

def outreach():
    main = 'docs/game-design/phase-11-adult-individual/sessions/ELHAM-CONTACTS-01-04-AND-DISENGAGEMENT-V1.md'
    reply = 'docs/game-design/phase-11-adult-individual/sessions/ELHAM-REPLY-AND-OUTREACH-FEEDBACK-V1.md'
    sources = {}
    for rel in [main, reply]:
        sources[rel] = (ROOT/rel).read_text(encoding='utf-8-sig')
    rows = {}
    for rel, text in sources.items():
        for ln, line in enumerate(text.splitlines(), 1):
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            if len(cells) == 4 and re.fullmatch(r'ELH(?:M1|O2|U)-N[123]', cells[0]):
                rows.setdefault(cells[0], {})[rel] = {'line':ln, 'raw':line, 'cells':cells[1:]}
    replacements = {
        'ELHM1-N1-A':'قبل از تماس، آخرین اطلاعات پرونده و روش تماسی را که الهام پذیرفته، بررسی می‌کنم؛ طبق روال مجاز مرکز اقدام می‌کنم.',
        'ELHM1-N2-A':'متن کوتاه هماهنگی نوبت را آماده می‌کنم؛ اگر این روش تماس مجاز باشد، پس از بررسی متن ارسالش می‌کنم.',
        'ELHM1-N2-C':'اگر اطلاعات تازه و مشخصی درباره خطر رسیده باشد، طبق مسیر ایمنی مرکز آن را جدا بررسی می‌کنم.',
        'ELHM1-N3-A':'زمان و روش تماس، متن پیام، نتیجه ارسال، پاسخ احتمالی و کار بعدی را ثبت می‌کنم.',
        'ELHM1-N3-C':'روشن می‌کنم پیگیری بعدی با چه کسی است و چه زمانی باید دوباره پرونده را بررسی کند.',
        'ELHO2-N1-A':'از همان راه تماس مجاز استفاده می‌کنم و در پیام فقط اطلاعات لازم برای هماهنگی را می‌نویسم.',
        'ELHO2-N2-A':'اگر پاسخ داد، اول می‌پرسم اکنون چه کمکی می‌خواهد و آیا مایل به ادامه است؛ از قبل تصمیم نمی‌گیرم.',
        'ELHO2-N2-C':'اگر اطلاعات تازه‌ای درباره خطر برسد، همان اطلاعات را طبق مسیر ایمنی بررسی می‌کنم؛ سکوت را نشانه خطر فرض نمی‌کنم.',
        'ELHO2-N3-A':'اگر پاسخی نیامد، بیشتر از حد مجاز مرکز پیام نمی‌فرستم؛ راه تماس دوباره برای الهام باز می‌ماند.',
        'ELHO2-N3-C':'آنچه واقعاً از آخرین دیدار و تماس‌ها می‌دانیم را ثبت می‌کنم؛ علت نیامدن و نتیجه درمان هنوز نامعلوم است.',
        'ELHU-N1-A':'آخرین دیدار و پیگیری‌های واقعاً انجام‌شده را مرور می‌کنم؛ نبود پاسخ را بدون حدس درباره علت آن ثبت می‌کنم.',
        'ELHU-N2-A':'می‌نویسم: ادامه مراجعه قطع شده، نتیجه درمان معلوم نیست و امکان بازگشت به مرکز حفظ می‌شود.',
        'ELHU-N2-C':'اگر طبق روال مرکز پیگیری دیگری لازم نیست، اقدام تازه‌ای اضافه نمی‌کنم.',
        'ELHU-N3-A':'در سوپرویژن درباره نگرانی خودم، کاری که انجام داده‌ام و محدودیت توان من برای پیگیری صحبت می‌کنم.',
        'ELHU-N3-C':'اگر الهام دوباره مراجعه کرد، وضعیت همان زمان و خواسته فعلی او را بررسی می‌کنیم.',
    }
    events=[]
    ids=[('ELHM1','P11-W5-ELH-MISS-01'),('ELHO2','P11-W6-ELH-OUTREACH-02'),('ELHU','P11-W7-ELH-UNKNOWN')]
    for prefix,eid in ids:
        event={'event_id':eid, 'event_type':'administrative_nonattendance_not_therapy_session', 'patient_present':False, 'patient_reply':None, 'received_treatment_minutes':0, 'nodes':[]}
        for n in range(1,4):
            nid=f'{prefix}-N{n}'; src=rows[nid]; choices=[]
            for i,k in enumerate('ABC'):
                original=src[main]['cells'][i]; quote=re.search('«(.*?)»',original)
                before=quote.group(1) if quote else original
                feedback=src[reply]['cells'][i].strip('«»')
                choices.append({'choice_id':k,'before_cell':original,'proposed_player_action':replacements.get(nid+'-'+k,before),'educational_feedback':feedback,'feedback_speaker':'supervisor_or_event_card_not_absent_patient','source_effect_and_transition_preserved':original.split(' /',1)[-1], 'status':'proposed_plain_language_rewrite' if nid+'-'+k in replacements else 'reviewed_unchanged', 'source':{'action':{'path':main,'line':src[main]['line']},'feedback':{'path':reply,'line':src[reply]['line']}}})
            event['nodes'].append({'node_id':nid,'choices':choices})
        events.append(event)
    result={'status':'authoring_draft_not_applied_not_clinically_or_legally_validated','sources':[{ 'path':p,'sha256':hashlib.sha256(t.encode('utf-8')).hexdigest()} for p,t in sources.items()], 'events':events,
        'entry_guards':['Actual missed attendance, not a future reserved slot, starts the missed-visit event.','Second outreach requires authorized policy, allowed channel and unresolved first outreach.','Do not display a patient response or assign cause of silence.','Sending requires actual authorization and send result: failed or unattempted remains not_sent.','Administrative closure is not completed treatment, recovery, treatment failure, or refusal.','Safety remains the pre-existing route triggered by actual current information, not by silence or the player selecting the word risk.'],
        'message_preview':{'first':'سلام. برای هماهنگی نوبت از مرکز پیام می‌دهیم. اگر مایل به هماهنگی دوباره هستید، می‌توانید از مسیر معمول مرکز پاسخ دهید.','second':'سلام. برای هماهنگی نوبت دوباره پیام می‌دهیم. اگر مایل به ادامه یا دریافت اطلاعات درباره هماهنگی هستید، می‌توانید از مسیر معمول مرکز پاسخ دهید.','status':'proposed_minimal_first_name_only_policy_compatible_wording_no_surname','guards':['Only an authorized private channel and local approved contact policy permit send.','No diagnosis, symptoms, therapy content or third-party contact.','Sender display, privacy and local contact-policy review still required.','Existing emergency-policy content remains separately available when actually indicated; this wording does not replace that route.']},
        'supervision_contract':{'review':'Show actual chosen action, send result, evidence used, and why the action did or did not respect contact/privacy boundaries.','patient_chart':'Only actual contact events and uncertainty; supervisor feedback about this case is filed separately under the same case.','learner_note':'Therapist anxiety or disappointment is a learner supervision note, not patient outcome.','no_error_path':'Appropriate actions allow reflection and next-step review without requiring a made-up mistake.'}}
    write('P11-ELHAM-NONATTENDANCE-DRAFT.json',result)

def render_case(path):
    data=read(path); cid=path.name.replace('-PAIRED-DRAFT.json','')
    extra_path=OUT/(cid+'-FOCUSED-SESSION-EXPANSIONS.json')
    extra={s['encounter_id']:s for s in read(extra_path)['sessions']} if extra_path.exists() else {}
    lines=[f'# مرور گفت‌وگوهای پیشنهادی {cid}', '', 'پیش‌نویس نگارشی؛ در بازی اعمال نشده و تأیید بالینی محسوب نمی‌شود. متن قبل، نشانی منبع و شرط‌های کامل در فایل JSON هم‌نام حفظ شده‌اند.', '', 'روش، مقدار درمان، منطق ایمنی و اثر گزینه‌ها حفظ می‌شوند. پاسخ‌های ناسازگار با سابقه واقعی نباید نمایش داده شوند. گزینه نامناسبِ آموزشی عمداً به گزینه درست تبدیل نشده است.', '']
    for e in data['encounters']:
        eid=e.get('encounter_id',e.get('id',''))
        lines += [f'## {eid}', '']
        for n in e['nodes']:
            lines += [f'### {n["node_id"]}', '']
            for c in n['choices']:
                lines += [f'**گزینه {c["choice_id"]} — درمانگر:** {c.get("proposed_therapist","")}', '']
                if c.get('proposed_patient'):
                    lines += [f'**مراجع:** {c["proposed_patient"]}', '']
                variants=c.get('explicit_response_variants',c.get('paired_variants',c.get('variants',[])))
                if variants:
                    for v in variants:
                        lines += ['- شاخه مشروط: '+json.dumps(v,ensure_ascii=False), '']
                if c.get('patch_rationale'):lines += ['دلیل اصلاح: '+c['patch_rationale'], '']
        if eid in extra:
            s=extra[eid]
            lines += ['### گفت‌وگوی تکمیلی پیشنهادی داخل جلسه', '', '**تمرکز:** '+s['focus'], '', '**شرط ورود:** '+s['entry_condition'], '', 'این پاسخ‌ها جزئیات پیشنهادی همین صحنه‌اند؛ سابقه قبلی یا نتیجه درمان محسوب نمی‌شوند. اگر گفت‌وگو انتخاب نشد یا مراجع نخواست وارد آن شود، پاسخ فرضی پخش و تکلیف/نتیجه‌ای ثبت نمی‌شود.', '']
            for pair in s['pairs']:lines += ['**درمانگر:** '+pair['therapist'], '', '**مراجع:** '+pair['patient'], '']
            lines += ['**پیوند به جمع‌بندی:** '+s['flow'][-1]['reflection'], '', 'این بخش پیش از پایان اصلی قرار می‌گیرد؛ پایان دوباره اجرا نمی‌شود. مرور سوپرویژن بر اساس انتخاب و پاسخ واقعی همین مسیر است، نه خواندن این پیش‌نویس.', '']
        lines += ['شرط ورود و سابقه: شرایط منبع و شاخه واقعی پرونده در فایل همراه لازم‌الاجراست؛ ترتیب تقویم به‌تنهایی شاهد انجام تکلیف یا دریافت درمان نیست.', '']
    (OUT/(cid+'-REVIEW.md')).write_text('\n'.join(lines),encoding='utf-8')

def validate_and_index():
    errors=[]; all_encounters=[]; all_nodes=[]; total_choices=0; cases=[]
    for p in OUT.glob('*.json'):
        try:read(p)
        except Exception as exc:errors.append({'file':p.name,'error':str(exc)})
    for p in sorted(OUT.glob('P*-PAIRED-DRAFT.json')):
        x=read(p);cid=p.name.replace('-PAIRED-DRAFT.json','');basis=read(OUT/(cid+'-SOURCE-BASIS.json'))
        before={(e['encounter_id'],n['node_id'],c['choice_id']):c['before_cell'] for e in basis['encounters'] for n in e['nodes'] for c in n['choices']}
        seen=set(); changed=0; variants=0; nodes=0; choices=0
        for e in x['encounters']:
            eid=e['encounter_id'];all_encounters.append(eid)
            source=(ROOT/e['source']['source']).read_text(encoding='utf-8-sig')
            for n in e['nodes']:
                nid=n['node_id'];all_nodes.append(nid);nodes+=1
                if {c['choice_id'] for c in n['choices']} != set('ABC'):errors.append({'node':nid,'error':'choice_ids'})
                for c in n['choices']:
                    choices+=1;key=(eid,nid,c['choice_id']);seen.add(key)
                    if before.get(key)!=c['before_cell']:errors.append({'key':key,'error':'before_changed'})
                    if c['before_cell'] not in source:errors.append({'key':key,'error':'before_not_in_exact_source'})
                    if not c.get('proposed_therapist'):errors.append({'key':key,'error':'missing_therapist'})
                    vs=c.get('paired_variants',[]);variants+=len(vs)
                    if not c.get('proposed_patient') and not vs:errors.append({'key':key,'error':'missing_reply_and_variants'})
                    if c.get('proposed_therapist')!=c.get('canonical_therapist_candidate') or (c.get('patch_rationale') and c.get('proposed_patient')!=c.get('canonical_reply_candidate')):changed+=1
        if seen!=set(before):errors.append({'case':cid,'error':'coverage_set_mismatch'})
        cases.append({'case_id':cid,'encounters':len(x['encounters']),'nodes':nodes,'choice_slots':choices,'explicit_paired_variants':variants,'wording_changed_slots':changed,'review':cid+'-REVIEW.md','structured_draft':p.name})
        total_choices+=choices
    ami_enc=[];ami_nodes=[];ami_choices=0
    for p in sorted(OUT.glob('AMI-*-DIALOGUE-DRAFT.json')):
        for e in read(p)['sessions']:
            ami_enc.append(e['id']);source=(ROOT/e['source']).read_text(encoding='utf-8-sig')
            for n in e['decisions']:
                ami_nodes.append(n['id'])
                if n['original_row'] not in source:errors.append({'node':n['id'],'error':'AMI_row_not_in_source'})
                if {c['choice_id'] for c in n['choices']}!=set('ABC'):errors.append({'node':n['id'],'error':'AMI_choices'})
                for c in n['choices']:
                    ami_choices+=1
                    if not c.get('therapist') or not c.get('client'):errors.append({'node':n['id'],'error':'AMI_pair_empty'})
    all_encounters+=ami_enc;all_nodes+=ami_nodes;total_choices+=ami_choices
    if len(all_encounters)!=len(set(all_encounters)):errors.append({'error':'duplicate_encounter_id'})
    if len(all_nodes)!=len(set(all_nodes)):errors.append({'error':'duplicate_node_id'})
    extension=read(OUT/'CONSULTED-CASES-EXTENSIONS-INDEX.json');ami=read(OUT/'AMI-01-31-COVERAGE.json')
    extra_index=read(OUT/'ADDITIONAL-68-INDEX.json') if (OUT/'ADDITIONAL-68-INDEX.json').exists() else {'cases':[],'encounters':0,'paired_exchanges':0}
    extra_ids=[];extra_pair_ids=[]
    for item in extra_index['cases']:
        x=read(OUT/item['file']);base=read(OUT/(item['case_id']+'-PAIRED-DRAFT.json'))
        base_ids={e['encounter_id'] for e in base['encounters']}
        for s in x['sessions']:
            extra_ids.append(s['encounter_id'])
            if s['encounter_id'] not in base_ids:errors.append({'encounter':s['encounter_id'],'error':'extra_not_in_source_cards'})
            source=(ROOT/s['source']['path']).read_text(encoding='utf-8-sig')
            for nid in s['source']['node_ids']:
                if nid not in source:errors.append({'node':nid,'error':'extra_node_anchor_missing'})
            for pair in s['pairs']:
                extra_pair_ids.append(pair['pair_id'])
                if not pair['therapist'] or not pair['patient']:errors.append({'pair':pair['pair_id'],'error':'extra_pair_empty'})
        if {s['encounter_id']for s in x['sessions']}!=base_ids:errors.append({'case':item['case_id'],'error':'extra_card_coverage_mismatch'})
    if len(extra_ids)!=len(set(extra_ids)) or len(extra_pair_ids)!=len(set(extra_pair_ids)):errors.append({'error':'extra_duplicates'})
    report={'status':'structural_and_source_anchor_check_only_not_gameplay_or_clinical_validation','runtime_applied':False,'unique_encounter_templates':len(set(all_encounters)),'unique_decision_nodes':len(set(all_nodes)),'key_choice_reply_slots':total_choices,'case_count':len(cases)+1,'late_cases':cases,'amirreza':{'encounters':len(ami_enc),'nodes':len(ami_nodes),'choice_slots':ami_choices,'review':'AMI-01-31-REVIEW.md'},'additional_current_scene_pairs':ami['additional_current_scene_pairs']+sum(z['additional_pairs']for z in extension)+extra_index['paired_exchanges'],'encounter_flow_contracts_with_additional_current_work':ami['distinct_session_arcs']+sum(z['encounters']for z in extension)+extra_index['encounters'],'additional_68_card_expansions':extra_index,'explicit_paired_state_variants':ami['explicit_variants']+sum(c['explicit_paired_variants']for c in cases),'administrative_nonattendance_events':3,'administrative_choice_feedback_pairs':27,'separate_imported_patch_proposals':78,'overlap_note':'78 imported proposals overlap this and other cases; they are not added to unique session/choice coverage. Additional scenes are proposed current dialogue, not extra attended sessions.','errors':errors,'limits':[
        'Every existing key-choice slot is paired or explicitly conditional; this is not a claim that three core nodes constitute a complete 45-minute clinical session.',
        'All 131 templates now have supplemental current work and flow placement. The added 68 each have two case/session-specific pairs linked to exploration, core decisions and one shared closing. This does not exhaust every optional topic or guarantee 45 minutes of clinical work.',
        'Some R226 state overrides are preserved as required source layers rather than exhaustively expanded into every possible dialogue path. Actual-ledger bindings and timing are not implemented or playtested.',
        'Unasked diagnostic, medical and safety fields remain unknown; the limited core dialogue cannot replace the complete assessment panels or independently validate diagnosis.',
        'New current-scene examples and all therapy/supervision draft content still need independent clinical review. Methods, doses, safety effects and original source durations are not re-approved or silently normalized by this writing pass.',
        'No runtime, prior canonical document or read-only knowledge-base file was changed by this package. All twelve chapters and all 25 patients are coordinated by the parent package; these nine cases are not the whole game.'
    ]}
    write('DIALOGUE-PACKAGE-COVERAGE.json',report)
    lines=['# بسته بازنویسی گفت‌وگو — دور ۲۳۹','','**وضعیت: پیش‌نویس قابل بازبینی؛ هنوز وارد بازی نشده است. تأیید علمی مستقل محسوب نمی‌شود.**','','این بخش، ۹ پرونده واگذارشده را پوشش می‌دهد: امیررضا و هشت پرونده تازه فصل‌های بعد. متن قبل، منبع، پاسخ متناظر و شرط ورود نگهداری شده‌اند. پیشنهادهای دیپ‌سیک با سابقه واقعی و معنای آموزشی گزینه تطبیق داده شدند؛ تغییر داستان گذشته، رضایت، نتیجه درمان یا دریافت درمان از روی حدس وارد نشده است.','','| پرونده | کارت دیدار | گره تصمیم | گزینه/پاسخ | مرور |','|---|---:|---:|---:|---|',f'| امیررضا | {len(ami_enc)} | {len(ami_nodes)} | {ami_choices} | [متن مرور](AMI-01-31-REVIEW.md) |']
    names={'P5-NEW-01':'کیارش','P5-NEW-02':'لاله','P6-NEW-01':'نازنین','P6-NEW-02':'بهرام','P7-NEW-01':'سروش','P8-NEW-01':'مهسا','P10-NEW-01':'پویان','P11-NEW-01':'الهام'}
    for c in cases:lines.append(f'| {names[c["case_id"]]} | {c["encounters"]} | {c["nodes"]} | {c["choice_slots"]} | [متن مرور]({c["review"]}) · [متن ساخت‌یافته]({c["structured_draft"]}) |')
    lines += ['',f'جمع: **{report["unique_encounter_templates"]} کارت، {report["unique_decision_nodes"]} گره و {total_choices} جایگاه گزینه/پاسخ**. شمار جایگاه‌ها شامل متن‌های معتبرِ حفظ‌شده هم هست؛ همه آن‌ها بازنویسی تازه نیستند. {report["explicit_paired_state_variants"]} پاسخ مشروط و {report["additional_current_scene_pairs"]} جفت گفت‌وگوی تکمیلی جدا ثبت شده‌اند. این‌ها تعداد جلسات دریافت‌شده یا مقدار درمان نیستند.','','- [۷۸ پیشنهاد واردشده و اصلاحاتشان](CORRECTED-78-PATCHES.md): جدا و دارای هم‌پوشانی با پرونده‌ها؛ به شمار بالا اضافه نشده‌اند.','- [تکمیل ۶۸ کارت باقی‌مانده](ADDITIONAL-68-INDEX.json): ۱۳۶ تبادل اختصاصی، همراه شرط ورود و پیوند به جمع‌بندی؛ در متن مرور همان پرونده‌ها هم آمده‌اند.','- [سه رویداد عدم حضور الهام](P11-ELHAM-NONATTENDANCE-DRAFT.json): ۲۷ گزینه/بازخورد آموزشی، بدون ساختن پاسخ از مراجع غایب.','- [داوری پیشنهادهای امیررضا](DEEPSEEK-02-ADJUDICATION.json)، [داوری پیشنهادهای پویان/مهسا/الهام](DEEPSEEK-04-CELL-DISPOSITIONS.json)، [داوری پنج پرونده دیگر](DEEPSEEK-05-ADJUDICATION.json).','- [پوشش و کنترل ساختاری](DIALOGUE-PACKAGE-COVERAGE.json): مطابقت شناسه‌ها، جفت‌بودن متن‌ها و یافتن متن پیشین در منبع؛ معادل آزمون بازی یا تأیید بالینی نیست.','','## مرز کار انجام‌شده','','اکنون هر ۱۳۱ کارت، علاوه بر تصمیم‌های اصلی، گفت‌وگوی تکمیلی داخل جلسه و محل قرارگرفتن آن در مسیر آغاز، بررسی، کار و جمع‌بندی دارد. برای ۶۸ کارتِ باقی‌مانده، دو تبادل اختصاصی به هر دیدار افزوده شد؛ مانند فرقِ آمادگی کاری و وارسی ظاهر در کیارش، سازگارکردن برنامه با مراقبت از مادر در لاله، مسئولیت واقعی در برابر اطمینان‌خواهی در نازنین، معنای حمایت در سوگ بهرام و تداوم ارتباط تیم برای سروش. این گسترش، تضمین تکمیل همه موضوعات اختیاری یا کار بالینی ۴۵دقیقه‌ای نیست.','','شرط‌های قدیمی شاخه‌ها حفظ شده‌اند؛ اتصال همه آن‌ها به دفتر واقعی پیشرفت بازیکن و آزمون همه مسیرها هنوز اجرا نشده است. برخی داده‌های لازم ارزیابی همچنان سؤال/پاسخ تکمیلی می‌خواهند و نباید «نپرسیده» را «علامت ندارد» ثبت کرد. مثال‌های جدید داخل جلسه صریحاً پیشنهادی‌اند و سابقه قبلی محسوب نمی‌شوند.','','بازبینی علمی روش، مدت/مقدار درمان و مسیر ایمنی جدا می‌ماند. تفاوت مدت‌های قدیمی با نمایش ۴۵ دقیقه با ویرایش ادبی حل نمی‌شود. سوپرویژن باید انتخاب واقعی، پاسخ همان شاخه، دلیل و پیشنهاد بهتر را نشان دهد و یادداشت هر پرونده در همان پرونده ثبت شود؛ این بسته هنوز پیاده‌سازی آن نیست.','','این محدودیت‌ها مربوط به همین بخش ۹پرونده‌ای است. فهرست کل ۱۲ فصل و ۲۵ پرونده در بسته اصلی دور ۲۳۹ جمع‌بندی می‌شود.']
    (OUT/'README.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
    return report

if __name__=='__main__':
    outreach()
    for p in sorted(OUT.glob('P*-PAIRED-DRAFT.json')):render_case(p)
    r=validate_and_index()
    print(json.dumps({k:r[k] for k in ['unique_encounter_templates','unique_decision_nodes','key_choice_reply_slots','additional_current_scene_pairs','encounter_flow_contracts_with_additional_current_work','explicit_paired_state_variants','errors']},ensure_ascii=False))
