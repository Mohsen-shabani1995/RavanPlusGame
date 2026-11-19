"""Mahin editorial draft only. Source snapshots and playable game remain unchanged."""
import json, re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
BASE=ROOT/'docs/content-revision/round-239'
CID='CASE-P2-05-MAHIN'
p=json.loads((BASE/'consultation-inputs'/f'{CID}.json').read_text(encoding='utf-8'))
out=BASE/'dialogue/root';out.mkdir(exist_ok=True)
patches=[]

def replace(pointer,after,reason):
    obj=p
    for part in pointer.split('/')[1:]:obj=obj[int(part)] if isinstance(obj,list) else obj[part]
    assert isinstance(obj,str) and obj!=after,(pointer,obj)
    patches.append(dict(case_id=CID,json_pointer=pointer,before=obj,after=after,reason=reason,
      preserve=['method','dose','safety','choice_quality','effects','entry_guard','calendar'],
      application_rule='Exact field only; divergent variants require their own patch.',status='authoring_draft_not_runtime'))

def early(node,choice,field,after,reason):
    found=[]
    for ei,e in enumerate(p['current_early_dialogue']):
      for ni,n in enumerate(e['base']['nodes']):
        if n['id']==node:found.append(f'/current_early_dialogue/{ei}/base/nodes/{ni}'+('' if choice is None else f'/choices/{choice}')+'/'+field)
    assert len(found)==1
    replace(found[0],after,reason)

def turn(node,choice,field,after,reason):
    found=[]
    for ei,e in enumerate(p['current_chapter4_dialogue']['data']['sessions']):
      for ni,n in enumerate(e['turns']):
        if n['id']==node:found.append(f'/current_chapter4_dialogue/data/sessions/{ei}/turns/{ni}'+('' if choice is None else f'/choices/{choice}')+'/'+field)
    assert len(found)==1,node
    replace(found[0],after,reason)

early('R233-MAH1-K4',0,'text','دوست دارید برای خودتان هم وقتی بماند. با انرژی این هفته، یک تماس کوتاه با خواهرتان شدنی‌تر است یا فعلاً فقط ببینیم روزتان چطور می‌گذرد؟','Offer the existing alternatives in ordinary speech, not an author comment about goal ownership.')
early('R233-MAH1-TEACH',0,'response','پس اگر بعدش هم ناراحت بودم، همان را می‌گویم؛ لازم نیست بنویسم حتماً خوشحال شده‌ام.','Patient voice; do not promise an immediate mood change.')
early('R233-MAH2-DETAIL',0,'text','خود تماس کمی آرامتان کرد، اما بعد با فکرِ مزاحم‌شدن تنها ماندید. دوست دارم این دو قسمت را جدا ببینیم تا خودِ ارتباط را زود کنار نگذاریم.','Retain reflection here; subsequent K2 explores the maintaining cycle, not a second identical question.')
early('R233-MAH2-CONTEXT',0,'text','اگر منتظر تمام‌شدن همه کارهای خانه بمانید، فرصتی برای خودتان می‌ماند؟ برای یک تماس کوتاه چه شکلی از برنامه شدنی‌تر است؟','Use the chosen relationship goal and yes/no opening matching the patient reply; exact hour is not falsely established.')
early('R233-MAH2-K4',0,'text','همان سه زمان کوتاه در یک روز را نگه داریم؛ فقط چند کلمه درباره کار و حالتان. برگه کجا باشد که همان موقع یادتان بماند؟','Concrete recording aid without increasing monitoring burden.')
early('R233-MAH2-CLOSE',0,'response','خوب است بدانم چه برنامه‌ای داریم؛ اگر حالم طبق انتظار جلو نرفت، می‌خواهم همان را با هم بررسی کنیم.','Remove a patient lecture about treatment-dose guarantees while retaining uncertainty.')
early('R233-MAH3-OPENING',0,'text','خوش آمدید مهین. این هفته چطور بودید؟ همان دو نمونه‌ای را که نوشته‌اید می‌بینیم؛ دوست دارم از آنچه سخت شد هم بشنوم.','Broad interval opening followed by actual notes, without blaming missing entries.')
early('R233-MAH3-K4',0,'text','برای آمدن به جلسه بعد چه مانعی پیش رو دارید؟ دوست دارم قبل از گذاشتن قرار، وقت و رفت‌وآمدتان را هم در نظر بگیریم.','Respond directly to attendance barrier; activity effects were already discussed.')
early('R233-MAH3-TEACH',0,'text','برای اینکه روشن باشد، با زبان خودتان بگویید چه وقت به گلدان می‌رسید، اگر خیلی خسته بودید چه می‌کنید و از تجربه‌تان چه چیزی می‌نویسید؟','Replace technical labels with the actual selected activity.')
early('R233-MAH4-DETAIL',0,'text','آن چند دقیقه وقتی انتخاب خودتان بود تجربه دیگری داشت. این تفاوت را نگه می‌داریم؛ از همین دو بار هم درباره همه روزها نتیجه نمی‌گیریم.','Acknowledge meaning once before broader review; no new outcome.')
early('R233-MAH4-K3',0,'text','در ادامه می‌توانیم روی جاگرفتن همین وقتِ خودتان و سرزنشی که بعدش می‌آید کار کنیم. خستگی و پیگیری جسمی هم کنار گذاشته نمی‌شود. اندازه این برنامه برایتان مناسب است یا چیزی باید عوض شود؟','Answer why continuing may help before asking preference; preserve BA and medical review.')
early('R233-MAH4-K4',0,'text','الان ترجیح می‌دهید ادامه بدهید؟ برای هماهنگی وقت، از چه راهی فقط با خودتان تماس بگیریم و اگر مانعی بود چطور خبر می‌دهید؟','Ask current continuation and contact preference that the source reply actually supplies; exact appointment remains pending reception coordination.')

turn('P4-W1-MAH-05-D05',1,'text','وقتی با خودتان می‌گویید خودخواه شده‌اید، با خواسته‌تان چه می‌کنید؟ همان موقع چه می‌شود و بعد حال خودتان چطور است؟','Plain functional inquiry tied to current cue.')
turn('P4-W1-MAH-05-D05',2,'reply','گفتنش برایم سخت است؛ می‌ترسم دوباره خودم را مقصر بدانم.','Human response to premature assertiveness advice; no new history.')
turn('P4-W1-MAH-05-D07',2,'text','برای هماهنگی، فقط پیام وقت به تلفن خودتان بفرستیم؟ جزئیات جلسه در آن نمی‌آید. اگر آن زمان مناسب نبود، با پذیرش درباره زمان دیگری صحبت می‌کنید.','Clarify neutral message; preserve existing limited consent.')
turn('P4-MAH-ACTIVE-D12-D04',2,'reply','«برای یک قرار شخصی لازم است این کار را کمی دیرتر انجام بدهم. می‌شود زمانش را جابه‌جا کنیم؟» همین اندازه کوتاه برایم راحت‌تر است.','Actual current in-room rehearsal, not a statement that home request happened.')
turn('P4-MAH-ACTIVE-D12-D06',0,'text','جلسه بعد ببینیم درخواست جابه‌جایی را مطرح کردید یا نه، چه پاسخی گرفتید و اگر نشد چه مانعی ماند. از این برنامه چه برداشتی دارید؟','Concrete teach-back target rather than a vague question about next contact.')
turn('P4-MAH-ACTIVE-D18-D01',2,'text','قبلاً از تماس با خواهرتان و گلدان‌ها گفتید. امروز هم این‌ها برایتان معنا دارند یا چیز دیگری را ترجیح می‌دهید؟','Remember disclosed interests instead of restarting intake.')
turn('P4-MAH-ACTIVE-D18-D06',2,'reply','می‌خواهم فقط دقیقه‌ها را نشماریم؛ مهم است موقع تماس احساس کنم حرف خودم هم جایی دارد.','Natural patient voice; preserve objection to minutes-only outcome.')
turn('P4-W4-MAH-06-D05',1,'reply','«بعد از این کار ضروری، می‌خواهم کمی با خواهرم صحبت کنم.» می‌خواهم همین را بگویم؛ لازم نیست بابتش کلی عذرخواهی کنم.','Spoken rehearsal occurs now; not evidence family accepted it.')
turn('P4-W4-MAH-06-D06',1,'reply','کاش به همین راحتی بود؛ بعد از گفتن خواسته‌ام باز با خودم فکر می‌کنم بی‌احترامی کردم.','Ground the reaction in the thought already disclosed.')
turn('P4-MAH-ACTIVE-D32-D01',None,'cue','تا ندانم حرف‌های اینجا پیش چه کسی می‌ماند، نمی‌توانم راحت صحبت کنم.','Human wording of confidentiality concern; actual disclosure facts remain separate.')
turn('P4-MAH-ACTIVE-D32-D02',1,'reply','فعلاً همین را لازم دارم؛ نمی‌خواهم قبل از روشن‌شدنش از من بخواهید سراغ موضوع دیگری بروم.','Respond to offered priority without claiming restored trust.')
turn('P4-MAH-ACTIVE-D32-D03',0,'reply','فقط به تلفن خودم پیام وقت بدهید؛ جزئیات جلسه در پیام نباشد.','Repeat specific permitted contact scope, not generic limited route.')
turn('P4-W6-MAH-07-D01',2,'text','از سؤال‌هایی که درباره اطلاعاتتان داشتید کدام هنوز بی‌پاسخ مانده؟ همان اتفاقی را که واقعاً افتاده روشن می‌کنیم؛ لازم نیست برای ادامه نگرانی‌تان را کنار بگذارید.','Use actual disclosure record; no automatic breach or repair success.')
turn('P4-W6-MAH-07-D08',1,'text','امروز از گفتن خواسته‌تان در خانه و احساس گناه بعدش حرف زدیم. نگرانی درباره حرف‌های اینجا هم جدا باقی است. کدام قسمت را درست نفهمیدم یا لازم است در یادداشت دقیق‌تر بنویسم؟','Specific recap supports patient correction without claiming improvement.')
turn('P4-MAH-ACTIVE-D46-D03',0,'text','وقتی می‌خواهید به پذیرش بگویید وقت نمی‌رسید، فکر می‌کنید چه جوابی می‌شنوید؟','Translate shame/prediction jargon into the actual scene.')
turn('P4-MAH-ACTIVE-D46-D04',2,'reply','«برای این نوبت مانع زمانی دارم. لطفاً بگویید چه زمان دیگری ممکن است.» همین را می‌نویسم، بدون توضیح مسائل خانه.','Actual draft message only; does not claim sent, received or rescheduled.')
turn('P4-MAH-ACTIVE-D46-D06',0,'text','جلسه بعد هم می‌شنوم هماهنگی چه شد، هم حال و توانتان را مرور می‌کنیم. فقط رسیدن به نوبت را به معنی خوب‌شدن حساب نمی‌کنیم. با زبان خودتان بگویید چه چیزهایی را با هم مرور خواهیم کرد؟','Separate access and clinical outcome; patient reply names the intended review, not a completed result.')
turn('P4-W8-MAH-08-D05',1,'text','در روزی که خیلی درگیر مراقبت هستید، چه اندازه از همان ارتباطی که خودتان انتخاب کرده‌اید هنوز شدنی است؟','Case-specific scaled activity, not a generic small-task prescription.')
turn('P4-W8-MAH-08-D06',0,'text','پیش از فاصله‌دادن یا ادامه نزدیک‌تر، ببینیم کدام مشکل هنوز به کار منظم نیاز دارد. خودتان بیشتر برای چه چیزی کمک می‌خواهید؟','Explain the decision without predetermining termination or a new calendar.')

for si,session in enumerate(p['current_chapter4_dialogue']['data']['sessions']):
 for ti,n in enumerate(session['turns']):
  if n['id']=='P4-MAH-ACTIVE-D18-D05':
   for ci,c in enumerate(n.get('choices',[])):
    for field in ['clinicalReason','supervisorReason']:
     value=c.get(field,'')
     if 'دوست' in value:
      replace(f'/current_chapter4_dialogue/data/sessions/{si}/turns/{ti}/choices/{ci}/{field}',value.replace('دوست','خواهر'),'Accepted DeepSeek07 issue after source check: interlocutor in this exact node is her sister. Quality/effects unchanged.')

payload={'case_id':CID,'status':'editorial_proposals_not_runtime_or_clinically_validated',
 'reviewed_encounter_ids':[e['encounter_id'] for e in p['planned_encounters']],
 'patches':patches,'model_reports':['07-case-p2-05-mahin-01','07-case-p2-05-mahin-05','07-case-p2-05-mahin-08'],
 'adjudication':'Model observations are proposals; not every branch was sent. Preserve lapse, current functioning, privacy consent and actual selected history. No new API calls after token-management instruction.',
 'remaining_integration_checks':['Update matched supervisorAlternative and rendered feedback snapshots with each changed option.','Do not use activity-homework entry variants for privacy-review encounters; actual event-state selector must take precedence.','Never turn template numbers into received treatment or unknown health results into clearance.']}
(out/f'{CID}.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'case':CID,'patches':len(patches)}))

# Additional current-scene material for the eight later cards. These are proposals,
# never retrospective evidence. Existing choice IDs, meanings and outcome gates stay.
scenes={
'P5-W1-MAH-09':('حفظ ارتباط در روز مراقبت؛ تفاوت کار ضروری و تقسیم‌پذیر',[
 ('این فاصله چطور بود؟ امروز در کنار کارهای خانه، چه چیزی از حال خودتان می‌خواهید بگویید؟','کار مراقبت وقت زیادی می‌گیرد؛ دلم می‌خواهد برای حرف‌زدن با خواهرم هم جایی بماند.'),
 ('برای تمرین در همین اتاق، یک کار را در نظر بگیرید که زمانش قابل گفت‌وگوست؛ چه درخواستی می‌توانید بگویید؟','می‌توانم بگویم این کار ضروری را انجام می‌دهم، ولی برای زمان کار بعدی به کمک نیاز دارم.'),
 ('اگر فقط زمان یک کار را تغییر بدهید، با رهاکردن همه مسئولیت‌ها چه فرقی دارد؟','کار ضروری می‌ماند؛ قرار نیست خودم هم همیشه از برنامه حذف شوم.'),
 ('از برنامه امروز کدام قسمت برایتان قابل انتخاب است و کدام را هنوز قطعی نکرده‌اید؟','می‌خواهم درباره زمان یک کار حرف بزنم؛ هنوز نتیجه‌اش را نمی‌دانم و نمی‌خواهم قول بدهم حتماً همان‌طور می‌شود.')],
 'کوتاه‌کردن قرار فقط در شاخه گزارش اجرای واقعی آمده است؛ در شاخه دیگر از مانع آغاز کن. اثر ارتباط، فشار مراقبت و نتیجه درخواست را جدا بسنج.'),
'P5-W3-MAH-10':('بررسی فاصله‌گذاری با نیاز باقی و امکان بازگشت',[
 ('مهین، این روزها حالتان چطور است؟ گفتید درباره فاصله جلسه‌ها هم می‌خواهید حرف بزنیم.','نمی‌خواهم همیشه جلسه داشته باشم، ولی می‌ترسم اگر دوباره سخت شد خجالت بکشم تماس بگیرم.'),
 ('از یک طرف استقلال می‌خواهید و از طرف دیگر راه کمک مبهم نباشد. کدام نگرانی را اول روشن کنیم؟','اینکه اگر دوباره تماس گرفتم فکر نکنید همه چیز را خراب کرده‌ام.'),
 ('اگر برای کمک دوباره تماس بگیرید، لازم نیست اول ثابت کنید از عهده همه چیز برآمده‌اید. چه پیامی برای هماهنگی راحت‌تر است؟','یک پیام کوتاه که برای مرور حالم وقت می‌خواهم؛ نمی‌خواهم جزئیات را در پیام بنویسم.'),
 ('فاصله بیشتر را فقط بعد از مرور نیاز فعلی تعیین می‌کنیم. امروز چه چیزی را می‌خواهید در این تصمیم حساب کنیم؟','هم حال و انرژی‌ام، هم اینکه اگر نیاز داشتم راه برگشت روشن باشد؛ فقط تعداد آمدن‌هایم را حساب نکنیم.')],
 'تمایل به فاصله نشانه بهبود نیست. انتخاب ادامه نزدیک‌تر یا فاصله مطابق نیاز و موعد واقعی باقی می‌ماند؛ ارسال پیام هنوز انجام نشده است.'),
'P6-W2-MAH-11':('استفاده از راه تماس و بازسنجی نیاز فعال در فاصله',[
 ('از این فاصله بگویید؛ امروز چه چیزی از حال و زندگی‌تان مهم‌تر است؟','امروز فقط کارهای ضروری خانه را پیش بردم؛ برای تماس با خواهرم حوصله نداشتم و دوست دارم همین را باز کنیم.'),
 ('وقتی به تماس فکر می‌کنید، بیشتر کمبود انرژی است یا فکری که جلوی آن را می‌گیرد؟','هر دو؛ هم خسته‌ام، هم با خودم می‌گویم حالا دوباره وقتش را نگیر.'),
 ('پس تصمیم ادامه را فقط از آمدن امروز نمی‌گیریم. این خودسرزنشی هنوز کدام بخش زندگی‌تان را محدود می‌کند؟','همان حرف‌زدن با کسی که خودم دلم می‌خواهد؛ قبل از تماس منصرف می‌شوم.'),
 ('برای تماس با مرکز چه چیزی هنوز باید روشن باشد؟','می‌خواهم بدانم درخواست مرور حالم را به پذیرش می‌دهم و پیام فقط به تلفن خودم می‌آید؛ برای خانواده چیزی فرستاده نمی‌شود.')],
 'گزارش امروز داده تازه پیشنهادی است؛ شاخه پایان تنها با شواهد لازم، تصمیم مشترک و راه بازگشت. مسیر خصوصی قبلی به رضایت نامحدود تبدیل نشود.'),
'P6-W6-MAH-12':('مرور چندبعدی برای پایان، ادامه یا کمک دیگر',[
 ('مهین، پیش از تصمیم درباره ادامه، حال همین هفته‌تان چطور بوده؟','می‌خواهم هم درباره توانم برای کارهای خانه بگویم هم وقتی که برای خودم می‌ماند؛ فقط انجام یک فعالیت را حساب نکنیم.'),
 ('برای اینکه دقیق باشیم، نمونه‌ای را که واقعاً اتفاق افتاده از برنامه‌ای که فقط در نظر داشتید جدا می‌کنیم. اگر چیزی یادتان نیست، لازم نیست حدس بزنید.','این کمک می‌کند فقط برای کامل‌بودن یادداشت چیزی ننویسم.'),
 ('اگر هنوز کمک لازم دارید، پایان‌دادن هدف اجباری ما نیست. چه چیزی را می‌خواهید پیش از تصمیم روشن کنیم؟','اینکه برای خودسرزنشی و روزهای کم‌انرژی چه کمکی باقی مانده و چرا فاصله را زیاد یا کم می‌کنیم.'),
 ('قبل از رفتن، قرار واقعیِ امروز و راه پیگیری را با هم مرور می‌کنیم. چیزی هست که با خواسته شما فرق داشته باشد؟','نمی‌خواهم برای خالی‌شدن وقت مرکز تمام شود؛ می‌خواهم دلیل تصمیم و راه برگشتم روشن باشد.')],
 'این گفت‌وگو پایان را فعال نمی‌کند؛ N3-C فقط رضایت تماس است و طبق منبع به تصمیم واقعی N3-A بازمی‌گردد.'),
'P7-W2-MAH-13':('تقسیم یک مسئولیت بدون حکم کلی درباره خانواده',[
 ('این روزها چه چیزی بیشتر شما را خسته یا درگیر کرده؟','خیلی زود می‌فهمم دیگران چه می‌خواهند؛ گاهی تازه آخر روز متوجه می‌شوم خودم هیچ وقتی نداشتم.'),
 ('برای تمرین امروز، یک درخواست را از همه خواسته‌های خانواده جدا کنیم. قرار نیست به همه چیز جواب یکسان بدهید.','دوست دارم بتوانم بگویم کدام کار ضروری است و برای کدام می‌توانم کمک بخواهم.'),
 ('اگر درباره تقسیم آن کار صحبت کنید، از چه چیزی نگران می‌شوید؟','از اینکه فکر کنند دارم از زیر کار در می‌روم؛ همین فکر باعث می‌شود خودم همه را قبول کنم.'),
 ('پیش از برنامه بیرون جلسه، روشن کنیم کدام درخواست برایتان مناسب و شدنی است. اگر لازم بود جمله‌اش را همین‌جا تمرین می‌کنیم.','می‌خواهم اول همان یک مورد را انتخاب کنیم؛ نمی‌خواهم قول بدهم از فردا به همه نه می‌گویم.')],
 'فعالیت ضروری، امنیت موقعیت و انتخاب مهین مقدم‌اند. تمرین اتاق شاهد اجرای درخواست در خانه نیست.'),
'P8-W5-MAHIN-14':('تشخیص محدودشدن زندگی پیش از قطع ارتباط',[
 ('از حال امروزتان شروع کنیم؛ در کنار مسئولیت‌های خانه چه چیزی برای خودتان مانده؟','وقتی خسته‌ام می‌گویم بعداً به خودم می‌رسم؛ بعد هم از اینکه باز عقب انداختم ناراحت می‌شوم.'),
 ('این عقب‌انداختن با استراحتی که به آن نیاز دارید چه فرقی برایتان دارد؟','استراحت می‌تواند کمکم کند، اما اینکه همه تماس‌ها و علاقه‌هایم را کنار بگذارم بیشتر تنهایم می‌کند.'),
 ('اگر بخواهید یک نشانه برای زودتر مطرح‌کردن نیازتان انتخاب کنید، چه چیزی را می‌شناسید؟','وقتی می‌بینم دیگر برای هیچ ارتباطی وقت نمی‌گذارم؛ می‌خواهم قبل از اینکه گفتنش سخت‌تر شود مطرحش کنم.'),
 ('این نشانه را کنار حال، خواب، توان و شرایط فعلی می‌گذاریم؛ به‌تنهایی تشخیص یا تصمیم پایان نمی‌دهد. از برنامه چه چیزی برایتان روشن شد؟','اینکه لازم نیست اول همه چیز خیلی بد شود؛ می‌توانم درباره همان تغییر و کمک لازم حرف بزنم.')],
 'مرور نشانه شخصی جای بررسی وضعیت جاری و مسیر ایمنی را نمی‌گیرد؛ وضعیت پایان از شماره تماس یا یک علامت استنتاج نشود.'),
'P9-W3-MAHIN-15':('روایت خود مهین در بازگشت؛ دلیل وقفه ممکن است نامعلوم بماند',[
 ('خوش آمدید مهین. دوست دارم از خودتان بشنوم امروز برای چه کمکی آمده‌اید.','می‌خواهم از سهم خودم در زندگی خانه بگویم؛ فقط درباره اینکه دیگران چه فکر می‌کنند حرف نزنیم.'),
 ('درباره فاصله دیدارها اگر چیزی می‌خواهید بگویید می‌شنوم؛ لازم نیست همین حالا یک دلیل قطعی پیدا کنیم.','هم شرایط خانه مطرح بوده هم حال خودم؛ هنوز نمی‌دانم چطور جمعش کنم.'),
 ('در همین جلسه، کدام خواسته خودتان را می‌توانیم روشن‌تر کنیم؟','اینکه برای یک کار ضروری کمک بخواهم، بدون اینکه احساس کنم همه مسئولیت‌ها را کنار گذاشته‌ام.'),
 ('این خواسته را بعد از مرور وضعیت امروز در برنامه می‌گذاریم؛ فعلاً سابقه وقفه را به معنی بی‌میلی نمی‌نویسیم.','خوب است مجبور نباشم اول از خودم دفاع کنم؛ می‌خواهم بدانم ادامه روی چه چیزی خواهد بود.')],
 'گزارش دیگران جای روایت مهین نیست؛ علت وقفه مجهول می‌ماند مگر خودش روشن کند. برگشتن رضایت تماس خانواده یا بهبود نیست.'),
'P10-W3-MAHIN-16':('نیاز فعلی، حدود محرمانگی و هدف انتخابی تازه',[
 ('مهین، امروز از چه چیزی شروع کنیم که برای خودتان مهم‌تر است؟','خستگی و رابطه در خانه ذهنم را گرفته؛ می‌خواهم اول از تجربه خودم بگویم.'),
 ('همین تجربه خودتان را می‌شنوم. اگر درباره موضوعی هنوز آماده توضیح نیستید، همان را روشن می‌گذاریم؛ برای امنیت فعلی هم پرسش‌های لازم را جدا می‌پرسم.','می‌خواهم بدانم نگفتن همه جزئیات به معنی این نیست که شما خودتان بقیه داستان را حدس بزنید.'),
 ('درباره آن ده دقیقه کار دستی که پیشنهاد کردید، بیشتر چه چیزی برایتان مهم است؟','اینکه برای خودم بنشینم؛ هنوز نمی‌دانم چقدر می‌توانم بدون سرزنش این کار را بکنم.'),
 ('پیش از پایان روشن کنیم چه هدفی را برای ادامه می‌خواهید و چه چیزی هنوز نیاز به تصمیم دارد؛ برنامه‌ای را که انتخاب نکرده‌اید قطعی نمی‌نویسیم.','می‌خواهم برنامه با حالم و وقتی که دارم جور باشد؛ هماهنگی فقط با خودم باشد.')],
 'X3 فقط پس از افشای هدف کار دستی در N3-A اجرا شود؛ اگر آن گزینه انتخاب نشد حذف شود. نگرانی تعارض خانه نیاز به بررسی خصوصی دارد؛ نخواستن شرح جزئیات معادل ایمنی نیست.')
}
late=[]
for e in p['planned_encounters']:
 if e['chapter']<5:continue
 eid=e['encounter_id'];focus,pairs,rule=scenes[eid]
 supplements=[]
 if e['chapter'] in [7,8,9]:
  f=ROOT/f"docs/game-design/phase-{e['chapter']}-adult-individual/continuations/P{e['chapter']}-CONTINUATION-REPLIES-R226.md"
  prefix={7:'MAH13',8:'MAHIN14',9:'MAHIN15'}[e['chapter']]
  lines=[line for line in f.read_text(encoding='utf-8').splitlines() if re.match(r'\| '+prefix+r'-N[123] \|',line)]
  assert len(lines)==3,(eid,len(lines))
  supplements=[{'source':f.relative_to(ROOT).as_posix(),'paired_response_rows':lines}]
 late.append({'case_id':CID,'encounter_id':eid,'chapter':e['chapter'],'status':'draft_not_applied',
   'source_sections_before':e['canonical_source_sections'],'existing_entry_guard':e.get('canonical_entry_guard'),
   'existing_method_dose_and_calendar':'preserve longitudinal index and actual save; no treatment count inferred from this template',
   'existing_choice_response_supplements':supplements,'session_focus':focus,
   'current_scene_proposals':[{'id':f'{eid}-R239-X{i+1}','placement':('after_N3_A_if_rendered' if eid=='P10-W3-MAHIN-16' and i==2 else ['opening_before_N1','after_N1','after_N2','before_closing'][i]),
      'therapist':t,'patient':r,'origin':'proposed_new_fictional_current_scene_detail','branch_constraint':rule,
      'record_only_if_rendered':True} for i,(t,r) in enumerate(pairs)],
   'supervision':{'focus':rule,'feedback_evidence':'Exact displayed question, selected option, actual patient reply and actual previous agreement, including missing data.',
      'positive_path':'Explain the preserved distinction and remaining assessment; do not invent an error to unlock progress.',
      'notes':'Attach supervisor guidance and learner note to Mahin case timeline; keep actual evidence separate from proposed action.'},
   'closure':'One recap after current assessment and actual route choice; accepted/modified/declined work remain distinct. No repeated questions after closing.',
   'limits':'Additional exchanges do not prove a complete 45-minute protocol or independent clinical validation. Preserve source safety and response branches.'})
(out/'MAHIN-FUTURE-CURRENT-WORK.json').write_text(json.dumps({'case_id':CID,'encounters':late},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'late_cards':len(late),'additional_current_scene_pairs':sum(len(e['current_scene_proposals']) for e in late)}))
