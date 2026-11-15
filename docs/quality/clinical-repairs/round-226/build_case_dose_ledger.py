from pathlib import Path
import json,re,collections

out=Path('docs/quality/clinical-repairs/round-226')
master=json.loads(Path('docs/00-project/CAMPAIGN-CASE-CONTINUITY-INDEX-V1.json').read_text(encoding='utf-8-sig'))
coverage=json.loads((out/'CHAPTERS04-12-COVERAGE.json').read_text(encoding='utf-8-sig'))
records={};conflicts=[]
def walk(o,source):
 if isinstance(o,dict):
  if 'case_id' in o and 'nodes' in o and ('id' in o or 'encounter_id' in o):
   ch=int(re.search(r'phase-(\d+)',source)[1]);eid=o.get('id',o.get('encounter_id'))
   coord=bool(o.get('care_coordination')) or o.get('is_clinical_encounter') is False or 'PAR-TR' in eid or 'PARTR' in eid
   contact=[(k,o[k]) for k in ['planned_contact_minutes','contact_minutes','story_minutes','minutes'] if isinstance(o.get(k),(int,float))]
   method=[(k,o[k]) for k in ['planned_method_minutes','method_minutes','method_minutes_max','planned_active_method_minutes'] if isinstance(o.get(k),(int,float))]
   r={'chapter':ch,'encounter_id':eid,'case_id':o['case_id'],'kind':'coordination' if coord else 'planned_conditional_clinical','contact_budget':dict(contact),'method_budget':dict(method),'nodes':o['nodes'],'sources':[source.replace('\\','/')],'received_contact_minutes':None,'received_method_minutes':None}
   key=(ch,eid)
   if key in records:
    prev=records[key]
    if prev['contact_budget']!=r['contact_budget'] or prev['method_budget']!=r['method_budget']:conflicts.append({'id':eid,'first':prev,'other':r})
    prev['sources']+=r['sources']
   else:records[key]=r
  for v in o.values():walk(v,source)
 elif isinstance(o,list):
  for v in o:walk(v,source)
for p in coverage['registries']:walk(json.loads(Path(p).read_text(encoding='utf-8-sig')),p)

# These first-three chapter counts were checked by the agents owning their current dialogue exports.
early={
'CASE-P1-01-NILOUFAR':{1:4,2:3},'CASE-P1-02-ARASH':{1:2,2:3,3:3},'CASE-P1-03-RAHA':{1:1},'CASE-P1-04-KIAN':{1:2},'CASE-P1-05-MAHTAB':{1:3},
'CASE-P2-01-ROZHAN':{2:3,3:4},'CASE-P2-02-FARHAD':{2:3,3:4},'CASE-P2-03-SHIVA':{2:2,3:4},'CASE-P2-04-KAMRAN':{2:2},'CASE-P2-05-MAHIN':{2:4},
'P3-REF-01':{3:3},'P3-REF-02':{3:3},'P3-NEW-01':{3:3},'P3-NEW-02':{3:2}}
scopes={
'CASE-P1-01-NILOUFAR':('ارزیابی و کار هدف‌محور بر نگرانی/کارکرد','پایان محدود هدف‌ها در پایان۲ فقط با جمع‌بندی، شواهد و موافقت؛ نه درمان قطعی همه GAD. فصل۳ فعال نیست.','محدودیت پایان تثبیت شده؛ تصمیم واقعی از ذخیره خوانده شود'),
'CASE-P1-02-ARASH':('سوگ پدر، کارکرد و نیاز جاری','تا تماس۱۰ در۴ و مرور۱۱ در۵؛ ادامه/فاصله/پایان تابع نیاز، نه کش‌دادن تا۱۲.','دوز کامل روش سوگ ادعا نمی‌شود'),
'CASE-P1-03-RAHA':('ارزیابی اولیه و مسیر بعد','در۲ نوبت تألیفی ندارد؛ عدم ادامه به بهبود یا شکست تبدیل نمی‌شود.','بازگشت فقط با رویداد و ارزیابی تازه'),
'CASE-P1-04-KIAN':('ارزیابی و پیگیری مسئله شخصی','در۲ نوبت ندارد؛ سابقه محفوظ و نتیجه بر اساس جمع‌بندی واقعی.','دو تماس، اثبات درمان کامل نیست'),
'CASE-P1-05-MAHTAB':('افت حال و نیاز به کمک همان زمان','اصلاحR226 فصل۱: تحویل به دکتر حاضر؛ دریافت و مسئولیت جدا ثبت می‌شوند.','پایان بازی برابر ترخیص/بهبود نیست'),
'CASE-P2-01-ROZHAN':('اضطراب اجتماعی؛ چرخه پیش‌بینی/خودتوجهی/ایمنی و تجربه رفتاری','ادامه تا هدف/دوز معتبر؛ FINAL۱۲ شرطی، نه حضور همه‌فصلی اجباری.','حل‌نشده علمی: تقویم منتخب Heimberg در۲–۶ با حدود۴ماه منبع نیاز به تطبیق مستند دارد'),
'CASE-P2-02-FARHAD':('پانیک/اجتناب، بررسی جسمی و تناسب کمک؛ آغاز مترو≠تروما','تماس‌هایFU مشروط به نیاز و دامنه/دریافت؛ ارجاع تا پذیرش مسئول دارد.','ارزیابی/آمادگی را CBT کامل ننامیم؛ نوبت/نامه دریافت خدمت نیست'),
'CASE-P2-03-SHIVA':('خواب و افتراق؛ بخش‌های مناسب از طرح CBT-I تحت شرایط','تماس۹ در۵ مرور شرطی؛ پایان با کارکرد/داده/ترجیح؛ روش کامل جدا احراز شود.','بهداشت خواب و شمار۹تماس معادل اجرای کامل CBT-I نیست'),
'CASE-P2-04-KAMRAN':('ارزیابی الگوی واکنش/خطر و تناسب درمانگر','انتقال داخل مرکز زیر مسئولیت دکتر شعبانی؛ دریافت خدمت بیرونی از ارسال استنباط نمی‌شود.','مدت درمان پیش از انتخاب روش تحمیل نشده است'),
'CASE-P2-05-MAHIN':('افت خلق، خانواده و فعالیت متناسب','۴تماس۲؛ غیبت۳ با پیامد نامعلوم؛ بازگشت۴ همراه ارزیابی؛ ادامه‌های بعد شرطی.','حریم خانواده، وقفه و ادامه بدون سرزنش؛ شمار تماس معیار بهبود نیست'),
'P3-REF-01':('وسواس؛ ارزیابی/اجزای CBT و ERP با تناسب و دریافت واقعی','۳تماس قبلی ارجاع‌دهنده فقط سابقه؛ FINAL۱۲ نیازمند اجزای واقعی و هدف/برنامه برگشت.','بودجه روش≠دریافت؛ کامل‌بودن ERP با شمار یا نامه ثابت نمی‌شود'),
'P3-REF-02':('PTSD؛ دامنه درمان و تحویل مسئولیت','۲تماس قبلی فقط سابقه؛ رویدادهایPAR-TR هماهنگی‌اند، نه درمان یا درآمد.','نیاز به راهنمای روش/دریافت واقعی؛ انتقالِ pending رها نمی‌شود'),
'P3-NEW-01':('افسردگی چنددوره‌ای، فعالیت و پیشگیری متناسب','ادامه مشروط؛ ایمنی هر زمان از پاسخ همان زمان؛ برگشت/فاصله/پایان با نیاز.','SAM12–14 پاسخ جاری تازه و کمک حاضر نوشته شد؛ داده نامعلوم منفی نیست'),
'P3-NEW-02':('نگرانی سلامت؛ پیگیری جسمی از اطمینان‌خواهی جدا','ادامه یا پایان هدف‌محور؛ علامت تازه مسیر پزشکی زمان‌مند خود دارد.','منع پزشکی یا اطمینان نامحدود جای مداخله نیست'),
'P4-NEW-01':('درد/کارکرد و مقدار فعالیت متناسب','پایان یا مرور مشروط؛ صفرشدن درد شرط خودکار نیست.','هماهنگی پزشکی و نیاز شغلی با هم حفظ شوند'),
'P4-NEW-02':('کمال‌گرایی در ترجمه/ویرایش','بازبینی لازم از بازکاری اطمینانی جدا؛ پایان با هدف و راه برگشت.','هویت طراح سایت در۶–۹ به مترجم/ویراستار اصلاح شد؛۱۰ در مالکیت ریشه'),
'P5-NEW-01':('نگرانی ظاهر/BDD؛ افتراق، وارسی و کارکرد','پایان/ادامه بر نیاز و جزء دریافت‌شده؛ نه خوب‌بودن ظاهر.','نقص یک موقعیت/هرروز رفع شد؛ شکل کامل روش و ابزار نیازمند داوری'),
'P5-NEW-02':('افسردگی با پاسخ محدود؛ کفایت درمان قبلی و تعدیل','عدم پاسخ به برچسب مقاومت تبدیل نمی‌شود؛ مشورت/تغییر راه هدفمند.','دریافت واقعی/بار/پایبندی و عوامل دیگر مقدم بر نتیجه‌گیری'),
'P6-NEW-01':('نگرانی و مراقبت دیابت؛ مهارت قابل استفاده','۱۵تماس پایه۶–۷ + مرورهای۸–۱۰ شرطی؛ رسیدن به شماره۱۵ پایان خودکار نیست.','بودجه۹۰۰دقیقه≠درمان دریافت‌شده؛ پزشکی مستقل'),
'P6-NEW-02':('حمایت سوگ همسر و افتراق با زمینه فرهنگی','فقدان۴ماه در ورود؛ حمایت و نیاز جاری، نه جدول اجباری پایان سوگ.','تفاوت DSM بزرگسال۱۲ماه و ICD حداقل۶ماه؛ مدت تنها تشخیص نیست'),
'P7-NEW-01':('ارزیابی طولی خلق و همکاری تخصصی','۸تماس ارزیابی/حمایت۷؛ مرورهایبعد مشروط؛ روش اختصاصی کامل ادعا نشده.','پاسخ معیارمحور بیشتر نوشته شد؛ تشخیصII و نظر متخصص هنوز تابع شواهد'),
'P8-NEW-01':('افت پس از فقدان شغل؛ خلق/سازگاری و هدف انتخابی','پایان۹/مرور۱۲ با نیاز واقعی؛ استخدام، شرط بهبود نیست.','آغاز نشانه همان هفته اخراج تألیف شد؛ nochange/noaction/rupture جدا شدند'),
'P9-NEW-01':('الگوی اجتنابی محتمل، اضطراب اجتماعی، رابطه و قدم مشترک','۱۲+۱۲+۶+۱ تماس برنامه‌ای؛ نه درمان کامل شخصیت.','روش کامل/دوز و نگاشت ICD شدت/صفات نیازمند داوری؛ نفی و شاخه‌ها اصلاح شدند'),
'P10-NEW-01':('ارزیابی/حمایت ساختاریافته و همکاری تیم برای الگوی مرزی محتمل','۱۲+۶+۱ تماس؛ ادامه/انتقال بر نیاز؛ نه درمان کاملDBT/MBT.','متن نویسنده حذف، درخواست/پذیرش/دریافت جدا؛ روش/خدمت کامل جدا تصمیم علمی می‌خواهد'),
'P11-NEW-01':('ارزیابی پانیک، اجتناب و آموزش اولیه','۴تماس سپس عدم حضور/پیگیری محدود با نتیجه نامعلوم؛ در۱۲ بیمار خیالی حاضر نمی‌شود.','۳۶پاسخ واقعی جای placeholder؛ چهار تماس درمان کامل پانیک نیست')}

cases=[]
for c in master['cases']:
 cid=c['case_id'];items=[r for r in records.values() if r['case_id']==cid]
 clinical=collections.Counter(early.get(cid,{}));coord=collections.Counter()
 for r in items:(coord if r['kind']=='coordination' else clinical)[r['chapter']]+=1
 sums={}
 for ch in sorted({r['chapter'] for r in items}):
  xs=[r for r in items if r['chapter']==ch and r['kind']!='coordination']
  sums[str(ch)]={'planned_contacts':len(xs),'contact_budget_numeric_sum':sum(next(iter(x['contact_budget'].values()),0) for x in xs),'contact_budget_missing_count':sum(not x['contact_budget'] for x in xs),'method_budget_numeric_sum':sum(next(iter(x['method_budget'].values()),0) for x in xs),'method_budget_missing_count':sum(not x['method_budget'] for x in xs),'received_contact_minutes':None,'received_method_minutes':None}
 scope,end,status=scopes[cid]
 cases.append({**c,'display_name':'مهین' if cid.endswith('MAHIN') else c['display_name'],'planned_conditional_clinical_counts':dict(sorted(clinical.items())),'coordination_counts':dict(sorted(coord.items())),'p11_legacy_templates_are_not_extra_visits':True,'prior_referrer_contacts_not_player_performance':3 if cid=='P3-REF-01' else 2 if cid=='P3-REF-02' else 0,'budget_by_chapter_from_registry':sums,'scope':scope,'ending_rule':end,'repair_or_limit':status,'fixed_display_minutes':45,'display_is_not_dose':True,'received_minutes':None})
result={'round':226,'date':'2026-11-14','status':'authored_inventory_not_clinical_validation_or_player_state','rules':['45-minute display is not contact/method receipt','All future contacts conditional on actual care state','Missing budget is unknown, not zero','P11 legacy templates create no automatic contacts','P1-P3 count source: current dialogue-owning agent review; P4-P12: registry records'],'registry_sources':[p.replace('\\','/') for p in coverage['registries']],'duplicate_budget_conflicts':conflicts,'cases':cases,'planned_registry_encounters':list(records.values())}
(out/'CASE-DOSE-SCOPE-LEDGER.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
lines=['# دفتر دوز، زمان، دامنه و پایان۲۵پرونده — دور۲۲۶','','این دفتر حاصل شمارش رجیستری‌های فعال و مرور محتوای مشخص‌شده در دفتر پوشش است؛ تأیید مستقل بالینی، حضور واقعی یا انجام درمان نیست. همه تعدادها سقف/طرح تألیفیِ شرطی‌اند؛ در۱۱ قالب‌های قدیمی تماس تازه نمی‌سازند. تعدادهای۱–۳ از بازخوانی خروجی جاری عوامل مسئول، و۴–۱۲ از رکوردهای رجیستری آمده‌اند.','', '**سه زمان جدا:** زمان واقعی بازی؛ نمایش۴۵دقیقه‌ای تماس؛ و مقدار/جزء بالینی برنامه‌ای و واقعاً دریافت‌شده. تغییر نمایش به۴۵دقیقه، متن۶۰/۹۰دقیقه روش را تبدیل یا رسید تولید نمی‌کند. ستون دقیقه‌های برنامه‌ای در JSON با نام فیلد اصلی و منشأ نگه داشته شده؛ مقدار نامعلوم صفر نیست. دریافت در این دفتر همیشه null است.','','| مراجع | شمار تماس‌های برنامه‌ای به تفکیک فصل | دامنه | پایان/تداوم | اصلاح یا محدودیت باقی |','|---|---|---|---|---|']
for c in cases:
 counts='؛ '.join(f'{k}: {v}' for k,v in c['planned_conditional_clinical_counts'].items())
 if c['coordination_counts']:counts+='؛ هماهنگی: '+','.join(f'{k}: {v}' for k,v in c['coordination_counts'].items())
 if c['prior_referrer_contacts_not_player_performance']:counts+=f"؛ {c['prior_referrer_contacts_not_player_performance']}تماس قبلی نزد ارجاع‌دهنده، خارج از عملکرد بازیکن"
 lines.append(f"| {c['display_name']} | {counts} | {c['scope']} | {c['ending_rule']} | {c['repair_or_limit']} |")
lines+=['','## مواردی که با صرف محدودکردن ادعا حل علمی نشده‌اند','','- روژان: NICE CG159 مدل منتخب Heimberg را حدودچهارماه با۱۵جلسه۶۰دقیقه و۱جلسه۹۰دقیقه توصیف می‌کند. قوس۲–۶ این بازی باید از نظر فاصله، سازگارسازی و تعریف تماس اصلی/مرور، داوری و ثبت شود. تا آن زمان «اجرای دقیق کامل مدل» ادعا نمی‌شود؛ داستان یا پروتکل بی‌اجازه تغییر نکرده است.','- امیررضا و پویان: بلوک ارزیابی/رابطه/همکاری و حمایت نوشته شده، اما انتخاب راهنمای کامل و دوز/خدمت تخصصی مستقل با تعداد کارت یا تماس بسته نمی‌شود. نگاشت DSM در برابر شدت/صفات ICD باید به داده افشاشده متصل شود.','- پایان هدف‌محور، ادامه با نیاز باز، انتقال با پذیرش واقعی و پیامد نامعلوم چهار خروج معتبرند؛ زیبایی پایان بازی دلیل حذف سه حالت آخر نیست.','- نسخه دقیق هر آزمون: مجوز اعلام‌شده کاربر محفوظ است؛ ماده/ترجمه/کلید/منطق missing/دامنه تفسیر باید در manifest فعال احراز شود. این دفتر آزمون نامشخص را فعال نمی‌کند.','','## منشأ و حدود','','[رکوردهای دقیق و دقیقه‌های برنامه‌ای](CASE-DOSE-SCOPE-LEDGER.json)، [پوشش خواندن۴–۱۲](CHAPTERS04-12-COVERAGE.json)، [اصلاحات۴–۶](CHAPTERS04-06-REPAIR-REPORT.md). پرونده‌نامه هر فرد در JSON پیوند دارد؛ درج یک مسیر به معنی خواندن کامل آن فایل در این دور نیست. شمار کل رجیستری فعلی '+str(len(records))+'رکورد است، شامل هماهنگی؛ این عدد نه شمار جلسات قطعی کمپین و نه اعتبارسنجی بالینی است.','','منابع کنترل دامنه: [NICE CG159،۱٫۳٫۱۴](https://www.nice.org.uk/guidance/cg159/chapter/recommendations)، [CG113،۱٫۳٫۱۴–۱٫۳٫۱۶](https://www.nice.org.uk/guidance/cg113/chapter/recommendations)، [CG185](https://www.nice.org.uk/guidance/cg185/chapter/recommendations). بازخوانی۱۴نوامبر۲۰۲۶. صفحات منتخب DSM/CDDR و هویت/hash در دفتر منابع تاریخی دور۲۲۵ ثبت‌اند؛ همه کتاب یا همه افتراق‌ها خوانده نشده‌اند.']
(out/'CASE-DOSE-SCOPE-LEDGER.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({'case_count':len(cases),'registry_encounters':len(records),'budget_conflicts':len(conflicts)}))
