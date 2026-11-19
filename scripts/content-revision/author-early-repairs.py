"""Versioned editorial proposals. Does not write prototype or historical sources."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT/'docs/content-revision/round-239'
OUT = BASE/'dialogue/root'
OUT.mkdir(parents=True,exist_ok=True)
packets={}
patches=[]

def edit(case,node,choice,field,after,reason):
    packet=packets.setdefault(case,json.loads((BASE/'consultation-inputs'/f'{case}.json').read_text(encoding='utf-8')))
    matches=[]
    for ei,e in enumerate(packet['current_early_dialogue']):
        for ni,n in enumerate(e['base']['nodes']):
            if n['id']==node:
                obj=n if choice is None else n['choices'][choice]
                pointer=f'/current_early_dialogue/{ei}/base/nodes/{ni}'
                if choice is not None:pointer+=f'/choices/{choice}'
                matches.append((e['id'],obj[field],pointer+'/'+field))
    assert len(matches)==1,(node,len(matches))
    encounter,before,pointer=matches[0]
    assert before!=after,(node,field)
    patches.append(dict(case_id=case,encounter_id=encounter,node_id=node,choice_index=choice,
       field=field,json_pointer=pointer,before=before,after=after,reason=reason,
       application_rule='Only this exact field value in this case/node/choice; divergent branch values require separate review.',
       preserve=['id','choice_effect','preferred','gate','eligibility','method','dose','safety','calendar'],
       status='authored_review_proposal_not_runtime_or_clinical_validation'))

RAH='CASE-P1-03-RAHA'
KIA='CASE-P1-04-KIAN'
edit(RAH,'R233-R01',2,'response','یعنی هیچ‌کس دیگری یادداشت‌ها را نمی‌بیند؟ می‌خواهم قبل از گفتن جزئیات این را بدانم.','Patient asks a concrete confidentiality question rather than lecturing on professional exceptions.')
edit(RAH,'R233-R02',1,'response','خودم هم مدام همین را از خودم می‌پرسم؛ ولی وقتی شک می‌کنم، نمی‌توانم راحت از کنارش بگذرم.','Express the effect of a blaming question in the patient voice, without inventing a new history.')
edit(RAH,'R233-R03',0,'text','وقتی فکر می‌کنید ممکن است اتفاقی بیفتد، خودتان چقدر احتمال می‌دهید واقعاً اجاق روشن مانده باشد؟','Clarify appraisal and conviction in everyday language; no reassurance or new diagnosis.')
edit(RAH,'R233-R04',0,'text','وقتی برای نگاه‌کردن برمی‌گردید، نگرانی‌تان چه تغییری می‌کند؟ بعد چه می‌شود که دوباره شک می‌کنید؟','Elicit the maintaining sequence instead of naming all its technical components to the patient.')
edit(RAH,'R233-R04',0,'response','همان موقع آرام می‌شوم؛ کمی بعد با خودم می‌گویم شاید خوب نگاه نکردم و باز دلم می‌خواهد برگردم.','Use only the sequence already disclosed in this cue and the preceding cue.')
edit(RAH,'R233-R04',2,'text','فعلاً همان بررسی اجاق را دنبال کنیم؛ لازم نیست سراغ موقعیت‌های دیگر برویم.','Keep the original narrow-focus error, but make it a plausible spoken choice.')
edit(RAH,'R233-R07',1,'response','می‌دانم احتمال اتفاق کم است، ولی همین دانستن جلوی برگشتنم را نمی‌گیرد.','Replace author commentary with the already established gap between probability and felt responsibility.')
edit(RAH,'R233-R08',2,'response','از همین تصویر می‌ترسم؛ با شنیدن این حرف، گفتنش برایم سخت‌تر می‌شود.','Preserve fear and reduced disclosure without importing the no-intent answer from the unchosen direct-assessment branch. Revised after scientific-source reviewer feedback.')
edit(RAH,'R233-R09',1,'response','نمی‌دانم چطور؛ وقتی آن شک برمی‌گردد، ذهنم به‌راحتی رهایش نمی‌کند.','Explain difficulty without inventing a prior attempted strategy. Revised after scientific-source reviewer feedback.')
edit(RAH,'R233-R09',2,'response','می‌خواهم اول بفهمم قرار است چه کار کنیم؛ هنوز برای شروع چیزی تصمیم نگرفته‌ام.','Keep nonagreement, with no assumption of technique consent or clinician qualification disclosure.')
edit(RAH,'R233-R-X2',1,'response','اگر ندانم قرار است چه کار کنیم، سخت می‌توانم برای ادامه تصمیم بگیرم.','Natural reason for asking about a proposed intervention; no new clinical fact.')

edit(KIA,'R233-K04',0,'text','از آن مراجعه برگه‌ای دارید که با اجازه‌تان مرور کنیم؟ پزشک درباره پیگیری چه گفت و از آن موقع چه کرده‌اید؟','Ask for the time-limited medical account without an accusatory request for proof.')
edit(KIA,'R233-K04',0,'response','یک برگه کوتاه دارم. گفتند آن موقع نیاز به بستری ندیدند و اگر دوباره تکرار شد پیگیری کنم؛ بیشتر از این از نتیجه مطمئن نیستم.','Human phrasing of the already disclosed limited report; do not convert it to medical clearance.')
edit(KIA,'R233-K07',0,'text','کمتررفتنِ مسیرهای دور چه اثری روی کارتان گذاشته؟ اگر همکارتان دلیلش را بداند، بیشتر نگران چه چیزی هستید؟','Make the work and social meaning questions concrete to this case.')
edit(KIA,'R233-K07',0,'response','برنامه رفت‌وآمدم را عوض کرده‌ام. از اینکه جلوی همکارم حالم بد شود و کنترل از دستم برود خجالت می‌کشم.','Keep original plan-change and shame facts without technical labels.')
edit(KIA,'R233-K08',0,'text','می‌فهمم که دنبال یک جواب روشن هستید. از این گفت‌وگو نمی‌توانم علت جسمی را رد کنم. می‌توانیم ترس و اثرش روی رفت‌وآمدتان را بررسی کنیم و پیگیری لازم را هم با دکتر شعبانی روشن کنیم.','Preserve medical boundary and concurrent psychological assessment; make the limit understandable.')
edit(KIA,'R233-K08',0,'response','خوب است که نگرانی جسمی‌ام را کنار نمی‌گذارید؛ می‌خواهم درباره ترس از تکرارش هم کمک بگیرم.','Same preference already established; no claim of new consent to a treatment method.')
edit(KIA,'R233-K-X1',2,'response','یعنی ممکن است اتفاق خطرناکی بیفتد؟ الان نگران‌تر شدم.','Replace identical generic dissatisfaction with a direct reaction to an unsupported danger claim.')
edit(KIA,'R233-K-X2',2,'response','از همین فکرش می‌ترسم؛ هنوز درباره چنین تمرینی و اینکه برایم مناسب است حرف نزده‌ایم.','Retain lack of readiness and existing medical limits; do not create exposure consent.')
edit(KIA,'R226-K2-01',0,'text','خوش آمدید کیان. این فاصله چطور گذشت؟ الان چه حالی دارید؟ بعد درباره آن شب و تفاوتش با دفعه قبل صحبت می‌کنیم.','Invite a broad interval report while retaining current-status check; no delay of existing urgent branch.')
edit(KIA,'R226-K2-07',0,'text','برگشتن به مسیرهای کاری برایتان مهم است. برای قدم بعد، هم ترس و کنارگذاشتن مسیرها را در نظر می‌گیریم و هم توصیه پزشک را؛ قرار نیست همین امروز خودتان را مجبور به مسیر دور کنید.','Translate goal/action distinction into this patient’s actual concern; no new method or timeline.')
edit(KIA,'R226-K2-07',0,'response','همین را می‌خواهم؛ بتوانم دوباره کارم را انجام بدهم، بدون اینکه نگرانی جسمی‌ام نادیده بماند.','Specify the already voiced goal rather than saying only “I want this balance”.')
edit(KIA,'R226-K2-X1',2,'response','ولی شما که آن معاینه را انجام نداده‌اید؛ می‌خواهم همان چیزی که پزشک گفته ثبت شود.','Concrete response to changing a medical finding, without altering safety classification.')
edit(KIA,'R226-K2-X2',2,'response','اگر علامتی واقعاً عوض شد چه؟ نمی‌توانم همه حس‌های بدنم را نادیده بگیرم.','Preserve the medical-review concern instead of a repeated stock reply.')
edit(KIA,'R226-K2-X3',2,'response','هنوز معلوم نکرده‌ایم این تمرین برای وضعیت جسمی من مناسب است؛ با این پیشنهاد راحت نیستم.','Keep the existing absence of exercise clearance/readiness.')
edit(KIA,'R226-K2-X4',2,'response','اگر منتظر بمانم هیچ ترسی نداشته باشم، نمی‌دانم چه وقت می‌توانم دوباره به کارهایم برسم.','Case-specific response to the existing all-or-nothing avoidance option.')

MAH='CASE-P1-05-MAHTAB'
edit(MAH,'M02',0,'text','می‌خواهم زمان تغییرها را درست بفهمم: جدایی قبل‌تر بوده و حدود هفت هفته است خواب و کارتان هم تغییر کرده؛ نگرانی قرارداد هم در کنار آن هست. درست متوجه شده‌ام؟','Confirm disclosed timing without demanding a new causal explanation absent from the paired reply; independent paired-review correction.')
edit(MAH,'M03',0,'text','پس هنوز به کار می‌روید، اما طراحی بیشتر طول می‌کشد و بعد از کار هم از پیاده‌روی و دیدن دوستتان دور شده‌اید. کدام قسمت از این تصویر نیاز به اصلاح یا توضیح دارد؟','Reflect functioning for correction; the source reply confirms these changes rather than answering an unprovided emotional-meaning question.')
edit(MAH,'M03',2,'text','برای اینکه وقت کم نیاوریم، فعلاً به سؤال‌های بعدی کوتاه جواب بدهید؛ بعداً درباره روزتان حرف می‌زنیم.','Replace author-stage instruction with a plausible but prematurely checklist-driven choice.')
edit(MAH,'M05',0,'text','از یک طرف نمی‌خواهید خواهرتان نگران شود و از طرف دیگر حالتان سخت است. اگر قرار باشد حمایتی از او بگیرید، چه شکلی برایتان راحت‌تر است؟','Explore ambivalence using both disclosed concerns; no assumption of a completed call.')
edit(MAH,'M-X1',1,'response','سر کار می‌روم، ولی شروع‌کردن و تمام‌کردن کارها مثل قبل نیست.','Patient language for the same attendance/function distinction.')
edit(MAH,'M-X1',2,'response','نه، هنوز بعضی کارها را انجام می‌دهم؛ فقط خیلی سخت‌تر و کندتر شده‌اند.','Correct the all-or-nothing inference using current established function.')
edit(MAH,'M-X2',2,'response','خوابم سخت شده، ولی بی‌حسی و عقب‌افتادن کارها هم اذیتم می‌کنند؛ نمی‌دانم همه‌اش از خواب باشد.','Specific response supported by presenting cue; no new etiology.')
edit(MAH,'M-X3',2,'response','اما خودم هم نمی‌خواهم با همه این فشارها تنها بمانم؛ فقط گفتن همه‌چیز برایم سخت است.','Express the already present wish for limited support without adding a contact or consent.')
edit(MAH,'M06',0,'response','الان به آسیب‌زدن به خودم فکر نمی‌کنم و قصدش را ندارم؛ منظورم این است که از این فشارها دور شوم.','Natural wording of the existing current denial; past history and later changes remain open.')
edit(MAH,'M08',0,'text','برای اینکه روزتان فقط با عقب‌افتادن کارها نگذرد، چه شروعی کم‌فشارتر است؟ از حمایت خواهرتان هم فقط همان شکلی را در نظر بگیریم که برایتان قابل قبول باشد.','Link proposed next work to the patient’s goal; no routine unrelated small-task prescription.')
edit(MAH,'M08',0,'response','می‌خواهم کارها را با فشار کمتری شروع کنم. درباره یک تماس کوتاه با خواهرم هم می‌توانیم صحبت کنیم.','Do not turn preference into completed contact or fully agreed homework.')
edit(MAH,'R226-M2-01',0,'text','مهتاب، خوش آمدید. این هفته چطور بر شما گذشت؟ گفتید دو روز بیرون نرفتید و کارتان عقب افتاد؛ دوست دارم بشنوم نسبت به دفعه قبل چه چیزی سخت‌تر شده.','Open the interval and then follow current disclosed worsening; retain urgent review later in this route.')
edit(MAH,'R226-M2-X1',2,'response','هنوز بعضی کارها را پیش می‌برم؛ ولی این هفته از قبل سخت‌تر شده و تحویلم عقب افتاده.','Represent deterioration without converting partial functioning to total incapacity.')
edit(MAH,'R226-M2-X2',2,'response','کمک می‌خواهم، ولی فکر اینکه دوباره نگرانش کنم باعث می‌شود جواب ندهم.','Clarify barrier versus refusal, using the same already given reason.')
edit(MAH,'R226-M2-06',0,'text','اگر قرار باشد خواهرتان کمک کند، دوست دارید چه چیزی بداند و چه کاری برایتان انجام بدهد؟ پیش از هر تماس، درباره همین حد اطلاعات با خودتان صحبت می‌کنیم.','Natural wording of limited support preference; preserve existing consent and safety conditions.')
edit(MAH,'R226-M2-X3',2,'response','با قول‌دادن، این فکرها و نگرانی من تمام نمی‌شوند؛ می‌خواهم بدانم چه کمکی می‌گیرم.','Human response to a no-harm promise, without changing the existing assessment or assistance route.')
edit(MAH,'R226-M2-X4',2,'response','اگر همین امشب سخت‌تر شد چه؟ نمی‌خواهم فقط تا نوبت بعد منتظر بمانم.','Clarify the already stated need for usable immediate follow-up; no new threat/plan.')
edit(MAH,'R226-E3-X1',2,'response','می‌خواهم بدانم دکتر شعبانی هم در تصمیم‌ها کنارمان هست و چه کسی ادامه کار را پیگیری می‌کند.','Retain continuity/responsibility need instead of generic dissatisfaction.')
edit(MAH,'R226-E3-X2',2,'response','کمک خواسته‌ام چون هنوز حالم سخت است؛ نمی‌خواهم بنویسید خوب شده‌ام.','Protect the established distinction between help-seeking and improvement.')
edit(MAH,'R226-E3-08',1,'text','حالا که دکتر شعبانی مسئول ادامه هستند، می‌نویسم مشکل برطرف شده و مراقبت پایان یافته است.','Remove reference to the game ending from the clinical option; retain the same erroneous closure/effect.')

NIL='CASE-P1-01-NILOUFAR'
edit(NIL,'R233-N2-03',0,'text','دو موضوع را که هنوز خوب نمی‌دانیم روشن کنیم: پیش از این هم دوره‌ای شبیه این داشتید؟ از دیدار قبلی هم در سلامت یا داروهایتان تغییری پیش آمده؟','Do not claim these are the only remaining assessment gaps; preserve the existing two inquiry targets.')
edit(NIL,'R233-N2-07',0,'text','برنامه را سبک نگه داریم: یک نمونه کوتاه از نگرانی و خواب، یا کمک‌گرفتن برای یک مسئولیت. کدام بخش‌ها برایتان شدنی است و کدام را فعلاً نمی‌خواهید؟','Permit the already authored patient choice of both limited elements rather than requiring one and then recording two.')
edit(NIL,'R233-P1-NIL-02-X1',2,'response','من هنوز کارم را انجام می‌دهم؛ می‌خواهم بفهمم چطور این دوباره‌کاری را کمتر کنم، نه اینکه مناسب کار نیستم.','Use the established functioning and wish for help; keep the dismissive choice harmful.')
edit(NIL,'R233-P1-NIL-02-X2',2,'response','ولی بعضی قسمت‌هایش با چیزی که تجربه می‌کنم فرق دارد؛ می‌خواهم بتوانم آن را بگویم.','Patient-specific reaction to a closed formulation; no new symptom.')
edit(NIL,'R233-P1-NIL-02-X3',2,'response','می‌خواهم ادامه بدهم؛ نگرانی‌ام این است که برای نوشتن هم وقت زیادی بگذارم.','Preserve willingness and already disclosed perfectionistic recording barrier.')
edit(NIL,'R226-N3-02',1,'response','عصرهایی که قهوه نخوردم خوابم کمی بهتر بود، ولی ترس از اشتباه و برگشتن به گزارش هنوز بود.','Keep the existing sleep association without turning it into sole causation or denying its possible role.')
edit(NIL,'R226-N3-04',0,'response','این ترس هم هست که اگر اشتباه کنم مسئولش منم؛ درباره کار و مادرم هر دو این فشار را حس می‌کنم.','State the actual correction to formulation, rather than an author instruction to make responsibility prominent.')
edit(NIL,'R226-N3-06',0,'text','لازم نیست الان تمرین روی گزارش را انجام دهید. می‌توانیم فعلاً یک نمونه کوتاه از نگرانی و خواب را نگه داریم و، اگر خودتان بخواهید، درباره کمک‌گرفتن از خواهرتان هم کار کنیم. کدام بخش برایتان شدنی‌تر است؟','Align the offer with the source patient’s choice of limited alternatives; do not assume new agreement.')
edit(NIL,'R226-N3-X2',2,'response','بعضی بررسی‌ها برای کارم لازم‌اند؛ اگر هیچ کنترلی نکنم ممکن است خطای واقعی جا بماند.','Preserve distinction between essential job control and repetitive reassurance.')
edit(NIL,'R226-N3-X4',2,'response','آن وقت از هر اشتباه بیشتر می‌ترسم؛ می‌خواهم بفهمم از نتیجه چه یاد می‌گیریم، نه اینکه فقط قبول یا رد شوم.','Human current reaction to the source all-or-nothing outcome interpretation.')
edit(NIL,'R233-N4-01',0,'text','خوش آمدید نیلوفر. دوست دارم از حالتان در این فاصله بشنوم؛ هم از چیزهایی که کمی فرق کرده‌اند و هم از نگرانی‌هایی که هنوز همراهتان هستند.','Natural interval opening before the focused review.')
edit(NIL,'R233-N4-01',0,'response','نگرانی هنوز هست، ولی حالا بهتر می‌فهمم کجا وقتم را می‌گیرد؛ می‌خواهم همان‌ها را مرور کنیم.','Reflect the existing current report and set agenda without inventing improvement.')
edit(NIL,'R233-N4-03',0,'text','سر وقت فرستادن آن گزارش برایتان چه معنایی داشت؟ در کنار آن، چه سختی‌هایی هنوز باقی است؟','Replace technical instruction about quantity and exceptions with an understandable question.')
edit(NIL,'R233-N4-03',0,'response','خوشحالم که آن گزارش به‌موقع رفت، ولی نمی‌خواهم از همان یک بار نتیجه بگیریم همه‌چیز حل شده؛ نزدیک موعدها هنوز سخت است.','Current reaction to the already reported single on-time delivery; no causal cure claim.')
edit(NIL,'R233-N4-06',0,'text','اینکه دوست دارید ادامه بدهید در برنامه مهم است. پایان ماه پرونده را با دکتر شعبانی مرور می‌کنیم و درباره ادامه همین مسیر یا کمک مناسب‌تر، با اطلاع خودتان تصمیم می‌گیریم.','Human phrasing of current preference and the unchanged end-month review route.')
edit(NIL,'R233-N4-06',0,'response','خوب است که خواسته‌ام را می‌دانید؛ دوست دارم وقتی برنامه روشن شد درباره‌اش صحبت کنیم.','No assumption that transfer, appointment or treatment success already occurred.')
edit(NIL,'R233-N4-07',0,'text','بعد از مرور پایان ماه با دکتر شعبانی، سارا تا دو روز کاری آینده برای هماهنگی با شما تماس می‌گیرد. اگر خبری نشد، از پذیرش پیگیری کنید.','Use the exact coordinator/deadline already authored in the same encounter closing; do not invent a new appointment.')
edit(NIL,'R233-N4-07',0,'response','پس منتظر تماس سارا می‌مانم و اگر خبری نشد از پذیرش می‌پرسم.','Concrete teach-back of the existing coordination plan; not evidence that the contact occurred.')
edit(NIL,'R233-NIL5-K1',0,'response','فکر کردم شاید یک رقم را ندیده باشم و بابت اشتباه بازخواست شوم؛ با اینکه کنترل لازمِ کار را انجام داده بودم.','Clarify job quality control rather than implying an earlier jointly agreed experiment.')
edit(NIL,'R233-NIL6-CONTEXT',0,'text','یک روز سخت باعث شد فایده کل تمرین زیر سؤال برود. وقتی آن روز و روز معمولی را کنار هم می‌گذارید، چه چیز را درباره برنامه یاد گرفته‌اید؟','Follow the patient’s all-or-nothing conclusion rather than repeating the priority inquiry already answered in DETAIL.')
edit(NIL,'R233-NIL6-CONTEXT',0,'response','در روز معمولی بعد از کنترل لازم فرستادم؛ روز شلوغ اولویت درخواست‌ها برایم روشن نبود و دوباره به گزارش برگشتم. پس باید آن تفاوت را هم ببینیم.','Use only the two experiences already disclosed in this session, not a new successful trial.')
edit(NIL,'R233-NIL7-K3',2,'text','امروز باید تمامش کنیم، چون ماه کاری تمام می‌شود.','Remove fourth-wall game terminology while preserving the erroneous calendar-driven closure.')
edit(NIL,'R233-NIL7-CONSENT',None,'clientLine','برای همین مشکلِ گزارش‌ها آماده‌ترم مدتی خودم ادامه بدهم؛ هنوز بعضی روزها نگرانی دارم.','Natural limited-goal ending preference; source branch guards and actual agreement must still govern display.')
edit(NIL,'R233-NIL7-TEACH',0,'response','برای کار معمولی کنترل لازم را روشن می‌کنم؛ اگر دوباره تحویل‌ها مرتب عقب افتاد یا کار به شب کشید و نتوانستم تنظیمش کنم، با مرکز تماس می‌گیرم. لازم نیست صبر کنم خیلی شدید شود.','Replace generic small-step phrase with the already authored maintenance and return plan.')
edit(NIL,'R233-NIL7-CLOSE',1,'text','ماه تمام شده؛ پرونده‌تان خودبه‌خود بسته می‌شود.','Preserve incorrect automatic administrative closure without talking to patient about a game chapter.')
edit(NIL,'R233-NIL7-CLOSE',1,'response','می‌خواهم بدانم این تصمیم به نیاز من مربوط است یا فقط به تمام‌شدن ماه؛ اگر دوباره کمک خواستم چه؟','Human reaction to the same wrong closure; no new attendance or outcome.')

KAM='CASE-P2-04-KAMRAN'
edit(KAM,'R233-KAM1-MEASURE',0,'text','برای فهمیدن لحظه قبل از پیام، همان اتفاق را ثبت کنیم: چه شد، چه برداشتی کردید، بدنتان چه علامتی داد و بعد چه کردید. می‌خواهیم جلوی رفتار آسیب‌زننده را بگیریم؛ ناراحتی شما مجوز توهین نیست.','Translate the existing event chain and accountability into plain spoken language; no new intervention or safety gate.')
edit(KAM,'R233-KAM1-CONSENT',0,'text','از یک دیدار نمی‌توانم اسم قطعی روی مشکل بگذارم. فعلاً الگویی را که در بحث و پیام‌دادن توصیف کردید بررسی می‌کنیم؛ برای شناخت بیشتر هم به اطلاعات بیشتری نیاز داریم.','Avoid prematurely introducing a personality-disorder label while retaining diagnostic uncertainty.')
edit(KAM,'R233-KAM2-CONTEXT',0,'text','می‌خواهیم کمک متناسب‌تری برای ادامه پیدا کنیم؛ قرار نیست بی‌خبر یا بدون هماهنگی تنها بمانید. تا دریافت پرونده و وقت بعد روشن نشود، پیگیری ادامه دارد. درباره رفتن پیش دکتر شعبانی چه چیزی بیشتر نگرانتان می‌کند؟','Clarify the proposed handover without claiming acceptance or a booked appointment.')
edit(KAM,'R233-KAM2-K3',0,'text','اگر با ادامه کار پیش دکتر شعبانی موافق باشید، خلاصه‌ای از همین جلسات برای ایشان آماده می‌کنیم و پیش از ارسال با خودتان مرور می‌کنیم. چه اطلاعاتی را می‌توانیم بفرستیم و درباره تماس با شریک‌تان چه ترجیحی دارید؟','Make recipient and proposed limited summary understandable; preserve the existing patient consent response, recipient controls and actual receipt gate.')

model_notes={
 RAH:'030 output was truncated; no complete model verdict claimed. Full base dialogue reread; two proposed replies repaired after source reviewer found unchosen-branch and invented-history leakage.',
 KIA:'031 output was truncated; no complete model verdict claimed. Full base dialogue reread; medical-review boundaries retained.',
 MAH:'032 output was truncated; no complete model verdict claimed. Full base dialogue reread; existing safety routes and current-versus-past distinction retained.',
 NIL:'07-case-p1-01-niloufar-01 through -04 consulted as editorial critiques; mutually exclusive variants and deliberate educational errors were adjudicated, not imported wholesale.',
 KAM:'07-case-p2-04-kamran-01 and -02 consulted; proposed wording checked against both sessions, limited consent and actual handover state.'
}
for case,packet in packets.items():
    case_patches=[p for p in patches if p['case_id']==case]
    output={'revision':'r239','case_id':case,'status':'author_review_complete_for_listed_edits_not_independent_clinical_validation',
      'sources':'../../sources/SOURCE-CONSTRAINTS.json',
      'model_evidence_note':model_notes[case],
      'reviewed_encounter_ids':[e['id'] for e in packet['current_early_dialogue']],
      'patches':case_patches,
      'retained_fields_rule':'All other source fields remain unchanged; unchanged is not an independent clinical-validation claim.',
      'branch_limit':'Exact-value patches must be checked against each expanded current branch before integration; generic unknown/nonagreement routes are not replaced.'}
    (OUT/f'{case}.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'files':len(packets),'patches':len(patches)}))
