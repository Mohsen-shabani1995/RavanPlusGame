import json,re,hashlib
from pathlib import Path
O=Path(__file__).resolve().parent; B=O.parent
helper=(O/'build_targeted_rewrites.py').read_text(encoding='utf-8').split('# OCD:')[0]
helper=helper.replace("IDS=['P3-REF-01','P3-NEW-01','CASE-P2-03-SHIVA']","IDS=['P3-REF-02','P3-NEW-02']").replace("R239-SCI-","R239-PN-")
exec(helper)
PAR='P3-REF-02'; NEG='P3-NEW-02'
def e(case,enc,node,before,after,issue='تبدیل گفتار اداری/مبهم به گفت‌وگوی روشن و مرتبط با همین مراجع.',sup='سؤال و انتخاب واقعی بازیکن همراه پاسخ همان شاخه مرور شود؛ توصیه مناسب به هدف همین تماس وصل شود، نه به تشخیص یا نتیجه فرضی.',guard='همان ورود، نقش گزینه و منطق فعلی؛ بدون تغییر روش، دوز، ایمنی یا تاریخچه واقعی.'):
 edit(case,enc,node,before,after,issue,sup,guard)
# Correct a real task-history mismatch. PAR3 agreed only one family-visit decision example.
enc='P4-W2-PAR-06'
replacements=[
('درباره تصویر حادثه و چیزهایی که همان لحظه می‌دانستید چه تجربه‌ای داشتید؟ یک نمونه از همین فاصله را برایم بگویید.','قرار قبلی آوردن یک نمونه از تصمیم دیدار خانواده بود. در همان موقعیت چه فکری درباره مسئولیتتان آمد و بعد چه کردید؟'),
('وقتی آن صدا آمد یادآوریِ همان لحظه را به کار بردم؛ حس تقصیرم کاملاً نرفت.','وقتی به دیدار خانواده فکر کردم، باز نگران شدم نتوانم از همراهم مراقبت کنم؛ همین فکر را برای گفت‌وگوی امروز نگه داشتم.'),
('درباره تصویر حادثه و چیزهایی که همان لحظه می‌دانستید، کدام قسمت را امتحان کردید و ادامه‌اش کجا سخت شد؟','از همان نمونه تصمیم دیدار خانواده چه بخشی را توانستید نگه دارید و کدام قسمت هنوز روشن نیست؟'),
('یک بار شروع کردم همان مقایسه را به یاد بیاورم، اما با آمدن تصویر مکث کردم و ادامه ندادم.','یادم مانده موقع فکرکردن به رفتن چه ترسی داشتم؛ بعدش را نتوانستم مرتب بنویسم. می‌توانم همین بخش را تعریف کنم.'),
('گفته بودیم روی تصویر حادثه و چیزهایی که همان لحظه می‌دانستید کار کنیم. چه چیزی باعث شد این بار نتوانید امتحانش کنید؟','برای آوردن همان یک نمونه از تصمیم دیدار خانواده چه مانعی پیش آمد؟ لازم نبود برای این کار رانندگی یا حادثه را بازگویی کنید.'),
('این فاصله آن یادآوری را امتحان نکردم؛ از برگشتن تصویر می‌ترسیدم.','نمونه‌ای آماده نکردم؛ می‌ترسیدم با نوشتن، دوباره در خاطره بمانم.'),
('درباره تصویر حادثه و چیزهایی که همان لحظه می‌دانستید صحبت کرده بودیم، اما برای انجامش هنوز به توافق نرسیده بودیم. تردیدتان بیشتر درباره کدام بخش بود؟','برای آوردن نمونه بین دو دیدار هنوز توافق نکرده بودیم. چه چیزی درباره نوشتن یا گفتن آن نگران‌تان می‌کرد؟'),
('هنوز درباره انجام آن مقایسه بیرون جلسه موافق نشده بودم؛ می‌خواهم اول ترسم را بگویم.','هنوز برای آوردن آن نمونه تصمیم نگرفته بودم؛ اول می‌خواهم بگویم چه چیزی در نوشتن می‌ترساندم.'),
('پیش از برنامه تازه، یادداشت جلسه قبل درباره تصویر حادثه و چیزهایی که همان لحظه می‌دانستید را با هم نگاه کنیم. چه بخشی را یادتان هست که خودتان پذیرفته بودید؟','یادداشت قبلی درباره یک نمونه از تصمیم دیدار خانواده است. روشن کنیم چه چیزی را پذیرفتید؛ بعد تجربه این فاصله را می‌شنوم.'),
('موضوع تصویر حادثه و چیزهایی که همان لحظه می‌دانستید یادم هست، ولی نمی‌خواهم چیزی را که دقیق یادم نیست انجام‌شده بگویم؛ اول همان قرار را روشن کنیم.','موضوع دیدار خانواده یادم هست؛ بیایید اول روشن کنیم از من چه خواسته شده بود، بعد می‌گویم این فاصله چه گذشت.'),
('درباره تصویر حادثه و اطلاعات همان لحظه صحبت کردیم. قرار بیرون جلسه را با هم نگاه کنیم؛ کدام بخشش برایتان روشن مانده؟','درباره تصمیم دیدار خانواده صحبت کرده بودیم. پیش از گفت‌وگوی امروز، قرار ثبت‌شده را با هم روشن کنیم؛ چه چیزی در خاطرتان مانده؟'),
('یادم هست فرقِ دانسته‌های آن روز و امروز مهم بود؛ اما نمی‌خواهم درباره تمرین چیزی را حدس بزنم.','موضوع دیدار خانواده یادم هست؛ دوست دارم اول قرارمان روشن شود، بعد از تجربه این فاصله بگویم.')]
for before,after in replacements:e(PAR,enc,'ENTRY-FAMILY-CONTINUITY',before,after,'قرار خروج PAR3 نمونه تصمیم خانواده بود؛ تمرین بیرونیِ مقایسه خاطره نباید به گذشته افزوده شود.','گفتن نمونه با اجرای درمان خاطره یا رفتن به دیدار یکسان نیست؛ شاخه انجام/بخشی/انجام‌نشده/نپذیرفته/نامعلوم از سابقه واقعی انتخاب شود.','ورود فعلی پس از PAR3؛ در هر entryVariant فقط شرط موجود خودش. پاسخ‌های نمونه جزئیات همین صحنه‌اند؛ نتیجه درمان یا دوز ایجاد نمی‌کنند.')
e(PAR,'PAR2','PAR2-08-a','صورت‌بندی را کامل‌تر می‌کنیم و درباره روش متمرکز بر تروما، اجزا و زمانش تصمیم می‌گیریم. قبل از کار روی خاطره، برنامه را در سوپرویژن مرور می‌کنم و با شما توضیح می‌دهم.','با هم روشن‌تر می‌کنیم یادآورها، فکرها و عقب‌انداختن رفت‌وآمد چطور به هم وصل‌اند. بعد توضیح می‌دهم درمان متمرکز بر تروما چه بخش‌هایی دارد. پیش از کار روی خاطره، برنامه را با دکتر شعبانی مرور می‌کنم و درباره روش و زمانش با شما تصمیم می‌گیریم.')
e(PAR,'PAR3','PAR3-R230-01-b-reply','بعضی وقت‌ها می‌فهمم یاد حادثه افتاده‌ام، اما ترسِ رفتن هنوز هست. نمی‌دانم چطور بیشتر انجامش بدهم.','گاهی متوجه می‌شوم یاد حادثه افتاده‌ام، اما ترسِ رفتن هنوز هست. وقتی می‌گویید «بیشتر انجام دهید»، نمی‌فهمم دقیقاً کدام کار را می‌گویید.','واکنش به گزینه نامناسب نباید اجرای تکلیف توافق‌نشده را تأیید کند.','خطای بازیکن توقع پیشرفت و توصیه تکرار بدون فهم مانع است؛ پاسخ، انجام تمرین قبلی را ثابت نمی‌کند.')
e(PAR,'P4-W4-PAR-08','E02-UNKNOWN','درباره رفت‌وآمد حرف زدیم؛ حد دقیق آن قسمت از مسیر را که برای تمرین انتخاب کردیم خوب یادم نیست.','درباره رفت‌وآمد حرف زدیم؛ می‌خواهم اول روشن کنیم چه چیزی قرار بود امتحان کنم.','شاخه unknown نباید انتخاب قطعی مسیر را فرض کند.')
e(PAR,'P4-W4-PAR-08','D04-B-reply','از اینکه حس دیرتر تغییر می‌کند خجالت می‌کشم.','خودم هم از اینکه هنوز این حس را دارم ناراحتم؛ وقتی می‌گویید مقاومت می‌کنم، گفتنش برایم سخت‌تر می‌شود.')
e(PAR,'P4-W4-PAR-08','D05-B-reply','غم لزوماً همان مشکل قبلی نیست.','هنوز برای اتفاقی که برای دوستم افتاد غمگینم؛ نمی‌خواهم وانمود کنم برایم مهم نیست.')
e(PAR,'P4-W4-PAR-08','D07-B-reply','هنوز درباره حال و نیازم حرف نزده‌ایم.','آمدن برایم سخت است، اما هنوز نگفتم که با دو هفته فاصله چطور کنار می‌آیم.')
e(PAR,'P4-W6-PAR-09','ENTRY-NOTDONE','کار مربوط به خاطره را انجام ندادم؛ آن دو شب بدخوابی همزمان با کار دیرهنگام بود.','آن قرار بین دو دیدار را انجام ندادم؛ آن دو شب بدخوابی همزمان با کار دیرهنگام بود.','آخرین تماس می‌تواند D30 یا08 باشد؛ کار روی خاطره بیرون جلسه از همه مسیرها نتیجه نمی‌شود.')
e(PAR,'P4-W6-PAR-09','ENTRY-NOTAGREED','برای کار بیرون جلسه روی خاطره توافق نکرده بودیم؛ می‌خواهم بدخوابی را جدا توضیح بدهم.','برای کاری که بیرون جلسه پیشنهاد شده بود هنوز توافق نکرده بودیم؛ می‌خواهم بدخوابی را جدا توضیح بدهم.')
e(PAR,'P4-W7-PAR-10','D06-C-reply','جزئیات توافق و تجربه هم لازم است.','می‌ترسم فقط اسم مشکلم بماند و دوباره مجبور شوم بگویم چه چیزهایی سخت بود و با چه کاری موافق بودم.')
e(PAR,'P5-W1-PAR-11','PAR11-N1-B','هم بازگشت به دیدار مهم است هم این تجربه باقی‌مانده. کیفیتش، محرک و اثرش را بررسی کنیم و بگوییم کدام بخش درمان هنوز انجام نشده.','رفتن به دیدار خانواده برایتان مهم بوده، ولی آن صدا هنوز شما را به حادثه برمی‌گرداند. در همان لحظه چه حس کردید و بعد چه شد؟ از همین تجربه می‌فهمیم کدام بخش هنوز کمک بیشتری می‌خواهد.')
e(PAR,'P5-W2-PAR-12','PAR12-N2-A','در محدوده روش و رضایت، بررسی کنیم چطور اطلاعات واقعاً موجودِ امروز را به همان معنای تهدیدکننده وصل کنیم؛ جمله‌ای تحمیلی یا واقعیت ساختگی لازم نیست.','اگر مایلید، در همان محدوده‌ای که توضیح دادیم، ببینیم هنگام یادآوری آن لحظه کدام اطلاعات واقعی امروز به فهمش کمک می‌کند. جمله را با واژه خودتان می‌سازیم؛ چیزی به خاطره اضافه نمی‌کنیم.','قواعد روش به زبان گفت‌وگو ترجمه شده؛ گیت پیش از اجرا همچنان لازم است.')
e(PAR,'P5-W2-PAR-12','PAR12-N3-B-reply','خوب است همین اندازه در پرونده بماند، نه اینکه کامل انجام شد.','ممنون که همین‌جا مکث می‌کنیم؛ می‌خواهم پیش از رفتن بدانم اگر بعداً سخت شد چه کنم.')
e(PAR,'P5-W3-PAR-13','PAR13-N1-A','هم انجام دیدار را می‌بینیم، هم خواب و اثر بعدش را. مدت، شدت، وضعیت روز بعد و نیاز به تغییر برنامه را بررسی کنیم.','رفتن به دیدار مهم است و بدخوابی را هم جدی می‌گیریم. آن شب چقدر طول کشید بخوابید، خواب چطور بود و فردایش چه اثری روی روزتان گذاشت؟ بعد ببینیم برنامه چه تغییری لازم دارد.')
e(PAR,'P5-W4-PAR-14','PAR14-N2-C','ارزیابی، حمایت، کار روی معنا، خاطره و بازگشت به فعالیت را جدا ثبت می‌کنیم؛ آنچه فقط برنامه بوده انجام‌شده نیست.','نه، همه دیدارها یک کار نبوده‌اند. جدا مرور می‌کنیم چه وقت مشکل را شناختیم، چه بخش‌هایی از درمان را انجام دادیم و چه کاری هنوز فقط در حد برنامه مانده؛ بعد درباره ادامه تصمیم می‌گیریم.')
# Negar remains a language-academy teacher, and uncertainty does not imply amnesia every week.
e(NEG,'P4-W3-NEG-03','E01','روزهایم بیشتر با مدرسه می‌گذرد.','روزهایم بیشتر با آموزشگاه می‌گذرد.','محل کار ثبت‌شده آموزشگاه زبان است، نه مدرسه.')
e(NEG,'P4-W4-NEG-04','E01','در خانه و مدرسه چه چیزهایی بیشتر درگیرتان کرد؟','در خانه و آموزشگاه چه چیزهایی بیشتر درگیرتان کرد؟','هماهنگی محل کار با پرونده.')
e(NEG,'P4-W3-NEG-03','D02-B-reply','تعداد را شاید بگویم؛ معنایش هم مهم است.','دقیق نشمردم؛ هر بار می‌ترسم رنگم نشانه بیمارشدن باشد.')
e(NEG,'P4-W3-NEG-03','D07-A','برای همان موقعیت کوتاه کلاس، بنویسید از چه اتفاقی می‌ترسیدید، با نگاه دوم چه کردید و چقدر توانستید حرف شاگرد را بشنوید. کدام قسمت را می‌خواهید روشن‌تر کنیم؟','برای همان موقعیت کوتاه کلاس، می‌خواهیم از ترس‌تان، نگاه دوم و برگشتن توجه به حرف شاگرد یادداشت برداریم. با زبان خودتان بگویید چه چیزی را نگه می‌دارید تا جلسه بعد با هم مرور کنیم؟','پاسخ فعلی بازگویی برنامه است، نه پاسخ به سؤال «کدام قسمت مبهم است؟».')
e(NEG,'P4-W4-NEG-04','D01-B-reply','آرامش کوتاه و برگشت تردید هم مهم است.','دقیق نمی‌دانم چند بار؛ وقتی جواب می‌دهد آرام می‌شوم، ولی کمی بعد باز دلم می‌خواهد بپرسم.')
e(NEG,'P4-W6-NEG-05','D01-B-reply','خود علامت تازه هنوز روشن نیست.','نگران شدم، ولی چیزی که می‌خواهم اول بگویم خود سرگیجه است؛ این بار برایم متفاوت بود.')
e(NEG,'P4-W6-NEG-05','D03-B-reply','ممکن است بعضی‌ها تکراری و فقط برای یقین باشد.','گاهی همان جواب قبلی را دوباره می‌خواهم. دوست دارم بدانم برای این سرگیجه چه پیگیری‌ای لازم است.')
e(NEG,'P4-W8-NEG-06','E02-UNKNOWN','دقیق یادم نیست کدام توصیه را قرار شد پیگیری کنم؛ می‌خواهم از نوشته خودم و آنچه یادتان هست روشنش کنیم.','می‌خواهم یادداشت مربوط به سرگیجه را با هم ببینیم تا روشن شود چه چیزی نیاز به پیگیری داشت و من تا کجا پیش رفتم.','ابهام سابقه را با یادداشت و گزارش جاری روشن کن؛ توصیه پزشک یا انجام پیگیری فرض نشود.')
e(NEG,'P4-W8-NEG-06','D06-A-reply','گاهی کمتر نگاه می‌کنم، ولی بعد از خواهرم می‌پرسم؛ از این قسمت هم بگویم.','گاهی کمتر نگاه می‌کنم، ولی بعد از خواهرم می‌پرسم؛ می‌خواهم همین قسمت را هم با هم ببینیم.')
e(NEG,'P5-W3-NEG-08','NEG8-N2-B-reply','این تصمیم من نبود.','این تصمیم را با من نگرفته‌اید؛ برای تماس با خواهرم رضایت نداده‌ام.')
e(NEG,'P6-W1-NEG-09','NEG9-N2-B-reply','من رضایت تماس نداده‌ام.','برای تماس با خواهرم رضایت نداده‌ام.')
# Explicitly authored paired current-scene language for compressed future tables.
table_packages=[]
def table(case,enc,stem,rows,focus,opening,closing,guard):
 encounter=next(x for x in inputs[case]['planned_encounters']if x['encounter_id']==enc)
 contexts=[x['context']for x in encounter['canonical_source_sections']]
 package={'case_id':case,'encounter_id':enc,'focus':focus,'opening':opening,'closing':closing,'guard':guard,'new_fictional_current_scene_detail':True,'not_historical_backfill':True,'method_dose_safety_unchanged':True,'choices':[]}
 for i,row in enumerate(rows,1):
  nid=f'{stem}-N{i}';source=next(line for c in contexts for line in c.splitlines()if re.match(r'^\|\s*'+re.escape(nid)+r'\s*\|',line))
  cells=[x.strip()for x in source.strip().strip('|').split('|')][1:4]
  for j,(therapist,reply)in enumerate(row):
   old=cells[j];tag=old.rsplit('/',1)[1].strip();new=f'«{therapist}» → «{reply}» /{tag}'
   e(case,enc,nid+'-'+'ABC'[j],old,new,'خلاصه اداری جدول به گفتار قابل‌نمایش و پاسخ اختصاصی همین صحنه تبدیل شد؛ نقش گزینه اصلی ثابت است.','بازخورد از همین انتخاب و پاسخ ساخته شود؛ برچسب خطا/کارکرد قبلی حفظ است. از پاسخ‌های تازه فقط ترجیح یا نگرانی همین تماس ثبت شود؛ نتیجه پزشکی، تحویل یا اجرای روش اختراع نشود.',guard)
   package['choices'].append({'node_id':nid,'choice':'ABC'[j],'source_cell':old,'therapist':therapist,'patient':reply,'original_effect':tag,'new_fictional_current_scene_detail':True})
 table_packages.append(package)
exec((O/'parisa_negar_late_tables.py').read_text(encoding='utf-8'))
assert not fail,fail
combined={}
for p in patches:
 cur=inputs[p['case_id']]
 for k in p['json_pointer'].split('/')[1:]:cur=cur[int(k)]if isinstance(cur,list)else cur[k.replace('~1','/').replace('~0','~')]
 assert cur==p['before']
 key=(p['input_file'],p['json_pointer'])
 if key not in combined:combined[key]={k:p[k]for k in ['case_id','encounter_id','input_file','json_pointer','before','after']};combined[key]['after']=p['before'];combined[key]['change_ids']=[]
 assert p['excerpt_before']in combined[key]['after'],p['change_id']
 combined[key]['after']=combined[key]['after'].replace(p['excerpt_before'],p['excerpt_after']);combined[key]['change_ids'].append(p['change_id'])
arcs=[]
for case,d in inputs.items():
 for x in d['planned_encounters']:
  package=next((p for p in table_packages if p['encounter_id']==x['encounter_id']),None)
  arcs.append({'case_id':case,'encounter_id':x['encounter_id'],'chapter':x['chapter'],'source_predecessor':x.get('source_predecessor'),'focus_existing':x.get('canonical_focus'),'entry_guard_existing':x.get('canonical_entry_guard'),'spoken_main_read':True,'independent_clinical_validation':False,'authored_current_scene_package':package is not None,'changed_fields':sum(p['encounter_id']==x['encounter_id']for p in patches)})
out={'status':'authored exact-anchored editorial proposals; runtime/canonical integration pending','case_ids':IDS,'patches':patches,'combined_pointer_patches':list(combined.values()),'session_arcs':arcs,'current_scene_packages':table_packages,'protected':['method','dose','duration','safety_logic','quality/effects','actual_history'],'integration_instruction':'Apply combined_pointer_patches, not individual shared original-context patches. Map input pointers to canonical source separately. Source guards still control every option; a written scene is not a delivered intervention.','unresolved':['Legacy50/55/60/90minutes versus45storydisplay remains separate scientific-dose review.','PAR/TR coordination remains non-treatment and non-revenue; pending contact cannot become completed handoff.','Nullable exported predecessor is not itself proof of runtime route failure; reconcile canonical predecessor and last actual encounter with root longitudinal map.','Some future contacts still have only3coredecision nodes; this editorial expansion is not evidence of a fully simulated45-minute session or sufficient delivered protocol.','Revised PAR06 entry is based on current PAR3 limited family-decision sample; optional missing/nonagreed histories require their own entry branch.']}
dest=O/'rewrites';dest.mkdir(exist_ok=True)
(dest/'PARISA-NEGAR-TARGETED-PATCHES.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(dest/'PARISA-NEGAR-CURRENT-SCENE-PACKAGE.json').write_text(json.dumps(table_packages,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
coverage={'cases':[{'case_id':case,'input_sha256':hashlib.sha256((B/'consultation-inputs'/f'{case}.json').read_bytes()).hexdigest(),'ids':[x['encounter_id']for x in d['planned_encounters']]}for case,d in inputs.items()],'main_spoken_cards_read':37,'deduplicated_variant_strings_read':301,'additional_read':'All supplied P4 practiceFlow objects plus PAR08/D30 NOTPERFORMED cue/choices/replies; early main spoken variants only where printed/model-shard provided, not exhaustive dynamic combinations.','supervision_source_read':'Selected reasons; source method and case bible read. Not all source SUP reasons independently clinically validated.','clinical_validation':False,'dynamic_execution_proof':False}
(dest/'PARISA-NEGAR-READ-COVERAGE.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'cards':len(arcs),'patches':len(patches),'paired_current_choices':sum(len(x['choices'])for x in table_packages)}))
