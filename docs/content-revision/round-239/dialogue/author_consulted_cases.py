"""Assemble reviewed therapist wording; preserve source replies, effects and branches."""
from build_late_drafts import *

T = {
'POU01-N1-A':'دوست دارم اول شما بگویید از این جلسات چه کمکی می‌خواهید. کدام بخش کار و زندگی‌تان برایتان مهم است که حفظش کنید؟',
'POU01-N1-B':'از این برگه به نظر می‌رسد همه رابطه‌های شما مشکل داشته‌اند.',
'POU01-N1-C':'این برگه چه چیزی را درباره شما درست گفته و چه چیزی را جا انداخته است؟',
'POU02-N1-A':'گفتید وقتی آرام‌تر می‌شوید برداشتتان عوض می‌شود. این حالت از چه زمانی در رابطه‌ها دیده شده؟ با همه افراد همین‌طور است؟',
'POU02-N3-A':'در سابقه‌ای که با هم مرور کردیم، آسیب‌زدن به خودتان هم آمده بود. الان چنین فکری دارید؟ اگر فشار بیشتر شد، برای کمک‌گرفتن چه چیزی لازم دارید؟',
'POU04-N1-A':'بیایید ببینیم کدام بخش برنامه واقعاً تأیید شده و کدام هنوز در انتظار پاسخ است. بعد روشن کنیم سؤال هر بخش را از چه کسی بپرسید.',
'POU04-N1-B':'همه وقت‌های تیم قطعی شده است؛ دیگر لازم نیست نگران هماهنگی باشید.',
'POU04-N3-A':'از شروع دیدارها تا امروز، چه چیز برایتان روشن‌تر شده و چه کمکی هنوز نیاز دارید؟ کارهای انجام‌شده و کارهای در انتظار را جدا مرور کنیم.',
'POU05-N3-A':'در فاصله‌ای که پاسخ را پیگیری می‌کنیم، روشن کنیم من چه کمکی می‌توانم بدهم، چه زمانی خبر پیگیری را می‌گیرید و اگر زودتر کمک لازم داشتید از چه راهی اقدام کنید.',
'POU08-N3-A':'در این مدت، کارتان و رابطه با نزدیکانتان چطور گذشته؟ می‌خواهم همراه وضعیت کمک‌های تیم، به چیزهایی که خودتان برایشان آمده‌اید هم برگردیم.',
'POU10-N3-A':'روشن کنیم برای گرفتن کمک، چه اطلاعاتی لازم است با چه کسی در میان گذاشته شود. پاسخ و قدم بعد را هم همان‌طور که واقعاً اتفاق افتاده ثبت می‌کنیم.',
'POU11-N3-C':'اگر بخشی از برنامه هنوز قطعی نیست، همان را روشن می‌گویم و مشخص می‌کنیم چه کسی و چه زمانی آن را پیگیری می‌کند.',
'POU12-N3-C':'اگر همکار بعدی هنوز مسئولیت ادامه را نپذیرفته، پیگیری فعلی قطع نمی‌شود. مشخص کنیم تا روشن‌شدن انتقال، با چه کسی و از چه راهی در تماس باشید.',
'ELH01-N3-A':'این روزها حال‌وحوصله‌تان چطور است؟',
'ELH03-N1-A':'همان تجربه مترو را که تعریف کردید با هم مرتب کنیم: اول چه حسی آمد، چه معنایی به آن دادید و بعد چه کردید؟',
'ELH03-N3-A':'اگر خودتان بخواهید، تا دیدار بعد فقط یک موقعیت را کوتاه یادداشت کنید: کجا بودید، چه حس و فکری آمد و بعد چه کردید. لازم نیست عمداً حال بد ایجاد کنید. ترجیح می‌دهید امتحانش کنید یا جلسه بعد با هم بنویسیم؟',
'ELH03-N3-C':'در مورد پیشنهاد امروز چه چیزی هنوز برایتان مبهم یا سنگین است؟ لازم نیست همین حالا با آن موافق باشید.',
'ELH04-N1-C':'امروز می‌خواهید فقط قدم‌های ممکن را بررسی کنیم و درباره انجامشان بعداً تصمیم بگیریم؟',
'ELH04-N3-A':'از گفت‌وگوی امروز چه چیزی برای پیگیری باقی مانده؟ می‌خواهم معلوم باشد فعلاً چه کاری را با هم قرار گذاشته‌ایم و چه چیزی فقط پیشنهاد بوده است.',
'MAH05-N1-C':'هنوز پاسخی نیامده است. این انتظار چه اثری روی روزتان گذاشته و فعلاً چه کاری از دستتان برمی‌آید؟',
'MAH06-N3-C':'اگر مرکز بعدی هنوز پذیرش را تأیید نکرده، پرونده را تمام‌شده نمی‌نویسیم. مشخص کنیم تا آن زمان چه کسی پیگیر است و چه وقت خبر می‌گیرید.',
'MAHSA07-N1-A':'از هدفی که خودتان انتخاب کردید شروع کنیم. در شروع روز و اقدام برای کار چه چیزی تغییر کرده و چه چیزی هنوز دشوار است؟',
'MAHSA07-N1-C':'کدام بخش هنوز کمک می‌خواهد و ترجیح می‌دهید امروز به کدامش برسیم؟',
'MAHSA07-N2-A':'اگر ادامه بدهیم، لازم است معلوم باشد روی چه مسئله‌ای کار می‌کنیم. الان کدام بخش روزتان بیشتر گیر دارد؟',
'MAHSA07-N2-B':'برای اینکه این دوره پایان خوبی داشته باشد، بهتر است یک هدف تازه هم برایتان تعیین کنم.',
'MAHSA07-N2-C':'اگر نوع دیگری از کمک بیشتر به نیازتان می‌خورد، گزینه‌هایش را با هم بررسی کنیم. شما چه ترجیحی دارید؟',
'MAHSA07-N3-A':'می‌توانیم درباره پایان این حمایت با راه بازگشت، ادامه برای یک هدف روشن یا کمک دیگری صحبت کنیم. اول کدام گزینه را می‌خواهید بهتر بفهمید؟',
'MAHSA07-N3-B':'برای قضاوت درباره حال شما، امتیاز عملکرد خودم را ملاک می‌گذارم.',
'MAHSA07-N3-C':'قبل از ثبت تصمیم، می‌خواهم انتخاب خودتان و دلیلش را بشنوم؛ اگر هنوز مطمئن نیستید همان را بنویسیم.',
'MAH09-N1-A':'هدف اول، شروع روز و اقدام برای کار بود. امروز کدام بخش هنوز برای خودتان مهم است و کدام بخش نیاز به تغییر دارد؟',
'MAH09-N2-A':'چه نمونه‌ای از تغییر در روزمره‌تان دارید؟ هم چیزی که کمک کرده و هم چیزی که هنوز سخت است را کنار هم ببینیم.',
'MAH09-N3-A':'اگر هدفی که برایش کار کردیم به اندازه کافی پیش رفته باشد، می‌توانیم پایان همراه راه بازگشت را بررسی کنیم. اگر نیاز مشخصی باقی است، ادامه باید هدف و زمان بازبینی روشن داشته باشد. اول درباره کدام می‌خواهید بیشتر بدانید؟',
}

# Current non-factual responses for the compressed MAH07 source. These do not claim
# attendance, homework, recovery, a job application or assent to a treatment plan.
NEW_REPLIES={
'MAHSA07-N1-A':'می‌خواهم از روزهایی حرف بزنیم که هنوز شروع‌کردن برایم سخت است؛ فقط تعداد جلسه‌ها را مرور نکنیم.',
'MAHSA07-N1-B':'برای من مهم است بدانم هنوز به چه کمکی نیاز دارم؛ تعداد جلسه جوابش را نمی‌دهد.',
'MAHSA07-N1-C':'شروع روز برایم مهم است؛ دوست دارم همان را روشن‌تر بررسی کنیم.',
'MAHSA07-N2-A':'می‌خواهم بفهمم وقتی شروع‌کردن را عقب می‌اندازم، چطور می‌توانیم همان لحظه را بررسی کنیم.',
'MAHSA07-N2-B':'هدف تازه‌ای نخواسته‌ام. اول ببینیم همین چیزی که برایش آمدم کجا مانده است.',
'MAHSA07-N2-C':'اول تفاوت کمک‌ها و هزینه و رفت‌وآمدشان را بدانم؛ هنوز انتخاب نکرده‌ام.',
'MAHSA07-N3-A':'اول درباره ادامه برای یک هدف مشخص توضیح بدهید. نمی‌خواهم فقط برای تمام‌کردن تعداد جلسه بیایم.',
'MAHSA07-N3-B':'وضع من را باید از تجربه‌ام بفهمیم، نه از نمره شما.',
'MAHSA07-N3-C':'فعلاً می‌خواهم گزینه‌ها را بفهمم؛ هنوز تصمیم پایان یا ادامه نگرفته‌ام.',
}

ELH_REPLIES={
'ELH01-N1-A':'حدود سه ماه پیش در مترو شروع شد؛ قلبم تند می‌زد، نفسم سخت شده بود، سرگیجه و گزگز داشتم. ظرف چند دقیقه شدید شد و فکر کردم غش می‌کنم. ایستگاه بعد پیاده شدم و کم‌کم آرام شدم؛ بیهوش نشدم.',
'ELH01-N1-C':'الان آن حالت را ندارم. بعد از بار اول به پزشک مراجعه کردم، ولی نتیجه دقیق همه بررسی‌ها را در اختیار ندارم.',
'ELH01-N2-A':'بیشتر تاکسی می‌گیرم یا مسیر طولانی‌تری می‌روم؛ هزینه و دیررسیدن به کار بیشتر شده. به جای آسانسور هم از پله می‌روم. اگر کسی همراهم باشد رفتن آسان‌تر است.',
'ELH01-N2-C':'می‌خواهم بتوانم برای کار و کارهای مادرم رفت‌وآمد کنم، بدون اینکه از قبل همه راه‌های فرار را حساب کنم.',
'ELH01-N3-A':'بیشتر نگران حمله بعدی‌ام. هنوز بعضی کارها با مادرم برایم لذت دارد، ولی خسته می‌شوم.',
'ELH01-N3-C':'بیشترش درست است؛ فقط من فکر کردم غش می‌کنم، اما واقعاً بیهوش نشدم.',
'ELH02-N1-A':'در واگن مدام بدنم را نگاه می‌کردم؛ فکر کردم اگر شدیدتر شود گیر می‌افتم. نزدیک در ایستادم و زود پیاده شدم. همان موقع آرام‌تر شدم، ولی برای دفعه بعد بیشتر ترسیدم.',
'ELH02-N1-C':'با همراه فکر می‌کنم اگر حالم بد شد کسی هست. ولی وقتی کسی نتواند بیاید، گاهی رفتن را لغو می‌کنم.',
'ELH02-N2-A':'سه بار را یادم هست؛ مترو، محل کار و خانه. در خانه فعالیت خاصی نداشتم. بیش از دو ماه است تقریباً هر روز نگران تکرارش هستم؛ بیشتر ترسم گیر افتادن و نرسیدن کمک است.',
'ELH02-N2-C':'گاهی شب‌ها برای مادرم بیدار می‌مانم و خسته می‌شوم، ولی همه این حالت‌ها بعد از روزهای پرفشار نبوده‌اند.',
'ELH02-N3-A':'حس بدنی، ترس و زود بیرون‌آمدن به تجربه‌ام می‌خورد؛ ولی گاهی اول فکر گیر افتادن می‌آید و بعد بدنم را بیشتر زیر نظر می‌گیرم.',
'ELH03-N1-A':'همان بار مترو، اول تپش و سختی نفس را حس کردم؛ فکر کردم غش می‌کنم و کمک نمی‌رسد. نزدیک در رفتم و ایستگاه بعد پیاده شدم.',
'ELH03-N1-C':'یعنی قرار نیست بگوییم حس بدنم خیالی است؛ می‌خواهیم ببینیم از آن چه برداشتی می‌کنم و بعد چه می‌کنم؟',
'ELH03-N2-A':'می‌خواهم رفت‌وآمدم کمتر محدود شود؛ قرار نیست برای بیرون رفتن منتظر باشم که هیچ اضطرابی نداشته باشم.',
'ELH03-N2-C':'فعلاً نتیجه تازه‌ای ندارم؛ باید همان بررسی قبلی را پیگیری کنم.',
'ELH03-N3-A':None,
'ELH03-N3-C':'هنوز درباره ثبت بیرون جلسه مطمئن نیستم؛ می‌شود اول همین‌جا یک نمونه را بنویسیم؟',
'ELH04-N1-A':'هدفم رفتن یک ایستگاه در ساعت خلوت است، ولی امروز می‌خواهم فقط برنامه‌اش را ببینم.',
'ELH04-N1-C':'بله، فعلاً فقط قدم‌ها را بررسی کنیم؛ هنوز درباره انجامشان تصمیم نگرفته‌ام.',
'ELH04-N2-A':'تا ورودی ایستگاه رفتن آسان‌تر است؛ ماندن کوتاه در ایستگاه سخت‌تر و یک ایستگاه سفر از هر دو سخت‌تر است.',
'ELH04-N2-C':'می‌خواهم اول موضوع بررسی پزشکی و آمادگی خودم روشن شود. امروز فقط طرح را ببینیم.',
'ELH04-N3-A':'پیگیری پزشک و مرور برنامه باقی مانده. هنوز قرار نگذاشته‌ایم که همین هفته مترو بروم.',
'ELH04-N3-C':'اگر شرایط یا نظرم عوض شد می‌خواهم بتوانم بگویم؛ فعلاً درباره اجرای برنامه تصمیم نگرفته‌ام.',
}

def model_encounters(cid):
    result={}
    for f in sorted((ROOT/'reports/round-239/deepseek').glob('04-'+cid.lower()+'-*.json')):
        r=read(f)
        try:d=json.loads(r['response'])
        except json.JSONDecodeError:
            if f.name!='04-p10-new-01-02.json':raise
            d=read(OUT/'DEEPSEEK-P10-BATCH02-SYNTAX-REPAIRED.json')['content']
        for e in d['encounters']: result[e['id']]=(f,e)
    return result

def companion():
    path='docs/game-design/phase-11-adult-individual/sessions/PHASE11-CONTINUATION-REPLY-LAYER-V1.md'
    result={}
    for line in (ROOT/path).read_text(encoding='utf-8').splitlines():
        c=[z.strip()for z in line.strip().strip('|').split('|')]
        if len(c)==4 and re.fullmatch(r'POU\d+-N\d+',c[0]):
            for k,v in zip('ABC',c[1:]):result[c[0]+'-'+k]={'text':v.strip('«»'),'source':path,'source_row':line}
    path='docs/game-design/phase-11-adult-individual/sessions/ELHAM-REPLY-AND-OUTREACH-FEEDBACK-V1.md'
    for line in (ROOT/path).read_text(encoding='utf-8').splitlines():
        c=[z.strip() for z in line.strip().strip('|').split('|')]
        if len(c)==4 and re.fullmatch(r'ELH\d+-N\d+',c[0]):
            for k,v in zip('ABC',c[1:]):result[c[0]+'-'+k]={'text':v.strip('«»'),'source':path,'source_row':line}
    return result

def main():
    cr=companion(); all_decisions=[]
    for cid in ['P10-NEW-01','P11-NEW-01','P8-NEW-01']:
        basis=read(OUT/(cid+'-SOURCE-BASIS.json')); model=model_encounters(cid)
        for e in basis['encounters']:
            mf,me=model[e['encounter_id']]; patches={p['node_id']+'-'+p['choice']:p for p in me['patches']}
            e['model_consultation']=str(mf.relative_to(ROOT)).replace('\\','/')
            e['opening_policy']='Use actual prior record + source current cue. Model opening and closing are NOT imported; they sometimes disclose future answers or assert invented results.'
            for node in e['nodes']:
                for c in node['choices']:
                    key=node['node_id']+'-'+c['choice_id'];p=patches.get(key)
                    t=T.get(key,p['therapist'] if p else c['canonical_therapist_candidate'])
                    reply=c.get('canonical_reply_candidate');provenance='exact_canonical_pair'
                    if key in cr:reply=cr[key]['text'];provenance=cr[key]
                    if key in ELH_REPLIES:reply=ELH_REPLIES[key];provenance={'source':'docs/game-design/phase-11-adult-individual/sessions/ELHAM-REPLY-AND-OUTREACH-FEEDBACK-V1.md','type':'source_constrained_rewording_or_split'}
                    if key in NEW_REPLIES:reply=NEW_REPLIES[key];provenance='new_fictional_scene_detail_current_reaction_not_past_event'
                    c['proposed_therapist']=t;c['proposed_patient']=reply;c['patient_provenance']=provenance
                    c['authoring_status']='reviewed_unchanged' if t==c['canonical_therapist_candidate'] and reply==c.get('canonical_reply_candidate') else 'proposed_source_constrained_rewrite'
                    c['entry_guard']='All conditions in before_cell and source.context apply; no alternate quoted patient span becomes unconditional.'
                    if len(c.get('quoted_spans',[]))>2:
                        c['proposed_patient']=None;c['authoring_status']='therapist_rewritten_all_source_reply_variants_preserved_unflattened';c['required_branch_materialization']=True
                    if p:all_decisions.append({'case_id':cid,'encounter_id':e['encounter_id'],'node_id':node['node_id'],'choice_id':c['choice_id'],'source_report':e['model_consultation'],'model_therapist':p['therapist'],'model_patient':p['patient'],'therapist_decision':'ADAPT' if key in T else 'ACCEPT_WORDING_WITH_EXISTING_GUARDS','patient_decision':'SOURCE_PREFERRED_NOT_AUTOMATIC_IMPORT','rationale':'Keep canonical facts and replies; model reply is consultation only. Explicit authored current-reaction exceptions are separately tagged. Retain original effect and alternative-state guard.'})
            e['authoring_status']='key_nodes_reviewed_and_paired_where_source_allows; full_session_extensions_separate'
        basis['review_limit']='All listed key-node therapist wordings reviewed. Null replies/multiple-state rows explicitly remain branch-materialization gaps. Added current work is separate and needs clinical review. No full 45-minute coverage or runtime/clinical validation claim.'
        write(cid+'-PAIRED-DRAFT.json',basis)
    write('DEEPSEEK-04-CELL-DISPOSITIONS.json',{'decisions':all_decisions,'blanket_rejections':[
        {'scope':'All model opening/closing blocks','reason':'Not imported en masse. Several turn future current-session disclosures into prior facts, combine mutually exclusive paths, or claim closure understanding before checking.'},
        {'scope':'POU02 opening and POU01/02 enriched replies','reason':'Cancelled project, months spent, calming precise work and specific old-friend response are not supported history. Preserve original urge without action and only disclosed examples.'},
        {'scope':'ELH01 N1C/N3A model replies','reason':'Invented current palpitations/dizziness and denial of medication conflict with unknown prescription. Source has no current episode; medication name/dose unknown.'},
        {'scope':'ELH02 opening; ELH03 N1A','reason':'Water bottle and new elevator episode are unsupported. Review the already disclosed metro episode, explicitly not a new weekly event.'},
        {'scope':'MAH05 N2A; MAH06/07/09 positive-result replies and closings','reason':'Rupture repair and improvement cannot be assumed. Retain no-change/unknown path; cooking with sister, earlier waking and delayed sleep in model MAH09 are unsupported.'},
        {'scope':'Generic guard stating an unsupported past event may appear if true','reason':'A guard does not legitimize invented history. It needs actual recorded evidence or a separately declared proposed current scene.'}
    ]})

if __name__=='__main__':main()
