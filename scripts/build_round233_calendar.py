"""Publish the reviewed authoring schedule from case manuscripts, never from runtime saves."""
from pathlib import Path
import json,re,zipfile,collections
R=Path(__file__).resolve().parents[1];P=R/'docs/game-design/phase-4-adult-individual';A=P/'authored-r233'
identities=json.loads((R/'docs/game-design/systems/CASE-ID-ALIASES-R233.json').read_text(encoding='utf-8'))['cases']
canonical={alias:c['canonicalCaseId'] for c in identities for alias in c['aliases']}
checkpoint=R/'backups/round-233-before-content-repair-20261116/CONTENT-SOURCE-CHECKPOINT.zip'
with zipfile.ZipFile(checkpoint) as z:
 old=z.read('docs/game-design/phase-4-adult-individual/PHASE4-EIGHT-WEEK-INTEGRATED-CALENDAR-V1.md').decode('utf-8-sig')
base=set()
for line in old.splitlines():
 if re.match(r'\| D\d+ \d\d:\d\d \|',line):
  parts=[x.strip() for x in line.split('|')[1:-1]]
  if 'STORY' not in parts[1] and 'FOLLOWUP' not in parts[1]:base.add(parts[1])
assert len(base)==45, len(base)
slots=[];clinical_events=[]
for p in sorted(A.glob('*.json')):
 x=json.loads(p.read_text(encoding='utf-8-sig'))
 if 'caseId' not in x or 'sessions' not in x:continue
 for event in x.get('newFictionalEvents',[]):
  clinical_events.append({'caseId':x['caseId'],'source':p.name,**event})
 for s in x['sessions']:
  slots.append({'id':s['id'],'caseId':x['caseId'],'canonicalCaseId':canonical[x['caseId']],'name':x['displayName'],'day':s['day'],'time':s['time'],
   'durationMinutes':s['durationMinutes'],'kind':'base' if s['id'] in base else 'conditional_followup' if 'FAR-FOLLOWUP' in s['id'] else 'conditional_active_continuation',
   'eligible_only':True,'eligibility':s['eligibility'],'predecessor':s.get('predecessor'),
   'counter':'actual_completed_unique_contacts_not_slot_suffix','focus':s['focus'],'source':p.name})
assert base<={s['id'] for s in slots},base-{s['id'] for s in slots}
assert len(slots)==68,len(slots)
assert all(s['durationMinutes']==45 for s in slots)
assert max(collections.Counter(s['day'] for s in slots).values())<=2
assert len({(s['day'],s['time']) for s in slots})==len(slots)
slots.sort(key=lambda x:(x['day'],x['time']))
supdays=[5,12,19,27,33,40,47,56]
manifest={'revision':'p4-r233','status':'authored_schedule_not_runtime','chapter_story_days':56,
 'base_slots':45,'conditional_active_slots':20,'conditional_farhad_followup_slots':3,'max_possible_therapy_slots':68,
 'all_slots_conditional_on_actual_care_state':True,'case_count':11,'slots':slots,
 'conditional_clinical_events':clinical_events,
 'supervision':[{'id':f'P4-SUP-{i:02d}','legacy_alias':f'SUP4-{i:02d}','day':d,'time':'16:30','story_minutes':30,'monthly_review':i in (4,8),'review_window':'after_previous_actual_supervision_through_current_time_not_week_label'} for i,d in enumerate(supdays,1)],
 'confidentiality_event':{'id':'P4-STORY-MAH-CONF-01','day':31,'time':'15:30','kind':'nonbillable_story_event','duration_minutes':10},
 'notifications':[{'case':'مهین','day':4,'time':'16:00','before_first_encounter':True},{'case':'حمید','day':24,'time':'16:00','before_first_encounter':True},{'case':'مریم','day':32,'time':'15:00','before_first_encounter':True}],
 'professional_introduction':{'prepare_day':18,'review_day':19,'before_supervision':True},
 'boundary_example':{'case':'فرهاد','chapter4_due_day':58,'chapter5_due_day':2,'old_day24_slot':'rescheduled_same_service_not_duplicate'},
 'inactive_features_do_not_gate_progress':True,'route':'AUTHORED'}
(A/'SCHEDULE-R233.json').write_bytes((json.dumps(manifest,ensure_ascii=False,indent=2)+'\n').encode())
parts=['# تقویم یکپارچه فصل چهارم\n',
'دور۲۳۳؛ هشت هفته داستانی، ماه‌های چهارم و پنجم. این تقویم از متن جلسات تألیفی می‌آید و اجرای بازی یا تأیید مستقل بالینی نیست. [رجیستری زمان و شرط‌ها](authored-r233/SCHEDULE-R233.json) و [متن پرونده‌ها](authored-r233/README.md) مرجع ساخت بعدی‌اند.\n',
'۴۵جایگاه پایه،۲۰جایگاه شرطی برای درمان فعال و۳پیگیری شرطی فرهاد داریم: حداکثر۶۸ملاقات قابل انتخاب در شاخه‌ها، با۱۱مراجع. **همه این ملاقات‌ها برای هر بازیکن اجباری نیستند.** پایان معتبر، انتقال یا فاصله‌گذاری موجه، نوبت نامربوط و درآمد آن را حذف می‌کند. تعداد بیشتر، جای کیفیت یا دوز روش را نمی‌گیرد.\n',
'همه ملاقات‌های درمانی۴۵دقیقه داستانی‌اند؛ دقیقه جزء روش و دریافت واقعی مستقل ثبت می‌شوند. عدد انتهای شناسه، شماره قطعی تماس نیست. شماره نمایشی از رویداد واقعی و تماس‌های قبل از ارجاع جدا محاسبه شود. حداکثر دو ملاقات درمانی در هر روز است.\n',
'## ترتیب و شرط‌ها\n',
'مرور پرونده و یادداشت‌های سوپرویژن پیش از هر جلسه؛ شروع انسانی، مرور توافق واقعی، هدف مشترک، کار درمانی اختصاصی و جمع‌بندی؛ سپس فرم یادداشت مرحله‌ایِ ابتدا خالی و کمک‌نگارش اختیاری. گفت‌وگوی کامل در نمای پرونده چاپ نمی‌شود. برنامه مسئولیت/موعد در داده و تقویم حفظ می‌شود؛ کادرهای حذف‌شده به فرم بازیکن برنمی‌گردند.\n',
'مسیر ادامه فعال، تماس‌های مستقل زیر را دارد؛ اگر وضعیت به تماس نزدیک‌تر نیاز داشته باشد، مرور مسئول حاضر و برنامه متناسب مقدم بر slotعادی است. فاصله طولانی بدون دلیل، رضایت و راه تماس زودتر پذیرفته نمی‌شود. هماهنگی/عدم حضور/سوپرویژن جلسه درمان یا درآمد نیست.\n']
for week in range(1,9):
 rows=[s for s in slots if (s['day']-1)//7+1==week]
 parts += [f'## هفته {week}\n','| روز و ساعت | مراجع | شناسه محتوا | جایگاه | هدف جلسه |\n|---|---|---|---|---|']
 for s in rows:
  kind={'base':'پایه، با شرط معتبر','conditional_followup':'پیگیری شرطی فرهاد','conditional_active_continuation':'ادامه فعال، شرطی'}[s['kind']]
  parts.append(f"| D{s['day']:02d} · {s['time']} | {s['name']} | `{s['id']}` | {kind} | {s['focus']} |")
 parts.append(f'\nسوپرویژن {week}، D{supdays[week-1]:02d} ساعت۱۶:۳۰'+('؛ همراه مرور ماهانه.' if week in (4,8) else '.'))
parts += ['\n## پیام‌ها و رویدادها\n',
'پیام بازگشت مهین D04 ساعت۱۶ پیش از ملاقاتD05، درخواست حمید D24 پیش ازD26 و معرفی داخلی مریم D32 ساعت۱۵ پیش ازD33 می‌رسد. پیام‌ها ابتدا خوانده‌نشده‌اند؛ اعلان و نوبت به همان پرونده وصل‌اند. در مقدمه همه ورودهای آینده فاش نمی‌شوند.\n',
'معرفی حرفه‌ای درD18 آماده و پیش ازسوپرویژنD19 مرور می‌شود. رخداد محرمانگی D31 ساعت۱۵:۳۰، پس از فرصت ثبت و استراحتِ نوبت۱۴است؛ این رخداد دوازدهمین مراجع یا جلسه پولی نیست. ارزیابی ماهانه درSUP4/8 ادغام است، نه دو جلسه جدا.\n',
'سوپرویژن همه رویدادهای بعد از مرور قبلی تا ساعت مرور جاری را می‌گیرد؛ هفته روی نام فایل باعث حذف ملاقاتD28 از مرورD33 نمی‌شود. تمام انتخاب‌های نیازمند مرور و یادداشت‌های هر فرد حفظ می‌شوند. مسیر بازیکن بدون خطا با تحلیل تصمیم خوب یا پیشگیری مستند باز است.\n',
'## مرز فصل و زمان بازی\n',
'موعد فرهاد درD58 همین خط زمانی، روز۲فصل۵ است؛ جایگاه قدیمی روز۲۴ به همان موعد منتقل می‌شود، نه اینکه یک ملاقات دیگر بسازد. برای دیگر مراجعان هم آخرین موعد مشترک، بر هفته نام فایل مقدم است. پایان/تحویل قبلی باز نمی‌شود و وضعیت نامعلوم به بهبود تبدیل نمی‌شود.\n',
'هدف قدیمی۲۸–۳۵روز واقعی صرفاً برآورد تجربه است؛ ورود روزانه یا انتظار اجباری نیست. زمان واقعی پس از آزمون کاربر برآورد می‌شود. قابلیت‌های غیرفعال آموزش/آزمون، ظرفیت/فشارکاری و تجارت/تخفیف/هدیه شرط پیشروی نیستند. روتین پست مربوط به روز داستانی است. در مرز فصل منتشرنشده، زمان داستان و تکلیف/مالی می‌ایستند.\n']
(P/'PHASE4-EIGHT-WEEK-INTEGRATED-CALENDAR-V1.md').write_bytes(('\n'.join(parts).rstrip()+'\n').encode())
print(json.dumps({'base':len(base),'max_slots':len(slots),'supervision':8,'calendar':'published_authoring_only'}))
