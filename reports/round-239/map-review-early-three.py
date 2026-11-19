from pathlib import Path
import json,hashlib,collections,sys
sys.stdout.reconfigure(encoding='utf8');R=Path.cwd();D=R/'docs/content-revision/round-239';O=D/'longitudinal/rewrites';O.mkdir(exist_ok=True)
loaded={n:json.loads((D/f'current-text/chapter-{n:02}.json').read_text(encoding='utf8')) for n in range(1,5)}
byid=collections.defaultdict(list)
for n in range(1,4):
 for i,e in enumerate(loaded[n]['encounters']):
  if e['client'] in ['آرش','روژان','فرهاد']:byid[e.get('id',e.get('key'))].append({'chapter':n,'pointer':f'/encounters/{i}','record':e})
for i,c in enumerate(loaded[4]['cases']):
 if c['data']['displayName'] not in ['آرش','روژان','فرهاد']:continue
 for j,e in enumerate(c['data']['sessions']):byid[e['id']].append({'chapter':4,'pointer':f'/cases/{i}/data/sessions/{j}','record':e})
assert len(byid)==39
patches=[]
def patch(enc,node,field,after,reason,subfield=None):
 hits=[]
 for v in byid[enc]:
  seq=v['record'].get('nodes',v['record'].get('turns',[]))
  for j,t in enumerate(seq):
   if t['id']!=node:continue
   if subfield:
    ix=next((k for k,c in enumerate(t.get('choices',[])) if c.get('preferred') or c.get('quality')=='appropriate'),None)
    if ix is None:continue
    before=t['choices'][ix][subfield];pointer=v['pointer']+('/nodes/' if 'nodes' in v['record'] else '/turns/')+str(j)+f'/choices/{ix}/{subfield}'
   else:before=t[field];pointer=v['pointer']+('/nodes/' if 'nodes' in v['record'] else '/turns/')+str(j)+'/'+field
   hits.append({'source':f'docs/content-revision/round-239/current-text/chapter-{v["chapter"]:02}.json','pointer':pointer,'path':v['record'].get('path'),'authoring_context':v['record'].get('authoringContext'),'before':before})
 assert hits,(enc,node,field,subfield)
 patches.append({'change_id':f'EARLY-THREE-{len(patches)+1:03}','encounter_id':enc,'node_id':node,'field':subfield or field,'before_variants':hits,'after':after,'reason':reason,'apply_rule':'Exact source text and clinical revision must still match. Apply only to this field in a compatible variant; do not overwrite differing conditional response, frozen history or score/gate/effects.','supervision_prompt':reason,'method_dose_safety_change':False})
patch('P1-ARA-01','R233-A03',None,'اول بیشتر دلم برایش تنگ می‌شد؛ در این شش هفته خواب و کارم هم سخت‌تر شده.','همان زمان‌بندی سه ماه پس از فقدان و شش هفته افت حفظ شود؛ مراجع به زبان انسانی از تجربه می‌گوید و تشخیص افتراقی را به جای درمانگر اعلام نمی‌کند.','response')
patch('P1-ARA-01','R233-A10',None,'بله؛ هم دلم برای پدرم تنگ است، هم می‌خواهم بفهمم چرا خواب و کارهای روزمره‌ام این‌قدر سخت شده.','پاسخ به جمع‌بندی با تجربه مراجع هماهنگ شود؛ از جمله بالینی «سوگ یا افت کارکرد نادیده گرفته نشود» به گفتار طبیعی می‌رویم.','response')
patch('P2-W1-ARA-01','R233-ARA3-K3','clientLine','می‌خواهم کمتر از همسرم و خانواده فاصله بگیرم، حتی اگر دلتنگم.','وجود فرزند در اطلاعات تأییدشده این پرونده روشن نیست. جمله نباید برای آرش فرزند قطعی بسازد؛ همسر و خانواده قبلاً شناخته شده‌اند.')
patch('P2-W2-ARA-02','R233-ARA4-CONTEXT',None,'وقتی صبح می‌گویید «باز یک روز بدون پدرم»، چه احساسی می‌آید و بعد معمولاً چه می‌کنید؟','گزینه فعلی درباره جمله «اگر کامل نتوانم فایده ندارد» سؤال می‌کند که در cue این گره گفته نشده. سؤال به همان صبح و معنای فقدان برگردد.','text')
patch('P2-W2-ARA-02','R233-ARA4-CONTEXT',None,'دلم می‌گیرد و شروع روز سخت‌تر می‌شود. بعضی وقت‌ها همان‌جا می‌مانم و بعد از عقب‌افتادن کارها خودم را سرزنش می‌کنم.','پاسخ با سؤال جدید درباره احساس و رفتار صبح هماهنگ است؛ روایت جاریِ پیشنهادی است و نتیجه تکلیف گذشته یا تشخیص تازه نمی‌سازد.','response')
patch('P2-W2-ARA-02','R233-ARA4-K3',None,'از یک صبح مشخص بگویید؛ خستگی بعد از خواب سبک چه نقشی داشت و چه فکری شروع‌کردن را سخت‌تر کرد؟','cue درباره خواب سبک و بیرون‌آمدن از تخت است؛ سؤال نباید ناگهان به کار نامشخص کنارگذاشته‌شده بپرد. خواب و خودسرزنشی را بدون یکسان‌گرفتن بررسی کند.','text')
patch('P2-W2-ARA-02','R233-ARA4-K3',None,'خسته بیدار شدم و بعد گفتم باز نمی‌توانی روزت را شروع کنی. خستگی بود، ولی آن حرف هم باعث شد بیشتر همان‌جا بمانم.','پاسخ پیشنهادی به همان نمونه صبح برمی‌گردد؛ اثر خواب از فکر خودسرزنشگر جداست و توصیه تازه خواب یا دارو اضافه نمی‌شود.','response')
patch('ARA8','ARA8-09',None,'ممنون که گفتید توضیح‌ها گاهی زیاد بوده. کدام بخش گیج‌کننده شد؟ برای ادامه یک هدف روشن را نگه می‌داریم و پیش از رفتن می‌خواهم با زبان خودتان بگویید قرارمان چیست.','مراجع درباره رابطه و زیادبودن توضیح‌ها بازخورد داده است؛ قبل از اعلام برنامه باید همان بازخورد شنیده و روشن شود.','text')
patch('ARA8','ARA8-09',None,'وقتی چند کار با هم گفته می‌شود نمی‌دانم از کدام شروع کنم. اگر همان هدف خواب و شروع روز روشن باشد، بهتر می‌توانم درباره‌اش حرف بزنم.','پاسخ به سؤال ترمیم ارتباط مربوط است و هدف موجود خواب/شروع روز را حفظ می‌کند.','response')
patch('P2-W1-ROZ-01','R233-ROZ1-TEACH',None,'برای اینکه ببینیم توضیحم روشن بوده، با یک مثال بگویید از آن موقعیت چه چیزهایی را برای دیدار بعد نگه می‌دارید؟','درخواست بازگویی برنامه باید قابل فهم باشد؛ واژه «چه داده‌ای» برای گفتار درمانگر طبیعی نیست.','text')
patch('P2-W1-ROZ-01','R233-ROZ1-TEACH',None,'می‌نویسم کجا می‌خواستم حرف بزنم، از چه چیزی ترسیدم، چه کردم و واقعاً چه پاسخی دیدم؛ اگر چیزی را ندانم حدس نمی‌زنم.','بازگویی روشنِ همان برنامه موجود، نه آموزش اصطلاحات پرونده‌نویسی به مراجع.','response')
patch('P2-W2-ROZ-02','R233-ROZ2-CONTEXT',None,'وقتی مکث را دوباره در ذهن مرور می‌کنید، اطلاعات تازه‌ای از واکنش دیگران پیدا می‌شود یا بیشتر دنبال ایراد حرف خودتان می‌گردید؟','فرمولاسیون را به‌صورت قطعی به مراجع تحمیل نکن؛ سؤال مرتبط، پاسخ موجود درباره نبود اطلاعات تازه را قابل فهم می‌کند.','text')
patch('P2-W2-FAR-01','R233-FAR1-TEACH',None,'با زبان خودتان بگویید تا دیدار بعد چه کاری را پذیرفته‌اید و اگر علامت تازه، شدید یا متفاوتی پیدا شد چه می‌کنید؟','بازگویی برنامه و مسیر پزشکی حفظ می‌شود؛ عبارت انتزاعی «چه نتیجه‌ای هنوز معلوم نیست» حذف می‌شود، نه منطق ایمنی.','text')
patch('P2-W2-FAR-01','R233-FAR1-TEACH',None,'یک اتفاق واقعی را کوتاه می‌نویسم و اطلاعات درمانگاه و دارو را می‌آورم. قرار نیست خودم تپش ایجاد کنم یا دارو را عوض کنم. اگر علامت تازه، شدید یا متفاوتی پیش آمد، برای کمک پزشکی منتظر جلسه بعد نمی‌مانم.','همان اقدامات و ممنوعیت‌های منبع حفظ‌اند؛ تکرار لفظ‌به‌لفظ پاسخ CONSENT کوتاه‌تر و طبیعی‌تر می‌شود.','response')
(O/'EARLY-EXACT-PATCHES.json').write_text(json.dumps({'revision':'r239','status':'proposed_exact_editorial_changes_not_applied','protected':['method','dose','safety','actual historical evidence','choice effects'],'patches':patches},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
FOCUS={
'P1-ARA-01':'علت مراجعه، فقدان و زمان افت کارکرد؛ ارزیابی قبل از نام‌گذاری و روشن‌کردن خواسته آرش.',
'P1-ARA-02':'بررسی تجربه هفته با خواب و کار؛ تفکیک کمک رفتار از وعده حذف سوگ و برنامه قابل بازبینی.',
'P2-W1-ARA-01':'معنای خوش‌بودن و وفاداری به پدر؛ کناره‌گیری و یک حضور انتخابی با خانواده، نه درمان کامل سوگ.',
'P2-W2-ARA-02':'تجربه واقعی یا مانع قدم قبلی؛ خودسرزنشی و خواب/صبح؛ اصلاح دو گره ناسازگار با cue.',
'P2-W4-ARA-03':'مرور دو هفته، تغییر مختلط و نیاز خواب/تمرکز؛ ادامه هدفمند با مرور تماس هشتم، نه پایان از پیش.',
'ARA6':'خاطره و معنای احساس گناه؛ رابطه کناره‌گیری با خواب و شروع روز؛ یک برنامه پذیرفته‌شده با مانع مشخص.',
'ARA7':'دانسته‌های آن زمان در برابر قضاوت با دانسته‌های امروز؛ کمک‌خواستن محدود و پاسخ واقعی همسر.',
'ARA8':'تغییر طولی و نیاز باقی؛ تمرین درخواست با نه‌شنیدن فرضی، نه جعل پاسخ واقعی همسر؛ شنیدن نقد روش درمانگر.',
'P4-W1-ARA-09':'شروع طبیعی R237 حفظ؛ صبح مشخص، معنای سرباربودن، درخواست حمایت و خواب؛ پیش از پایان برنامه واقعی را روشن کند.',
'P4-W3-ARA-10':'اندوه باقی با شکست درمان یکی نیست؛ هدف باقی و انتخاب ادامه/فاصله/پایان با شواهد و نظر آرش.',
'P4-ARA-ACTIVE-D28':'فقط در شاخه ادامه فعال؛ احساس گناه از آسودگی و امکان رابطه معنادار با حفظ یاد پدر.',
'P4-ARA-ACTIVE-D42':'فقط در ادامه واقعی؛ مرزبندی نیاز و توان در خانواده، بدون تضمین واکنش طرف مقابل.',
'P4-ARA-ACTIVE-D55':'مرور تغییر قابل مشاهده و نیاز باقی؛ ادامه فصل پنجم از موعد واقعی، نه شروع دوباره شرح حال.',
'P2-W1-ROZ-01':'علت مراجعه و موقعیت‌های ترس از قضاوت؛ گستره، شروع، اثر بر کار، سابقه و هدف قبل از تمرین.',
'P2-W2-ROZ-02':'توجه به خود، آماده‌سازی افراطی و مرور پس از موقعیت؛ حمایت عادی کاری حفظ شود.',
'P2-W3-ROZ-03':'اندازه پله، پیش‌بینی مشخص و رضایت؛ پاسخ واقعی/حدس جدا، نتیجه آزمایش از انتخاب درست بازیکن تولید نشود.',
'ROZ4':'حال هفته و اثر مرور ذهنی؛ هدف مشارکت همراه کاهش فشار، نه بی‌اهمیت‌شمردن اضطراب.',
'ROZ5':'نقش متن کامل و بازبینی پس از گفت‌وگو؛ خطای واقعی محدود اصلاح شود، نه اطمینان‌گرفتن از همه.',
'ROZ6':'گفت‌وگو با مدیر و پاسخ مسئولانه به ندانستن؛ روایت تازه از جلسه واقعی، نه تکرار گزارش قبلی.',
'ROZ7':'مرور مهارت و هدف فرد کمترآشنا؛ تمرین مخالفت فرضی از مخالفت واقعی جدا بماند.',
'P4-W1-ROZ-08':'شروع عمومی R237 سپس موضوع مکث؛ اضطراب و محدودیت هر دو سنجیده شوند و پیوند به ROZ7 محفوظ بماند.',
'P4-W2-ROZ-09':'آمادگی عادی در برابر پنهان‌کردن اضطراب؛ تمرین محدود فقط پس از رضایت و گزارش نتیجه فقط پس از اجرا.',
'P4-W3-ROZ-10':'نقد کاری مشخص در برابر قضاوت درباره کل خود؛ رفتار تحقیرآمیز واقعی صرفاً حساسیت مراجع نامیده نشود.',
'P4-W5-ROZ-11':'تفاوت جلسه دو تیم و آشنایی مخاطب؛ سؤال کاری ضروری، لغو موقعیت با عدم همکاری یکی نیست.',
'P4-W7-ROZ-12':'ندانستن مسئولانه و مشارکت؛ باور جواب کامل و نیاز باقی؛ پل روز۱ فصل۵ در شاخه مربوط.',
'P2-W2-FAR-01':'شروع ده هفته پیش و رخداد مترو، حملات و اجتناب؛ بررسی پزشکی زمان‌مند؛ PTSD فرض نشود.',
'P2-W3-FAR-02':'خبر واقعی نامه و چرخه پانیک؛ مجوز قدیمی برای همیشه تعمیم داده نشود، نتیجه پزشکی جعل نشود.',
'P2-W4-FAR-03':'هدف رفت‌وآمد و شروط انتخاب قدم؛ برنامه مشترک بدون مؤلفه درون‌بدنی تألیف‌نشده.',
'FAR4':'آخرین داده جسمی و هدف مسیر شرکت؛ تمرین فقط با شرایط و رضایت منبع موجود.',
'FAR5':'نتیجه واقعی اولین قدم و نقش وارسی اطمینان‌جویانه؛ مراقبت لازم پزشکی با وارسی اضافه یکی نیست.',
'FAR6':'رخداد صف بانک و علامت متفاوت؛ مسیر جسمی محفوظ و گفت‌وگوی شناختی مجاز، بدون جبران تنبیهی.',
'FAR7':'آرامش پس از خروج علت پزشکی یا خطر قطعی را ثابت نمی‌کند؛ هدف رفت‌وآمد و پیگیری جسمی ادامه دارد.',
'P4-W1-FAR-08':'انتظار پاسخ با توقف همه گفت‌وگوها یکی نیست؛ حس، برداشت و خروج در موقعیت آشنا جدا شوند.',
'P4-W2-FAR-09':'همراهی واقعی در برابر قول‌گرفتن مکرر؛ هیچ کمک ضروری حذف نشود.',
'P4-W4-FAR-10':'روز کم‌خواب و سختی استفاده از مهارت؛ یک رخداد کل یادگیری را صفر نمی‌کند و علامت تازه جداست.',
'P4-W5-FAR-11':'نیاز و مانع باقی؛ ادامه هفتگی/دو هفته‌ای با دلیل و موعد؛ حمایت با تضمین ناممکن یکی نیست.',
'P4-FAR-FOLLOWUP-W6':'تماس شرطی؛ مانع یک پله و جابه‌جایی اطمینان‌خواهی، نه تکرار شماره جلسه.',
'P4-FAR-FOLLOWUP-W7':'تماس شرطی؛ تفاوت تکرار سازنده و باقی‌ماندن مانع؛ نیاز به بررسی روش حفظ شود.',
'P4-FAR-FOLLOWUP-W8':'تماس شرطی؛ پل روز۲ فصل۵ و شمار تماس واقعی؛ دوز یا علت جسمی از نام جلسه ساخته نشود.'}
assert set(FOCUS)==set(byid),(set(FOCUS)-set(byid),set(byid)-set(FOCUS))
rows=[]
for enc,vs in byid.items():
 nodeids=[];refs=[]
 for v in vs:
  e=v['record'];seq=e.get('nodes',e.get('turns',[]));nodeids.extend(t['id'] for t in seq)
  refs.append({'source':f'docs/content-revision/round-239/current-text/chapter-{v["chapter"]:02}.json','pointer':v['pointer'],'path':e.get('path'),'authoring_context':e.get('authoringContext'),'sha256':hashlib.sha256(json.dumps(e,ensure_ascii=False,sort_keys=True).encode()).hexdigest()})
 patched=[p for p in patches if p['encounter_id']==enc];pn={p['node_id'] for p in patched}
 rows.append({'encounter_id':enc,'chapter':vs[0]['chapter'],'continuity_and_dialogue_review':FOCUS[enc],'current_source_variants':refs,'retained_node_ids':sorted(set(nodeids)-pn),'targeted_patch_node_ids':sorted(pn),'exact_patch_ids':[p['change_id'] for p in patched],'retention_disposition':'retain current R233/R237 content and original branch effects unless exact patch listed; retain is an editorial recommendation, not independent clinical validation or exhaustive path execution','boundary_contract':{'before':'Read this case latest actually completed contact, accepted plan and case-specific supervision; broad current update before task inquiry. New arrivals get reason-for-referral/intake sequence.','during':'Respect existing five task-state variants; proposed, accepted, performed and resulting effect remain distinct. No loop to first question after closure.','after':'Shared clinical summary, patient correction, actual agreed next step or refusal, safety/medical boundaries, actual due or named pending coordination; no phantom next-week promise.','notes':'Summary/formulation/need/plan and patient-specific supervisor note; do not paste transcript into clinical chart.','supervision':'Use exact rendered question, selected option and actual reply; explain specific error and better response. If no error, explain appropriate decision and remaining uncertainty.'},'review_limit':'Current export includes preferred/weak paths and known entry variants, not every possible combination. No clinical validation claim.'})
(O/'EARLY-CONTINUITY-REVIEW.json').write_text(json.dumps({'revision':'r239','scope':'39 early encounters across Arash/Rozhan/Farhad','status':'source-linked editorial review and retention decisions; not executed all-branch validation','encounters':rows},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
future=[]
for k in ['ARA','ROZ','FAR']:future.extend(json.loads((O/(k+'-FUTURE-DIALOGUE.json')).read_text(encoding='utf8'))['encounters'])
allids={x['encounter_id'] for x in rows}|{x['encounter_id'] for x in future};assert len(allids)==60
out={'revision':'r239','status':'authoring package; runtime unchanged','coverage':{'cases':3,'all_encounter_cards':60,'current_early_retention_or_targeted_revision':39,'later_rewritten_cards':21,'exact_early_field_patches':len(patches),'later_original_choice_nodes':63,'later_choice_reply_pairs':189,'later_supplementary_exchanges':126},'limitations':['No all-combination rendered path test','Later drafts still require active-state integration and independent clinical review','Retention is not automatic clinical approval','Longitudinal cards are conditional, not 60 delivered therapy sessions'],'early_file':'EARLY-CONTINUITY-REVIEW.json','exact_patches_file':'EARLY-EXACT-PATCHES.json','later_files':['ARA-FUTURE-DIALOGUE.json','ROZ-FUTURE-DIALOGUE.json','FAR-FUTURE-DIALOGUE.json'],'encounter_ids':sorted(allids)}
(O/'THREE-CASE-COVERAGE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print(json.dumps(out['coverage']))
