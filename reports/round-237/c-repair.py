from pathlib import Path
import json,copy
base=Path('docs/game-design/phase-4-adult-individual/authored-r237')
openings={
'P4-W3-NEG-03':('سلام نگار، خوش آمدید. این فاصله برایتان چطور گذشت؟ دوست دارید اول از کدام بخش هفته‌تان بگویید؟','روزهایم بیشتر با مدرسه می‌گذرد. وسط کلاس هم بخشی از حواسم پیش خودم است و بعد حس می‌کنم حرف شاگرد را خوب نشنیده‌ام.'),
'P4-W4-NEG-04':('نگار، هفته‌تان چطور بود؟ در خانه و مدرسه چه چیزهایی بیشتر درگیرتان کرد؟','هم کلاس‌ها ذهنم را مشغول کرده هم حرف‌زدن با خواهرم؛ گاهی کنار او هستم ولی باز درباره حال خودم سؤال می‌کنم.'),
'P4-NEG-ACTIVE-D31':('خوش آمدید نگار. از این چند روز بگویید؛ حالتان و کارهای روزمره چطور بوده؟','با خواهرم حرف می‌زنم، اما گاهی به جای شنیدن حرفش حواسم به صورت اوست که ببینم نگران من شده یا نه.'),
'P4-W6-NEG-05':('سلام نگار. از حالتان در این فاصله بگویید؛ چیزی هست که امروز لازم باشد اول درباره‌اش صحبت کنیم؟','این هفته بعد از نوشیدنی انرژی‌زا سرگیجه گرفتم. نگرانم این بار با نگرانی‌های همیشگی فرق داشته باشد.'),
'P4-W8-NEG-06':('نگار، از آخرین بار تا امروز چطور بودید؟ چه چیزی از این فاصله برایتان مهم‌تر بوده؟','بخشی از ذهنم هنوز پیش همان سرگیجه است؛ در کلاس هم گاهی حواسم از حرف شاگرد دور می‌شود.'),
'P4-W1-MAH-05':('خوش آمدید مهین؛ خوشحالم دوباره می‌بینمتان. این مدت چطور گذشت و حالتان این روزها چطور است؟','هم کار مراقبت از خانواده زیاد شد، هم خودم بی‌حوصله بودم. برای برگشتن مردد بودم؛ فکر می‌کردم باید جواب بدهم چرا نیامدم.'),
'P4-MAH-ACTIVE-D12':('سلام مهین. این هفته برایتان چطور گذشت؟ حال خودتان و کارهای روزمره چطور بود؟','کار خانه و مراقبت از خانواده وقتم را می‌گیرد. هنوز وقتی برای کار خودم کمک می‌خواهم، احساس گناه می‌کنم.'),
'P4-MAH-ACTIVE-D18':('مهین، این چند روز چطور بودید؟ از زندگی روزمره‌تان چه چیزی را دوست دارید اول بگویید؟','بیشتر روزم برای کار دیگران می‌گذرد؛ وقتی هم فرصتی برای خودم پیدا می‌شود نمی‌دانم چه چیزی دلم می‌خواهد.'),
'P4-W4-MAH-06':('خوش آمدید مهین. هفته گذشته در خانه و حال خودتان چطور گذشت؟','هنوز برای خودم وقت خواستن سخت است. بعضی وقت‌ها قبل از اینکه کسی مخالفت کند، خودم از خواسته‌ام عقب می‌نشینم.'),
'P4-MAH-ACTIVE-D32':('مهین، حالتان چطور است؟ پیش از برنامه امروز، دوست دارید از چه چیزی در این فاصله بگویید؟','امروز یک نگرانی درباره حرف‌زدن در اینجا دارم. می‌خواهم بدانم خودم درباره ادامه جلسات حق انتخاب دارم.'),
'P4-W6-MAH-07':('سلام مهین. این هفته برای خودتان چطور بوده؟ چه چیزی بیشتر ذهنتان را مشغول کرده؟','هم درباره حال خانه حرف دارم، هم هنوز درباره خصوصی‌ماندن حرف‌هایم در اینجا سؤال دارم.'),
'P4-MAH-ACTIVE-D46':('مهین، از این هفته بگویید؛ حالتان و روزمره‌تان چطور گذشت؟','مسئولیت خانوادگی دوباره بیشتر شده؛ هم خسته‌ام، هم می‌ترسم برای کارهای خودم و آمدن به اینجا وقت نماند.'),
'P4-W8-MAH-08':('مهین، این چند روز چطور بودید؟ قبل از مرور این دوره، از حال همین هفته‌تان بگویید.','روزهایم یکسان نیست؛ بعضی وقت‌ها خواسته‌ام را می‌گویم، ولی هنوز بی‌حوصلگی و احساس گناه برمی‌گردد.'),
'P4-HAM-01':('خوش آمدید حمید. من درمانگر شما در مرکز هستم و زیر نظر دکتر شعبانی کار می‌کنم. امروز اول از زبان خودتان می‌شنوم چه چیزی شما را به اینجا آورده، بعد درباره راه کمک با هم صحبت می‌کنیم. این روزها چه چیزی بیشتر برایتان سخت شده؟','درد کمر هم کارم را محدود کرده هم زندگی در خانه را. برای کمک آمده‌ام، ولی نگرانم بشنوم همه‌اش عصبی است.'),
'P4-HAM-02':('سلام حمید. از آخرین دیدار تا امروز چطور گذشت؟ کار و حال خودتان در این چند روز چطور بود؟','بین کارهایی که عقب مانده و خستگی‌ام گیر می‌کنم. روز بهتر می‌خواهم جبران کنم و بعدش توانم کمتر می‌شود.'),
'P4-HAM-03':('حمید، هفته‌تان چطور بود؟ از کار و زندگی این چند روز چه چیزی را اول بگوییم؟','یک روز کمی سرحال‌تر بودم و چند کار اضافه هم انجام دادم. بعدش خسته شدم؛ درباره بودن با خانواده هم حرف دارم.'),
'P4-HAM-04':('خوش آمدید حمید. این هفته چطور گذشت و از حال خودتان چه خبر؟','درد و فشار کار هنوز هست. امروز می‌خواهم بگویم گاهی احساس می‌کنم زود سراغ تکلیف می‌رویم و برای گفتن فشار زندگی‌ام وقت کم می‌آورم.'),
'P4-HAM-ACTIVE-D53':('حمید، از این هفته‌تان بگویید؛ کار، استراحت و حال خودتان چطور بوده؟','این هفته هم درخواست عجله برای سفارش پیش آمد. وقتی مشتری اصرار می‌کند زود قول می‌دهم و بعد از ساعت کار هم می‌مانم.'),
'P4-MAR-01':('خوش آمدید مریم. من درمانگر شما در مرکز هستم و کارمان زیر نظر دکتر شعبانی است. امروز اول مشکل را از زبان خودتان می‌شنوم و بعد با هم هدف جلسات را روشن می‌کنیم. چه چیزی باعث شد برای این دیدار وقت بگیرید؟','کارم بد نیست، اما هیچ‌وقت به نظرم کافی نیست. تحویل را عقب می‌اندازم و به کار اضافه هم بله می‌گویم؛ این فشار تا شب با من می‌ماند.'),
'P4-MAR-02':('سلام مریم. هفته گذشته چطور بودید؟ کار و وقت استراحتتان چطور گذشت؟','فکرم خیلی پیش کار بود. حتی وقتی می‌خواستم برای اینجا چیزی یادداشت کنم، باز نگران دقیق‌بودن جمله‌ها شدم.'),
'P4-MAR-03':('مریم، این فاصله چطور گذشت؟ چه چیزی در کار یا حال خودتان بیشتر مشغولتان کرده؟','ذهنم زود می‌رود سمت اینکه مشتری درباره کارم چه فکری می‌کند. می‌خواهم اینجا بتوانم از چیزهایی هم بگویم که مطابق انتظارم نبود.'),
'P4-MAR-04':('خوش آمدید مریم. از هفته‌تان بگویید؛ حالتان و کارها چطور بوده؟','هنوز با بله‌گفتن زودهنگام درگیرم. برای همان موعد دو فصل دیگر هم خواسته‌اند و اولین میلم این است که بگویم چشم.')}
prior={
'P4-W6-NEG-05':'گفت‌وگو با خواهرتان و توجه به موضوع حرف او، به جای جست‌وجوی اطمینان از چهره‌اش',
'P4-MAH-ACTIVE-D18':'درخواست کوتاه برای جابه‌جایی یک کار خانه و هماهنگی وقت جلسه',
'P4-MAH-ACTIVE-D46':'کوتاه‌ترکردن ارتباط انتخابی برای روز دشوار و توجه به خودسرزنشی پس از بیان خواسته',
'P4-HAM-03':'روشن‌کردن حجم سفارش پیش از قول زمان و توجه به توان همان شب و روز بعد',
'P4-HAM-04':'برنامه خانوادگیِ قابل کوتاه‌کردن و تجربه درد و خستگی بعد از آن',
'P4-HAM-ACTIVE-D53':'ثبت کوتاه یک موقعیت مهم و تنظیم سفارش‌ها با توان روز دشوار',
'P4-W8-MAH-08':'هماهنگی وقت با پیام کوتاه و حفظ ارتباط انتخابی در روزهای پرمسئولیت'}
changes=[];audit=[]
def updatefield(obj,key,value,path):
 old=obj.get(key)
 if old!=value:obj[key]=value;changes.append({'path':path+'.'+key,'before':old,'after':value})
for fn in ['NEG','MAH','HAM','MAR']:
 p=base/(fn+'.json');d=json.loads(p.read_text(encoding='utf-8'));d['revision']='p4-r237'
 for s in d['sessions']:
  sid=s['id'];op=s['turns'][0];a,b=openings[sid];updatefield(op,'therapistText',a,sid+'.'+op['id']);updatefield(op,'patientText',b,sid+'.'+op['id'])
  if sid=='P4-HAM-01':
   op['arrivalVariants']['post_published_and_seen']['patientText']='معرفی شما درباره درد و زندگی روزمره را دیدم و از پذیرش وقت گرفتم. درد کمر کار و خانه‌ام را سخت کرده؛ نگرانم اینجا بگویند همه‌اش عصبی است.'
   op['arrivalVariants']['reception']['patientText']='از پذیرش درباره کمک برای درد و زندگی روزمره پرسیدم. درد کمر کار و خانه‌ام را سخت کرده؛ نگرانم اینجا بگویند همه‌اش عصبی است.'
  if sid in prior:
   label=prior[sid];v=s['entryVariants'];prompts={
    'completed':f'درباره {label} چه تجربه‌ای داشتید؟ از همان چیزی که واقعاً پیش آمد بگویید.',
    'partial':f'از برنامه مربوط به {label} چه بخشی را امتحان کردید و کجا ادامه‌اش سخت شد؟',
    'notDone':f'درباره {label} صحبت کرده بودیم. چه چیزی باعث شد این بار سراغش نروید؛ موقعیت پیش نیامد یا مانع دیگری بود؟',
    'notAgreed':f'برای {label} هنوز تصمیم مشترکی نگرفته بودیم. کدام نگرانی یا دشواری لازم است روشن شود؟',
    'unknown':f'در نوشته قبلی موضوع {label} آمده است. از گفت‌وگوی قبلی چه برنامه‌ای در خاطرتان مانده تا همان را با هم روشن کنیم؟'}
   for status in v:
    if status not in prompts:continue
    updatefield(v[status],'therapistText',prompts[status],sid+'.entryVariants.'+status)
   t=next(t for t in s['turns'] if t['id'].endswith('E02'))
   if 'dialogueVariants' in t:
    for status in v:
     if status in t['dialogueVariants']:updatefield(t['dialogueVariants'][status],'therapistText',v[status]['therapistText'],sid+'.E02.dialogueVariants.'+status)
    updatefield(t,'therapistText',v['unknown']['therapistText'],sid+'.E02')
  # New bodily change must be clarified before the prior exercise is reviewed.
  if sid=='P4-W6-NEG-05':
   bridge=next(t for t in s['turns'] if t['id'].endswith('E02'));s['turns'].remove(bridge)
   i=next(i for i,t in enumerate(s['turns']) if t['id'].endswith('D04'));s['turns'].insert(i+1,bridge)
  audit.append({'caseId':fn,'sessionId':sid,'day':s['day'],'reviewedBaseTurns':len(s['turns']),'reviewedDecisions':sum(bool(t.get('choices')) for t in s['turns']),'opening':'first-contact introduction and reason for visit' if sid in ['P4-HAM-01','P4-MAR-01'] else 'return after interruption: broad current update before barriers' if sid=='P4-W1-MAH-05' else 'broad interval update before targeted enquiry','findings':['Opening targeted condition/homework before hearing broader update']+(['Prior-session label included a current/future issue; corrected to actual predecessor task'] if sid in prior else [])+(['New bodily change clarification moved before prior-task review'] if sid=='P4-W6-NEG-05' else []),'scope':'All base choices/replies and alternative branches inspected; targeted repairs, stable treatment method/guards, review is authoring not clinical validation'})
 d['editorialReview']={'round':237,'scope':'All assigned 22 session slots reviewed for broad update, actual predecessor, shared agenda, cue-choice-reply links, treatment task and closing. Original methods, dose and guards retained.','completed':'2026-11-18','clinicalValidation':'Independent clinical review remains open.'}
 p.write_bytes((json.dumps(d,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
Path('reports/round-237/c-audit.json').write_bytes((json.dumps(audit,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
Path('reports/round-237/c-edits.json').write_bytes((json.dumps(changes,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
print('Updated',len(audit),'session openings and',len(prior),'prior-history labels;',len(changes),'field edits')
