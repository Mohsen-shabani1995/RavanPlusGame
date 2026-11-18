from pathlib import Path
import json,copy
root=Path(__file__).resolve().parents[2];base=root/'docs/game-design/phase-4-adult-individual/authored-r237'
files=['case-shiva.json','case-nima.json','PAR.json','SAM.json'];data={f:json.loads((base/f).read_text(encoding='utf-8')) for f in files};ss={s['id']:s for d in data.values() for s in d['sessions']};edits=[]
def turn(sid,suffix):return next(t for t in ss[sid]['turns'] if t['id'].endswith(suffix))
def replace_strings(x,a,b):
 if isinstance(x,dict):
  for k,v in x.items():
   if isinstance(v,str):x[k]=v.replace(a,b)
   else:replace_strings(v,a,b)
 elif isinstance(x,list):
  for v in x:replace_strings(v,a,b)
def choice(sid,suffix,quality,text=None,reply=None):
 t=turn(sid,suffix);c=next(c for c in t['choices'] if c['quality']==quality);old=copy.deepcopy(c)
 if text is not None:
  oldtext=c['text'];replace_strings(t,oldtext,text);c['text']=text
 if reply is not None:
  oldreply=c['reply'];replace_strings(t,oldreply,reply);c['reply']=reply
 edits.append({'sessionId':sid,'turnId':t['id'],'change':'cue-choice-reply coherence/plain speech','choiceId':c['id']})
# Shared focus is offered after hearing the interval; the patient can clarify the priority.
agendas={
'P4-W2-SHI-07':'از حرفتان دو موضوع می‌شنوم: فشار کار در شب و حال روز بعد. موافقید اول خبر تازه درباره تعادل و دارو را روشن کنیم، بعد به پیام‌های کاری و خواب برسیم؟',
'P4-SHI-ACTIVE-D19':'برای فهمیدن این تفاوت، دو شب مشخص را کنار هم بگذاریم؟ بعد ببینیم کدام تغییر با شرایط شما شدنی و ایمن است.',
'P4-SHI-ACTIVE-D26':'نگرانی درباره فردا وقت زیادی از شب شما را می‌گیرد. موافقید یک پیش‌بینی مشخص را با اتفاق روز بعد مقایسه کنیم؟',
'P4-SHI-ACTIVE-D33':'می‌خواهم بدون مقصر دانستن شما، ببینیم چه چیزی اجرا شد، چه مانعی بود و چه کمکی هنوز لازم است. این اولویت با خواسته امروزتان جور است؟',
'P4-SHI-ACTIVE-D41':'موافقید یک شب شلوغ را بررسی کنیم و برنامه را با همان شرایط تنظیم کنیم، به‌جای اینکه همه تغییرهای قبلی را کنار بگذاریم؟',
'P4-W7-SHI-08':'موافقید خواب، حال روز و اثر کارهایی را که امتحان کرده‌اید کنار هم مرور کنیم و بر اساس نیاز باقی درباره ادامه تصمیم بگیریم؟',
'P4-SHI-ACTIVE-D54':'امروز هم مانع خواب را کار کنیم و هم راه پیگیری بعدی را روشن کنیم؟ اگر موضوع دیگری برایتان مهم‌تر است بگویید.',
'P4-W1-NIM-07':'برای اینکه وقت خانه کمتر صرف شک شود، موافقید موقعیت‌ها را مرتب کنیم و یک تمرین متناسب انتخاب کنیم؟ کنترل لازم کارتان سر جایش می‌ماند.',
'P4-W2-NIM-08':'موافقید امروز از همین دلخوری با همسرتان شروع کنیم و فرق همراهی‌خواستن با گرفتن تضمین درباره فایل را روشن کنیم؟',
'P4-W3-NIM-09':'برای همان اشتباه معمول، فرق اصلاح لازم و بازخوانی اضافه را بررسی کنیم؟ اگر تمرین کردیم، روی نمونه بی‌پیامد خواهد بود.',
'P4-W4-NIM-10':'موافقید ببینیم فشار تحویل چه اثری روی وارسی، خواب و وقت خانه می‌گذارد تا برنامه برای همان روزها قابل استفاده باشد؟',
'P4-W5-NIM-11':'می‌توانیم یک پیام داخلی غیرحساس را بررسی کنیم و کنترل لازم را از تکرار اضافه جدا کنیم. این موضوع برای امروز مناسب شماست؟ اجرای بیرون جلسه را جدا با هم انتخاب می‌کنیم.',
'P4-W6-NIM-12':'می‌خواهم هم تجربه پیام کاری را بشنوم و هم شک‌های خانه را دقیق‌تر بفهمم. از کدام شروع کنیم که موضوع مهمی از قلم نیفتد؟',
'P4-NIM-ACTIVE-D43':'موافقید امروز همان مرور ذهنی بعد از کنترل را بررسی کنیم؟ درباره قدم بعد هم با توجه به آمادگی شما و شرایط واقعی تصمیم می‌گیریم.',
'P4-NIM-ACTIVE-D50':'موافقید تغییرهایی را که در کار و خانه دیده‌اید کنار دشواری‌های باقی بگذاریم و برای ادامه هدف مشخصی انتخاب کنیم؟'
}
for sid,text in agendas.items():
 t=turn(sid,'AGENDA');t['therapistText']=text;edits.append({'sessionId':sid,'turnId':t['id'],'change':'shared agenda follows update/bridge'})
# Give summaries a response to the actual summary rather than repeating the earlier REFLECT verbatim.
summary={
'P4-W2-SHI-07':'بله، فقط کم‌خوابی نیست؛ وقتی کار شب تمام نمی‌شود فرصت خوابم هم کم می‌شود. می‌خواهم همین فرق در برنامه بماند.',
'P4-SHI-ACTIVE-D19':'متوجه‌ام؛ اول کار را از تخت جدا کنم. هنوز درباره بلندشدن در شب با این تعادل راحت نیستم.',
'P4-SHI-ACTIVE-D26':'اینکه فردا ممکن است سخت باشد را می‌فهمم؛ می‌خواهم ببینم واقعاً چه می‌شود، نه اینکه از شب همه روز را خراب‌شده بدانم.',
'P4-SHI-ACTIVE-D33':'همین است؛ بعضی کارها را نتوانستم انجام بدهم، بعضی را هم انجام دادم و کافی نبود. دوست دارم هر دو دیده شوند.',
'P4-SHI-ACTIVE-D41':'برایم روشن‌تر شد که شب پرکار لازم نیست همه برنامه را دور بریزم؛ هنوز می‌توانم کار را به تخت نبرم.',
'P4-W7-SHI-08':'بعضی تغییرها کمک کرده، ولی برای مشکل باقی هنوز کمک می‌خواهم. نمی‌خواهم فقط چون چند جلسه آمده‌ام بگوییم تمام شده.',
'P4-SHI-ACTIVE-D54':'می‌خواهم یادداشت فقط کار فردا را یادآوری کند؛ نه اینکه جواب کاملش را همان شب بسازم. مسیر پیگیری خواب هم هنوز باید روشن بماند.'
}
for sid,reply in summary.items():turn(sid,'SUMMARY')['patientText']=reply
# Workplace report already heard at the bridge must not be contradicted or asked again.
sid='P4-W2-SHI-07';t=turn(sid,'Q02')
t['cueVariantsByEntry']={
'completed':'از مسئولم پرسیدم، اما هنوز درباره پیام‌های عادی شب ابهام دارم؛ می‌خواهم حد انتظار را روشن‌تر بفهمم.',
'partial':'سؤال را نوشته‌ام ولی هنوز گفت‌وگو نکرده‌ام؛ می‌خواهم بدانم دقیقاً چه انتظاری را روشن کنم.',
'notDone':'از کم‌تعهد به نظر رسیدن می‌ترسم؛ دوست دارم پرسیدنم برای روشن‌شدن کار باشد، نه دعوا.',
'notAgreed':'قبل از اینکه برنامه‌ای را قبول کنم، می‌خواهم بفهمم چطور می‌شود درباره انتظار محل کار حرف زد.',
'unknown':'هنوز برای خودم روشن نیست کدام انتظار کاری را پرسیده‌ام و کدام مبهم مانده است.'}
choice(sid,'Q02','appropriate','چه چیزی را باید درباره نوع پیام و زمان پاسخ روشن کنید تا بدانید شب چه انتظاری از شما دارند؟','می‌توانم بپرسم کدام پیام باید همان شب پاسخ بگیرد، چه کسی فوریتش را مشخص می‌کند و چه چیزی تا صبح می‌ماند.')
for c in t['choices']:
 if c['quality']=='appropriate':c['replyVariantsByEntry']={k:c['reply'] for k in t['cueVariantsByEntry']}
t['cue']=t['cueVariantsByEntry']['unknown']
t['clinicalPurpose']='پس از شنیدن گزارش واقعی شاخه ورود، ابهام باقی درباره انتظار کاری روشن شود؛ سؤال انجام‌شدن دوباره پرسیده یا گزارش قبلی نقض نشود.'
edits.append({'sessionId':sid,'turnId':t['id'],'change':'five entry reports stay coherent; no forced unperformed homework'})
# Scheduling is a clinical recommendation here; actual consent/booking comes later.
schedule={
'P4-W2-SHI-07':'برای مشکل فعلی، پیشنهادم مرور نزدیک در هفته آینده است تا پاسخ محل کار، خواب و پیگیری تعادل را کنار هم ببینیم. درباره امکان آمدنتان هم پیش از پایان هماهنگ می‌کنیم.',
'P4-SHI-ACTIVE-D26':'پیشنهادم این است در دیدار بعد همان پیش‌بینی و اتفاق روز بعد را کنار هم بگذاریم. اگر برنامه کمکی نکرد، دلیلش برایمان مهم است؛ لازم نیست فقط خبر خوب بیاورید.',
'P4-SHI-ACTIVE-D33':'برای بعضی بخش‌ها هنوز جواب روشنی نداریم. بهتر است نتیجه پیگیری و تجربه همین برنامه را با فاصله نزدیک مرور کنیم تا تصمیم بعدی بر اساس وضعیت شما باشد.',
'P4-SHI-ACTIVE-D41':'پیشنهادم مرور نزدیک در هفته آینده است: برنامه شب شلوغ چه کمکی کرده و برای مشکل باقی چه نیازی دارید؟ زمان نوبت را با امکان آمدنتان هماهنگ می‌کنیم.',
'P4-W7-SHI-08':'اگر درمان همین‌جا ادامه دارد، برای مشکل باقی پیگیری نزدیک پیشنهاد می‌کنم. اگر نوبت همکار دیگری مشخص شد، با شما هماهنگ می‌کنیم چه کسی چه بخشی را پیگیری کند.'
}
for sid,text in schedule.items():choice(sid,'Q08','appropriate',text)
# A new home example names the situation before asking about its mechanism.
choice('P4-W6-NIM-12','Q01','appropriate','درباره پیام کاری چه نگرانی‌ای بیشتر شما را به بررسی دوباره می‌کشاند؟ اگر امتحانش نکردید، از همان چیزی بگویید که جلوی شروع را گرفت.')
turn('P4-W6-NIM-12','Q01')['cue']='درباره پیام کاری هنوز می‌ترسم زمان یا مخاطب را اشتباه نوشته باشم؛ می‌خواهم این نگرانی را هم توضیح بدهم.'
turn('P4-W6-NIM-12','Q02')['cue']='در خانه بعد از خاموش‌کردن اجاق از آن عکس می‌گیرم؛ بعد می‌ترسم عکس مربوط به بار قبلی باشد.'
# Restore the sound context when a broad opening no longer supplies it.
turn('P4-W2-PAR-06','D01')['cue']='وقتی صدای ترمز می‌شنوم، حس تقصیر هم برمی‌گردد؛ همین فکر بیشتر از خود صدا آزارم می‌دهد.'
choice('P4-W2-PAR-06','D01','appropriate','صدای ترمز آن حس را برمی‌گرداند. موافقید امروز ببینیم چطور از شنیدن صدا به این نتیجه می‌رسید که مقصر بوده‌اید؟')
# Preparing/sending a request must not turn into a forced assumption that it was never sent.
turn('P4-SAM-ACTIVE-D25','D01')['cue']='همان موقع که می‌خواهم از همکارم کمک بخواهم با خودم می‌گویم خودش کار دارد؛ این فکر تصمیمم را سخت می‌کند.'
choice('P4-SAM-ACTIVE-D25','D01','appropriate','شما برای چه کمک مشخصی به او نیاز دارید، و درباره واکنشش چه چیزی می‌دانید یا حدس می‌زنید؟')
for name,d in data.items():
 for s in d['sessions']:
  b=s['turns'][1];variants=s.get('entryVariants') or b.get('dialogueVariants')
  if name in ['PAR.json','SAM.json']:
   old=variants['unknown'];subject=b['therapistText'].split('درباره ',1)[-1].split(' است.',1)[0]
   old['therapistText']='پیش از برنامه تازه، یادداشت جلسه قبل درباره '+subject+' را با هم نگاه کنیم. چه بخشی را یادتان هست که خودتان پذیرفته بودید؟'
   old['patientText']='موضوع '+subject+' یادم هست، ولی نمی‌خواهم چیزی را که دقیق یادم نیست انجام‌شده بگویم؛ اول همان قرار را روشن کنیم.'
   b['therapistText']=old['therapistText'];b['patientText']=old['patientText']
  s['openingReview']['additionalChecks']=['five prior-agreement branches','main cue-choice-reply chain','case-specific task','actual appointment closing']
 d['editorialReview']={'round':237,'scope':'All 29 assigned sessions read for opening order and cue-choice-reply continuity; targeted repairs recorded in reports/round-237/b-edits.json','clinicalValidation':'Internal editorial review only; independent clinician review remains open.'}
 (base/name).write_bytes((json.dumps(d,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
(root/'reports/round-237/b-edits.json').write_bytes((json.dumps(edits,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
