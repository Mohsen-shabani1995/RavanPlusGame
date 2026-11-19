import json
from pathlib import Path
R=Path(__file__).resolve().parents[2];B=R/'docs/content-revision/round-239'
idx=json.loads((B/'longitudinal/INDEX.json').read_text(encoding='utf-8'))
root={'CASE-P1-01-NILOUFAR','CASE-P1-03-RAHA','CASE-P1-04-KIAN','CASE-P1-05-MAHTAB','CASE-P2-04-KAMRAN','CASE-P2-05-MAHIN'}
mapped={'CASE-P1-02-ARASH','CASE-P2-01-ROZHAN','CASE-P2-02-FARHAD','P4-NEW-01','P4-NEW-02'}
scientific={'CASE-P2-03-SHIVA','P3-REF-01','P3-NEW-01','P3-REF-02','P3-NEW-02'}
rows=[];lines=['# فهرست قابل مرورِ بازنگری دوازده فصل — دور ۲۳۹','',
'این بسته اصلاح و تکمیل محتوای موجود است و هنوز در نسخه قابل‌بازی اعمال نشده است. ۲۵ پرونده و ۳۴۸ قالب ملاقات/پیگیری/هماهنگی به سابقه و منابعشان متصل‌اند؛ این عدد، تعداد جلسه اجباری یا درمان دریافت‌شده نیست. متن‌های سالم حفظ شده‌اند و تغییرها همراه متن پیشین قابل بررسی‌اند. تأیید بالینی مستقل و آزمون تمام مسیرهای بازی جدا باقی مانده است.','',
'[قواعد سوپرویژن و پرونده](CROSS-CHAPTER-SUPERVISION-AND-NOTES.md) · [محدودیت‌های علمی و منبع](sources/SOURCE-CONSTRAINTS.md) · [کنترل منابع و ساختار](../../../reports/round-239/FINAL-STRUCTURAL-VALIDATION.json) · [مصرف گزارش‌شده دیپ‌سیک](../../../reports/round-239/TOKEN-USAGE.json)','',
'| مراجع | فصل‌های دارای کارت | تعداد قالب | متن و بررسی |','|---|---|---:|---|']
for row in idx['patients_index']:
 cid=row['case_id'];packet=json.loads((B/'longitudinal'/f'{cid}.json').read_text(encoding='utf-8'))
 if cid in root:
  group='root';path='dialogue/root/REVIEW.md';scope='base_dialogue_and_targeted_pair_review; dynamic variant combinations not exhaustively tested'
 elif cid in mapped:
  group='longitudinal';path='longitudinal/rewrites/README.md';scope='current_dialogue_review_and_future_expansion; actual branch rendering not tested'
 elif cid in scientific:
  group='scientific';path='sources/rewrites/'+('PARISA-NEGAR-TARGETED-PATCHES.json' if cid in {'P3-REF-02','P3-NEW-02'} else 'NIMA-SAMAN-SHIVA-TARGETED-PATCHES.json');scope='core_dialogue_and_unique_variant_text_review; independent clinical validation pending'
 else:
  group='late_dialogue';path='dialogue/README.md';scope='all_existing_key_nodes_and_paired_replies; additional scene work and explicit variants separately indexed'
 if group!='root':assert (B/path).exists(),path
 ids=[e['encounter_id'] for e in packet['encounters']]
 rows.append({'case_id':cid,'display_name':row['display_name'],'encounter_ids':ids,'authoring_package':path,
  'longitudinal_source':f'longitudinal/{cid}.json','scope':scope,'group':group,'runtime_applied':False,'independent_clinical_validation':False})
 lines.append(f"| [{row['display_name']}](longitudinal/{cid}.json) | {', '.join(map(str,row['chapters']))} | {len(ids)} | [بسته بازنگری]({path}) |")
assert len(rows)==25 and sum(len(r['encounter_ids']) for r in rows)==348
lines+=['','## چه چیزهایی تغییر کرده است؟','',
'- پرسش و پاسخ به موضوع همان صحنه وصل شده‌اند؛ مواردی که پاسخ فقط جمله قبلی را تکرار می‌کرد، یا بیمار مانند نویسنده بازی حرف می‌زد، هدفمند اصلاح شده‌اند.',
'- مرور قرار قبلی به توافق و تجربه واقعی متصل است. مثال: در ورودی پریسا، برنامه‌ای که قبلاً توافق نشده بود دیگر به‌عنوان تکلیف انجام‌شده فرض نمی‌شود.',
'- تکمیل صحنه‌های آینده از بازنویسی گذشته جداست: اگر گفت‌وگوی تازه پیشنهادی نمایش داده نشود، وارد پرونده نمی‌شود. بهبود، رضایت یا حضور قبلی از آن ساخته نمی‌شود.',
'- متن انتخاب و پاسخ مراجع، با نقل‌قول و پیشنهاد بهتر شعبانی کنار هم نگه داشته می‌شوند. نمونه‌های نویسندگی، سابقه انتخاب واقعی بازیکن نیستند.',
'- نیما، روژان، آرش، فرهاد و دیگران برنامه و مسئله اختصاصی خود را دارند؛ مهارت گفت‌وگو از منابع ارتباطی کمک می‌گیرد ولی روش همه پرونده‌ها DBT نمی‌شود.',
'- وضعیت پایان، ادامه، وقفه نامعلوم و تحویل در انتظار دریافت جداست؛ حذف‌شدن از تقویم پایان درمان محسوب نمی‌شود.','',
'## مرز آمادگی','',
'این بسته برای مرور و ادغام کنترل‌شده آماده می‌شود، نه برای ادعای «همه بازی بی‌نقص است». خواندن متن اصلی و کنترل شناسه‌ها، جای اجرای ترکیب‌های انتخاب و ارزیابی بالینی را نمی‌گیرد. برخی متون آینده از کارت‌های فشرده گسترش یافته‌اند؛ مقدار متن، اثبات اجرای پروتکل یا پرشدن علمی ۴۵ دقیقه نیست.','',
'موارد باقی برای مرحله بعد: اتصال متن‌ها به انتخابگر واقعی سابقه؛ آزمون توقف/ادامه و سوپرویژن؛ مرور مدت و کفایت روش در مواردی که اسناد قدیمی عدد متفاوت دارند؛ تعیین موعد از ذخیره واقعی و رسیدگی به تعارض تقویم سامان. روش، دوز و منطق ایمنی بدون این مرور تغییر داده نشده‌اند.','',
'بازبینی مشترک محسن از ابتدا تا پایان همچنان با مرور ماشینی یا تصویب کلی جایگزین نمی‌شود. نکات واقعاً تازه یا مبهم در همان مرور ثبت می‌شوند؛ تصمیم‌های قبلی دوباره سؤال نمی‌شوند.','',
'## مدیریت مصرف','',
'پس از درخواست محسن برای مدیریت توکن، فراخوان تازه‌ای به دیپ‌سیک انجام نشد. متن‌های موجود و نقدهای ذخیره‌شده استفاده شدند. گزارش مصرف فقط آمار برگشتی ارائه‌دهنده در همین دور است؛ هزینه پولی قطعی یا مصرف کل چت از آن استنتاج نشده است. خروجی ناقص مدل به‌عنوان نقد کامل یا تألیف تأییدشده شمرده نمی‌شود.','',
'## ترتیب ادغام نسخه‌ها','',
'۱. نسخه پایه و ذخیره بازیکن حفظ شود. هر تغییر به شناسه پرونده/جلسه/گره و متن دقیق پیشین محدود است؛ جایگزینی سراسری ممنوع است.',
'۲. در بسته علمی از `combined_pointer_patches` استفاده شود تا چند اصلاح روی یک بخش یکدیگر را پاک نکنند. در بسته root، ویرایش پرونده پیش از `PAIRED-SUPERVISION-PATCHES.json` اعمال می‌شود.',
'۳. بسته ۷۸ پیشنهاد ورودی شاهد تاریخی بررسی است. برای کارت‌هایی که نسخه کامل تازه دارند، نسخه تازه مقدم است؛ کل بسته قدیمی دوباره روی نسخه تازه اجرا نشود. برخورد دو تغییر روی یک خانه باید صریح حل شود، نه با ترتیب تصادفی فایل‌ها.',
'۴. نمونه‌های تازه گفت‌وگو فقط با شرط ذکرشده اجرا شوند؛ سؤال درباره هدفِ هنوز افشانشده جلوتر از افشای آن نیاید. نسخه unknown جای همه تاریخچه‌ها را نگیرد.',
'۵. پس از ادغام، متن گفتگو، انتخاب، پاسخ، بازخورد و خلاصه پرونده با هم مرور شوند. تا آن زمان کد و فایل ذخیره فعلی دست‌نخورده‌اند.','']
(B/'REVIEW-FOR-MOHSEN.md').write_text('\n'.join(lines),encoding='utf-8')
(B/'AUTHORING-COVERAGE.json').write_text(json.dumps({'status':'authoring_review_inventory_not_release_certification','cases':rows,'case_count':len(rows),'unique_template_count':348,'limits':['Not exhaustive runtime path coverage.','Not independent clinical validation.','Future additional scenes are proposed fiction with explicit guards, not backfilled patient history.']},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
human=['# مرور تغییرهای پرونده‌های آغازین و مهین','',
 'این صفحه متن قبل و پیشنهاد تازه را کنار هم نشان می‌دهد. تغییرها هنوز وارد بازی نشده‌اند. ترتیب واقعی ملاقات، روش و مدت درمان، امتیاز گزینه و منطق ایمنی محفوظ‌اند؛ اگر متن یک شاخه متفاوت باشد، این تغییر نباید کورکورانه روی آن اعمال شود.','',
 '[بازخوردهای جفت‌شده با متن تازه](PAIRED-SUPERVISION-PATCHES.json) · [گفت‌وگوهای تکمیلی آینده مهین](MAHIN-FUTURE-CURRENT-WORK.json) · [بازبینی مستقل محدود](../../longitudinal/rewrites/ROOT-PAIRED-REVIEW.md)','']
for cid in sorted(root):
 d=json.loads((B/f'dialogue/root/{cid}.json').read_text(encoding='utf-8'));name=next(r['display_name'] for r in rows if r['case_id']==cid)
 human += [f'## {name}','',f'[ردیابی دقیق تغییرها]({cid}.json)','']
 for i,ch in enumerate(d['patches'],1):
  human += [f'**تغییر {i}**','',f"قبل: {ch['before']}",'',f"پیشنهاد: {ch['after']}",'']
(B/'dialogue/root/REVIEW.md').write_text('\n'.join(human),encoding='utf-8')
print(json.dumps({'cases':len(rows),'templates':348}))
