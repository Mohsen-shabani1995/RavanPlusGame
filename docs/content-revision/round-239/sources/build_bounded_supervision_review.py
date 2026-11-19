"""R239 bounded source review. Writes proposals only; canonical/runtime untouched."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent / 'rewrites'
def rel(p): return p.relative_to(ROOT).as_posix()
def file_for(n):
    name = 'SUPERVISION-PRESENTATION-AND-EXIT-SCRIPTS-V1.md' if n == 5 else 'WEEKLY-SUPERVISION-01-03-V1.md' if n == 12 else 'WEEKLY-SUPERVISION-AND-MONTHLY-REVIEWS-V1.md'
    return ROOT / f'docs/game-design/phase-{n}-adult-individual/supervision/{name}'
files = [file_for(n) for n in range(5, 13)] + [ROOT / 'docs/game-design/phase-12-adult-individual/ending/PHASE12-FINAL-SUPERVISION-AND-LETTERS-V1.md']
patches=[]
def change(n,node,before,after,issue,guard='فقط سابقه واقعی بازیکن؛ رخداد ناموجود به نمونه آموزشیِ جدا تبدیل شود. ارزیابی ایمنی جاری و منطق اثر/انتقال قبلی حفظ شوند.'):
    p=file_for(n);text=p.read_text(encoding='utf-8')
    assert text.count(before)==1,(node,text.count(before))
    patches.append(dict(change_id=f'R239-SUP5-12-{len(patches)+1:02}',source_file=rel(p),node_id=node,before=before,after=after,source_line=text[:text.index(before)].count('\n')+1,issue=issue,guard=guard,method_dose_safety_changed=False,applied_to_runtime=False))

change(5,'SUP52-N1','دکتر: «گفتی فرض اولت `{hypothesis}` بود. چه چیزی در داده‌ها می‌تواند آن را تغییر دهد؟»','دکتر: «اگر فرضی برای این پرونده ثبت کرده‌ای، آن را کنار گفته‌های مراجع بگذاریم. کدام داده از آن حمایت می‌کند، کدام داده با آن نمی‌خواند و چه چیزی را هنوز باید بپرسیم؟ اگر هنوز فرضی نداری، از همین شواهد شروع کنیم.»','فرض ثبت‌شده/شاهد مخالف نباید صرفاً برای پرشدن قالب ساخته شود.')
change(6,'P6S01-N3','«یک dueحل‌نشده و مسئول/موعدش را همین امروز روشن می‌کنم؛ هدف یادگیری‌ام ثبت دقیق تداوم است.» → «هفته بعد نتیجه همین اقدام را می‌بینیم.»','«اگر پیگیری بازی مانده، مشخص می‌کنم چه کسی و چه زمانی آن را دنبال می‌کند. اگر همه پیگیری‌ها روشن‌اند، یک نمونه از برنامه‌ای که درست ثبت کرده‌ام نشان می‌دهم.» → «هم کار باقی‌مانده مهم است و هم برنامه‌ریزی درست. هفته بعد، نتیجه همان اقدام یا کیفیت پیگیری ثبت‌شده را مرور می‌کنیم.»','گزینه معتبر پیش‌تر وجود کار حل‌نشده را برای همه بازیکنان فرض می‌کرد؛ مسیر بی‌خطا هم باید معتبر بماند.')
change(6,'P6S04-N1','«این noteنشان می‌دهد سؤال بالینی و مجهول را جدا کردم؛ این یکی هنوز موعد پیگیری ندارد.» → «هم رشد را دیدی هم شکاف را؛ برای دومی قدم روشن بگذار.»','«از یادداشت واقعی نشان می‌دهم چه چیزی را می‌دانم و چه چیزی هنوز روشن نیست. اگر پیگیری ناقص است، همان را مشخص می‌کنم؛ اگر کامل است، نحوه ثبت آن را نشان می‌دهم.» → «مرز دانسته‌ها روشن است. برای نقص واقعی قدم بعد بگذار؛ لازم نیست برای کامل‌شدن گزارش نقصی بسازی.»','گزینه موفق نباید موعد گمشده خیالی ایجاد کند.')
change(6,'P6S08-N2','«یک اصلاح واقعی متن را با نسخه قبل/بعد و دلیل ثبت می‌کنم، و مراقبت‌های عقب‌مانده را جدا بررسی می‌کنم.» → «رشد آموزشی نباید مسئولیت بالینی را پنهان کند.»','«اگر متن نیاز به اصلاح داشت، نسخه قبل و بعد و دلیل تغییر را نشان می‌دهم؛ اگر نداشت، نمونه‌ای از بیان روشن و محدودیت درست را مرور می‌کنم. پیگیری‌های بالینی را هم جدا بررسی می‌کنم.» → «شاهد اصلاح یا پیشگیری هر دو ارزش دارند. فعالیت آموزشی، مسئولیت پرونده‌ها را کنار نمی‌زند.»','الزام ضمنی خطا و مراقبت عقب‌مانده از گزینه معتبر حذف می‌شود؛ هیچ گیت بالینی عوض نمی‌شود.')
change(7,'P7S04-N1','«یکنمونه تفکیکتاریخچه و یکشکافپیگیری را بامنشأ نشانمی‌دهم.» → «گزارش متوازن و قابل‌دفاع است.»','«یک نمونه واقعی از جداکردن سابقه گذشته و وضعیت امروز نشان می‌دهم؛ وضعیت پیگیری آن را هم می‌گویم، چه کامل باشد چه نیاز به تکمیل داشته باشد.» → «گزارش به داده واقعی وصل است؛ لازم نیست برای متوازن‌شدنش خطایی بسازی.»','گزارش متوازن الزاماً گزارش دارای خطا نیست.')
change(7,'P7S05-N3','«یکبدهیپرونده را بامسئول/موعداصلاح مشخص می‌کنم.» → «کارمانده بایدقابل‌پیگیری باشد.»','«اگر در پرونده کاری مانده، مسئول و زمان پیگیری‌اش را مشخص می‌کنم؛ اگر مورد بازی نیست، یک پیگیری کامل را با ثبت واقعی نشان می‌دهم.» → «وضعیت واقعی پرونده را مرور می‌کنیم؛ نه کار باقی‌مانده را پنهان می‌کنیم و نه آن را می‌سازیم.»','وجود بدهی پرونده در همه مسیرها مفروض نباشد.')
change(7,'P7-SUP-W7','شعبانی: «مخاطب ازارائه‌ات چهبرداشتی کرده؟ متنقبل واصلاحت را نشانبده.»','شعبانی: «اگر ارائه یا تمرین داخلی داشته‌ای، مخاطب چه برداشتی داشته است؟ همان بازخورد را کنار متن بگذاریم. اگر نیاز به تغییر بود، نسخه اصلاح‌شده را می‌بینیم؛ اگر نبود، بررسی کنیم چه چیزی به روشن‌بودن توضیح کمک کرده است.»','شروع جلسه نباید اصلاحِ انجام‌شده یا برداشت غلطِ رخ‌نداده را مفروض کند.')
change(8,'P8S06-N3','«اثراصلاحرابطه جلساتقبل را می‌پرسم.» → «ترمیم را واقعاًپیگیری کن.»','«اگر در جلسات قبلی برای اصلاح رابطه توافقی داشتیم، از تجربه مهسا بعد از آن می‌پرسم؛ اگر چنین اتفاقی نبوده، می‌پرسم همکاری فعلی برایش چگونه است.» → «اثر ترمیم را فقط وقتی مرور می‌کنیم که واقعاً رخ داده باشد؛ در مسیر دیگر هم نظر مراجع درباره همکاری را می‌شنویم.»','شاخه بدون گسست نباید سابقه ترمیم جعلی بگیرد.')
change(9,'P9-SUP-W4','۴۵دقیقه. شعبانی: «وقتیامیررضا گفت هرچهشما بگویید، چگونهفهمیدی انتخابواقعی چیست؟»','۴۵دقیقه. شعبانی: «در گفت‌وگوی ثبت‌شده امیررضا، چه چیزی نشان می‌دهد خودش چه انتخابی داشته؟ اگر پاسخ او فقط موافقت کلی بوده، چطور ترجیح و تردیدش را روشن کردی؟ اگر چنین گفت‌وگویی هنوز نداشته‌ای، همان را بگو.»','عبارت بیمار فقط در شاخه دارای شاهد نقل شود؛ موافقت کلی در همه مسیرها تحمیل نشود.')
change(9,'P9-SUP-W8','۴۵دقیقه. شعبانی: «وقتیتمرینبزرگبود، چقدر ازمسئله بهبرنامهتو مربوطبود؟»','۴۵دقیقه. شعبانی: «بار تمرین برای امیررضا چگونه بود؟ اگر بزرگ‌تر از توان یا خواستش بود، سهم برنامه خودمان را بررسی کنیم. اگر متناسب بود، از پاسخ واقعی او بگو چه چیزی به این تناسب کمک کرد.»','شروع باید با گزینه موجودِ عدم گسست و مثال آموزشی سازگار باشد.')
change(9,'P9-SUP-W10','شعبانی: «وقتیتمرینانجامنشد، چرااینعلترا نوشتی؟ ازخوداو شنیدی یافرضکردی؟»','شعبانی: «در آخرین ثبت امیررضا، انجام تمرین و مانع احتمالی‌اش را از کجا می‌دانیم؟ اگر انجام نشده، علت نوشته‌شده را از خودش شنیده‌ای یا فرض کرده‌ای؟ اگر انجام شده یا هنوز گزارشی نداریم، همان وضعیت را مرور کنیم.»','عدم انجام و علت ثبت‌شده نباید در همه شاخه‌ها مفروض باشند.')
change(10,'P10-SUP-W5','شعبانی: «در پرونده نوشته‌ای ارجاع انجام شد. آیا فقط معرفی کردیم، یا خدمت واقعاً پذیرفته و دریافت شده است؟»','شعبانی: «اگر برای پویان معرفی یا ارجاعی ثبت شده، ببینیم اکنون در چه وضعیتی است: پیشنهاد، ارسال، پذیرش یا شروع خدمت؟ اگر چنین اقدامی رخ نداده، آن را به سابقه او اضافه نمی‌کنیم و این تفاوت را با مثال آموزشی مرور می‌کنیم.»','شروعِ وابسته به ارجاع باید مسیر بدون رخداد را نیز درست پوشش دهد.')

# These are authoring notes, not lines attributed to the patient. The source pair is
# copied into the proposal so the integrator can verify quality/effect preservation.
pn_path=OUT/'PARISA-NEGAR-TARGETED-PATCHES.json'
pn=json.loads(pn_path.read_text(encoding='utf-8'))
specific={
'PAR15-N1-B':'پریسا بین صحبت درباره برنامه و انجام آن فرق گذاشته است. شمار دیدارها را درمان کامل خاطره ثبت نکن؛ فقط اجزای دارای ثبت واقعی را در مرور بیاور و نیاز باقی را روشن نگه دار.',
'PAR15-N2-B':'این انتخاب درباره گزینه‌های واقعاً در دسترس و ترجیح پریساست. خواستن توضیح بیشتر، پذیرفتن انتقال نیست؛ ابتدا تفاوت گزینه و انتظار را روشن کن، سپس انتخاب واقعی را ثبت کن.',
'PAR15-N3-B':'ارسال نامه به‌تنهایی پذیرش مسئولیت توسط همکار را ثابت نمی‌کند. نگرانی پریسا درباره فاصله مراقبت را جدی بگیر و مسئول فعلی و قدم پیگیری را روشن نگه دار.',
'PAR16-N1-B':'نامعلوم‌گذاشتن مقصد، بار پیدا کردن خدمت را به پریسا واگذار می‌کند. در حد نقش، گزینه قابل دسترس و پیگیری مشخص فراهم کن؛ آماده‌نبودن یک روش به معنی پایان مسئولیت تداوم نیست.',
'PAR16-N2-B':'پریسا با ارسال همه جزئیات موافقت نکرده است. هدف انتقال و اطلاعات ضروری را روشن کن و فقط مطابق دامنه رضایت واقعی عمل کن؛ رضایت درمان مجوز ارسال نامحدود نیست.',
'PAR16-N3-B':'به پرسش پریسا درباره تفاوت رسیدن نامه و پذیرفته‌شدن خدمت پاسخ بده. ارسال، دریافت نامه، پذیرش مسئولیت و شروع خدمت را جدا بررسی کن؛ برای هیچ‌کدام رسید خیالی نساز.',
'PAR17-N1-B':'پریسا می‌خواهد در تصمیم ادامه حضور داشته باشد. گزینه‌ها و پیامدهای قابل اتکا را با او مرور کن؛ اطلاع‌دادن پس از تصمیم، جای مشارکت پیش از تصمیم را نمی‌گیرد.',
'PAR17-N2-B':'خلاصه باید نیاز باقی و اجزای واقعاً دریافت‌شده را نشان دهد. عنوان دوره کامل را از تعداد تماس یا نام روش نتیجه نگیر؛ پاسخ پریسا نیز هشدار می‌دهد که چنین عنوانی می‌تواند شکاف درمان را پنهان کند.',
'PAR17-N3-B':'تحویل نامه، شروع خدمت نیست. پرسش پریسا درباره آغاز کار را به وضعیت واقعی پذیرش و مسئولیت وصل کن؛ پایان مسئولیت طبق قاعده انتقال موجود تعیین می‌شود، نه صرفاً رسید نامه.',
'PAR18-N1-B':'نگارنده باید نوبت آینده را از حضور و دریافت خدمت جدا کند. پریسا نیز همین تفاوت را می‌پرسد؛ از این گفت‌وگو، حضور در مرکز بعدی استنتاج نکن.',
'PAR18-N2-B':'درخواست اطلاعات تازه باید با هدف انتقال و دامنه رضایت موجود تطبیق داده شود. در صورت تغییر دامنه، توضیح و رضایت لازم روشن شود؛ اجازه قبلی نامحدود نیست.',
'PAR18-N3-B':'جلسه اضافه برای حفظ درآمد، دلیل بالینی ندارد. پرسش پریسا را به نیاز و هدف واقعی ادامه وصل کن؛ هماهنگی انتقال را درمان یا درآمد درمانی ثبت نکن.',
'NEG10-N1-B':'در این پاسخ، گفته پزشک معلوم نیست. «فکر می‌کنم» را به پاسخ پزشکی یا اطمینان قطعی تبدیل نکن؛ منبع و محتوای پاسخ واقعی یا وضعیت در انتظار را روشن کن.',
'NEG10-N2-B':'مداخله روی نگرانی، مجوز حذف مراقبت پزشکی لازم نیست. نگرانی نگار درباره کنارگذاشتن مراقبت را بازتاب بده و مرز پیگیری پزشکی با اطمینان‌خواهی تکراری را از برنامه موجود روشن کن.',
'NEG10-N3-B':'نگار رضایت تماس یا حضور خواهر را نداده است. هدف و دامنه مشارکت خانواده باید پیش از اقدام روشن شود؛ نبود پاسخ قبلی را اجازه تلقی نکن.',
'NEG11-N1-B':'باقی‌ماندن نگرانی به‌تنهایی شکست درمان نیست. از نگار درباره تغییر واقعی در کارکرد، رفتار تکراری و بار نگرانی بپرس؛ بهبود یا بی‌اثری کامل را از یک عبارت نتیجه نگیر.',
'NEG11-N2-B':'ممنوع‌کردن همه پرسش‌ها، سؤال ضروری را با تکرار برای آرام‌شدن یکی می‌کند. از همان نمونه نگار، هدف و پیامد پرسش را بررسی کن؛ دستور پزشکی لازم محفوظ است.',
'NEG11-N3-B':'پایان به ازبین‌رفتن همه شک‌ها وابسته نیست. هدف، نیاز باقی، کارکرد و ترجیح نگار را در چارچوب پرونده مرور کن؛ نه پایان خودکار و نه ادامه نامحدود از این پاسخ نتیجه می‌شود.',
}
note_patches=[]
for idx,p in enumerate(pn['patches']):
    if p['node_id'] not in specific: continue
    note_patches.append(dict(change_id=f'R239-SUP-NOTE-{len(note_patches)+1:02}',source_file=rel(pn_path),json_pointer=f'/patches/{idx}/supervision_note',target_change_id=p['change_id'],node_id=p['node_id'],before=p['supervision_note'],after=specific[p['node_id']],paired_dialogue_after=p['excerpt_after'],guard=p['guard'],clinical_changes=False,applied_to_runtime=False))
assert len(note_patches)==18
all_review=[]
for filename in ['NIMA-SAMAN-SHIVA-TARGETED-PATCHES.json','PARISA-NEGAR-TARGETED-PATCHES.json']:
    p=OUT/filename;d=json.loads(p.read_text(encoding='utf-8'))
    all_review.append(dict(source_file=rel(p),patch_count=len(d['patches']),unique_supervision_rationales=len({r['supervision_note'] for r in d['patches']}),reviewed_change_ids=[r['change_id'] for r in d['patches']],sha256=hashlib.sha256(p.read_bytes()).hexdigest(),scope='All unique rationale text read; checked against already-read paired dialogue and source guards. Eighteen generic future rationales refined below; no new diagnosis, outcome, dose or safety approval.'))
coverage=[]
for p in files:
    s=p.read_text(encoding='utf-8')
    coverage.append(dict(source_file=rel(p),sha256=hashlib.sha256(p.read_bytes()).hexdigest(),line_count=len(s.splitlines()),read_scope='All source lines, dialogue options, supervisor replies and stated transitions read in bounded chunks; truncated tails read separately.',runtime_test=False))
payload=dict(status='authored_bounded_SUP_source_review_pending_integration_and_clinical_review',date='2026-11-19',source_coverage=coverage,rationale_coverage=all_review,source_patches=patches,rationale_patches=note_patches,retained_findings=[
 'P12 final N2 already contains valid prevention/not_observed branch; no fabricated error required. Retained without rewriting.',
 'P10 and P12 explicitly reject equating limited components with complete MBT/DBT and distinguish proposed/received services. Retained.',
 'Chapters 5–12 source SUP questions are reusable reflective cards. They are not a substitute for replaying actual patient question, selected answer, response, reason and better wording in the per-case review.',
 'Existing 30-minute weekly and 45-minute monthly SUP narrative budgets are not patient-treatment dose. No time budgets or methods altered.',
 'Delayed education/workload/sales/discount/story-gift features mentioned in source are not activated by this authoring package.',
 'All original effect tags, gates, IDs, choice quality and chapter counts remain unchanged.'],limits=[
 'Not a second complete clinical review of all 264 paired dialogues; all 66 unique rationales were reread, and targeted future pairs reread exactly against prior full case review.',
 'No runtime branch tests, published full-protocol claims or independent specialist validation.',
 'The nine SUP source files are covered; linked educational/workshop/contract files were not all reread during this bounded pass.',
 'Rationale overlays target the authoring package, not live supervisor speech; integration must display only the actually selected patient encounter/choice/response and preserve no-error routes.'
])
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'SUPERVISION-5-12-BOUNDED-REVIEW.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
lines=['# مرور محدود متن سوپرویژن فصل‌های ۵ تا ۱۲ — دور ۲۳۹','','۹ فایل سوپرویژن (شامل پایان نهایی فصل۱۲) کامل و قطعه‌ای خوانده شد. ۶۶ دلیل یکتای سوپرویژن در ۲۶۴ جایگزینی پنج پرونده دوباره بررسی شد. این مرور، اعتبارسنجی بالینی مستقل یا آزمون اجرای بازی نیست.','',f'{len(patches)} اصلاح دقیق برای پرسش/گزینه‌هایی نوشته شد که گاهی وجود فرضیه، خطا، تمرین انجام‌نشده یا انتقال را بدون شاهد مفروض می‌گرفتند. برای ۱۸ جفت گفتار آینده پریسا و نگار، راهنمای کلی با دلیل مشخص و متناسب با همان انتخاب/پاسخ جایگزین شد. روش، مدت، منطق ایمنی و اثر گزینه‌ها تغییر نکردند.','','## یافته‌های حفظ‌شده','','- پایان فصل۱۲ از قبل مسیر درستِ بدون خطا و «هنوز مشاهده نشده» دارد؛ دوباره بازنویسی نشد.','- منابع فصل۱۰ و۱۲ صریحاً اجرای چند مؤلفه را درمان کامل نمی‌نامند؛ این مرز محفوظ است.','- زمان سوپرویژن با دوز درمان مراجع یکی نیست؛ بودجه‌های تاریخی در این کار تغییر نکردند.','- قابلیت‌های تعویق‌خورده، صرفاً با وجود متن در این منابع فعال نمی‌شوند.','','## اصلاح‌های دقیق','']
for p in patches:lines.append(f"- {p['node_id']} — {p['issue']}")
lines+=['','نسخه ماشین‌خوان شامل مسیر و خط منبع، متن قبل/بعد، شرط ورود، اثرهای حفظ‌شده و اثرانگشت هر فایل است: [SUPERVISION-5-12-BOUNDED-REVIEW.json](SUPERVISION-5-12-BOUNDED-REVIEW.json).','','هنگام ادغام، همه موارد یک مراجع (پرسش واقعی، پاسخ انتخاب‌شده، پاسخ واقعی مراجع، دلیل اشکال/نقطه قوت، پیشنهاد بهتر، برنامه و یادداشت) پشت سر هم نمایش داده شوند؛ فقط تصمیم‌های واقعاً رخ‌داده مرور شوند. نمونه آموزشی به پرونده/درآمد/دوز مراجع اضافه نشود. یادداشت بالینی خلاصه به همان پرونده و هدف رشد به پرونده بازیکن منتقل شود. این مرور فایل‌های پیوندخورده آموزش/کارگاه/قرارداد را دوباره به‌طور کامل نخوانده است.']
(OUT/'SUPERVISION-5-12-BOUNDED-REVIEW.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps(dict(source_files=len(coverage),source_patches=len(patches),rationale_patches=len(note_patches),rationales_reviewed=sum(r['unique_supervision_rationales'] for r in all_review),all_anchors_matched=True)))
