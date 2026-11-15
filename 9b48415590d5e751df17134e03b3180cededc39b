import json
from pathlib import Path
root=Path(__file__).resolve().parents[2]
folder=root/'docs/game-design/phase-10-adult-individual'
path=folder/'continuations/PHASE10-CARRYOVER-DIALOGUE-R226.json'
d=json.loads(path.read_text(encoding='utf-8'))
sam=d['encounters'][0]['support_gate']
sam['dialogue'][0]['text']='برای روشن‌شدن وضعیت امروز، در چند روز اخیر فکر مرگ یا آسیب‌زدن به خودتان داشته‌اید؟ اگر بوده، فقط آرزوی نبودن بوده یا به انجام کاری هم فکر کرده‌اید؟'
sam['dialogue']=sam['dialogue'][:4]
sam['dialogue'].extend([
 {'speaker':'درمانگر','text':'برای کمک امروز، لازم است بدانیم چیزی در دسترس هست که درباره‌اش نگران باشید، تغییر جسمی یا مصرفی داشته‌اید و چه کسی می‌تواند همراه‌تان باشد. اگر جواب بخشی را نمی‌دانید، همان را بگویید؛ با هم و با دکتر شعبانی روشنش می‌کنیم.'},
 {'speaker':'سامان','text':'درباره دسترسی‌ها باید بیشتر فکر کنم؛ نمی‌خواهم همین‌طوری بگویم چیزی نیست. دارویی را خودم تغییر نداده‌ام. فعلاً ترجیح می‌دهم تا روشن‌شدن کار اینجا تنها نمانم.'},
 {'speaker':'درمانگر','text':'همین را منتقل می‌کنم: فکر دیشب، نبود قصدی که الان گزارش کردید، نیاز به همراهی و بخش‌هایی که هنوز روشن نیست. جزئیاتی که برای کمک امروز لازم نیست منتقل نمی‌شود.'},
 {'speaker':'سامان','text':'بله؛ می‌خواهم خودم هم موقع توضیح حضور داشته باشم.'},
 {'speaker':'دکتر محسن شعبانی','text':'سامان، خلاصه را شنیدم و مسئولیت ادامه بررسی امروز را می‌پذیرم. همین حالا در این اتاق با شما می‌مانم تا وضعیت و راه حمایت را روشن کنیم. اینجا پایان کمک یا تأیید بی‌خطر بودن نیست. پرسش‌های باز را خودم با شما ادامه می‌دهم.'},
 {'speaker':'سامان','text':'خوب است لازم نیست تا نوبت بعد با این نگرانی تنها بمانم. می‌خواهم درباره همان شب بیشتر بگویم.'},
 {'speaker':'پذیرش، پس از هماهنگی با مسئول بالینی','text':'با موافقت شما، تماس پیگیری فردا ساعت ده با مرکز ثبت شد. این تماس جای ادامه بررسی امروز با دکتر شعبانی را نمی‌گیرد.'},
 {'speaker':'سامان','text':'فردا ساعت ده برای تماس مناسب است. الان هم با دکتر شعبانی می‌مانم؛ اگر حالم عوض شد همان موقع می‌گویم.'}
])
sam['remaining_assessment']='Current access, full medical/substance context and available supports remain open at the player-to-supervisor handoff. The present supervisor explicitly accepts responsibility and continues now, in the room. No safe-discharge, all-negative assessment, secured home or completed external service is inferred.'
sam['receipt_rule']='The authored present receiving-clinician response above is required before the player handoff can be recorded. Reception confirmation is a separate in-story event, not a real service call. Until these beats are actually traversed, responsibility/appointment remain unconfirmed. New considerable immediate danger routes to urgent clinical assessment; ordinary N2/N3 and spacing stay suspended.'
sam['player_exit']='same_contact_supervisor_takeover; ongoing_care_in_clinic; no_termination; no_remission'
d['closure_contract']={
 'branch_inputs':['actual current need','client route preference','delivered intervention record','actual destination response if transferring','named owner and accepted date/time'],
 'scope':'Condensed key dialogue scenes for the document package; not a transcript filling 45 minutes and not a production runtime.',
 'rules':['No end because of calendar, number of contacts or quiz result.','No transferred state until an actual destination receipt exists.','Current unresolved safety/medical concerns suspend ordinary ending and retain a named current clinical owner.','The new preference spoken today does not prove a past task, treatment response or protocol completion.'],
 'closing_beats':[
  {'speaker':'درمانگر','text':'اجازه بدهید خلاصه کنم چه چیزی امروز برایتان مهم بود و چه بخشی هنوز روشن نیست. اگر برداشت من دقیق نیست، اصلاحش کنید.','binding':'Summarize only actually disclosed current facts and recorded past evidence; no unseen choice or hypothetical outcome.'},
  {'speaker':'مراجع','variants':{'agrees_with_summary':'این خلاصه درست است؛ آن بخشی هم که هنوز سخت است در برنامه بماند.','corrects_summary':'یک بخشش دقیق نیست؛ آن کار هنوز انجام نشده. می‌خواهم قبل از تصمیم آن را روشن کنیم.'},'binding':'Select authored branch from actual scene. Correction requires therapist acknowledgment and record revision; no automatic success.'},
  {'speaker':'درمانگر','variants':{'active_targeted':'برای همان هدفی که انتخاب کردیم ادامه می‌دهیم؛ قبل از دیدار بعد قرار نیست فن تازه‌ای را بدون توضیح و توافق انجام دهید. زمان مرور را با پذیرش مشخص می‌کنیم.','spaced_review':'ترجیح شما برای فاصله بیشتر را همراه حال امروز و نیاز باقی بررسی کردیم. برنامه حفظ مهارت و نشانه‌های نیاز به تماس زودتر را مرور می‌کنیم؛ این تصمیم به معنی تضمین خوب‌ماندن نیست.','planned_end_with_return_plan':'بر اساس هدف مشترک، تغییرهایی که واقعاً دیدیم و نظر شما، امروز جلسات منظم را تمام می‌کنیم. چیزهای باقی، برنامه خودتان و راه تماس دوباره در خلاصه می‌ماند. اگر دوباره به کمک نیاز داشتید، می‌توانید با پذیرش برای ارزیابی تازه هماهنگ کنید.','consult_or_transfer_pending':'درخواست پیگیری شده، اما پاسخ قطعی نداریم. فعلاً مسئول هماهنگی در مرکز من هستم؛ بدون اطلاع شما پرونده را منتقل‌شده نمی‌نویسیم.','no_agreement':'امروز برای قدم بعد به توافق نرسیدیم. این را تکلیف پذیرفته‌شده نمی‌نویسم؛ دلیل و ترجیح شما می‌ماند. پیش از پایان روشن کنیم آیا تماس مشخصی برای مرور تصمیم را می‌پذیرید یا ترجیح می‌دهید خودتان برای بازگشت خبر بدهید.'},'binding':'Only the evidence-eligible, client-agreed route renders. Finishing these key choices alone does not unlock termination or spaced review.'},
  {'speaker':'مراجع','variants':{'agreed_followup':'با این هدف موافقم؛ زمان پیشنهادی را با برنامه‌ام هماهنگ می‌کنم. اگر نتوانستم، به پذیرش خبر می‌دهم.','declines_followup':'فعلاً تماس تازه‌ای نمی‌خواهم. اگر تصمیمم عوض شد خودم خبر می‌دهم؛ راه برگشت را به من بدهید.','agreed_end':'بله، فعلاً می‌خواهم با همین برنامه خودم ادامه بدهم. اگر دوباره کارهای مهم زندگی‌ام کنار رفت یا کمک خواستم، برای دیدار تازه هماهنگ می‌کنم.'},'binding':'Refusal remains refusal; if current safety duties alter ordinary contact boundaries, explain them in the separate support scene instead of pretending consent.'},
  {'speaker':'پذیرش','text':'زمانی که با خودتان هماهنگ و ثبت شد در تقویم و پیام شما آمده است. اگر نوبت هنوز قطعی نیست، همان وضعیت انتظار و نام پیگیر را می‌بینید.','binding':'Use actual schedule/receipt values. Empty date, fictional default clinician or previous referral receipt cannot become a new confirmed event.'},
  {'speaker':'درمانگر','text':'برای اینکه مطمئن شوم واضح گفته‌ام، با زبان خودتان بگویید قدم بعد چیست و اگر پیش از آن حال یا نیازتان تغییر کرد چه می‌کنید؟','binding':'Teach-back must match the actual chosen route; misunderstanding returns to explanation, not a fail-or-discharge penalty.'}
 ]
}
for e in d['encounters']:
    e['closing_contract']='closure_contract: resolve actual route, clarify summary and teach-back; unresolved safety/medical issue supersedes routine ending.'
    if e['case_id']=='CASE-P2-05-MAHIN':
        e['exit_guard']+=' Current concern about conflict at home requires a private, nonjudgmental check of immediate safety and preferred support. Declining details is unknown, not safe. No family contact or disclosure is created by this scene.'
    if e['case_id']=='P3-NEW-02':
        e['exit_guard']+=' The N1 reply leaves new/change-of-symptom and medical results unclear. Clarify these before selecting ordinary follow-up; use the responsible medical/supervision route where uncertainty affects safety. No normal medical result is inferred.'
path.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

registry_path=folder/'PHASE10-CONTINUITY-AUTHORING-REGISTRY-V1.json'
reg=json.loads(registry_path.read_text(encoding='utf-8-sig'))
expected={e['id']:e for e in reg['encounters']}
assert set(expected)=={e['id'] for e in d['encounters']}
for e in d['encounters']:
    assert [n['id'] for n in e['nodes']]==[n['id'] for n in expected[e['id']]['nodes']]
    for n,r in zip(e['nodes'],expected[e['id']]['nodes']): assert [c['id'] for c in n['choices']]==r['choice_ids']
reg['round226_dialogue_layer']={'file':'continuations/PHASE10-CARRYOVER-DIALOGUE-R226.json','reader':'continuations/PHASE10-CARRYOVER-DIALOGUE-R226.md','status':'key_scenes_authored_independent_review_pending','precedence':'Current dialogue layer replaces spoken shorthand only; entry gates, actual history, consent, continuity and numeric calendar identity retained. Not full-session runtime.'}
registry_path.write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
lines=['# گفت‌وگوهای کلیدی ادامه‌های فصل دهم — دور۲۲۶','','۱۴ تماس،۴۲ گره اصلی و۱۲۶ پاسخ تألیفی. این متن، لایه گفت‌وگوی قابل مرورِ طرح قبلی است؛ نه متن تمام دقیقه‌های یک جلسه، اجرای تولیدی یا تأیید بالینی مستقل. سابقه واقعی و وضعیت مراجعه تعیین می‌کند کدام تماس مجاز است.','','[داده کامل، شرط‌ها و پایان](PHASE10-CARRYOVER-DIALOGUE-R226.json) · [طرح و منطق قبلی](PHASE10-CARRYOVER-EPISODES-V1.md)','','## آغاز و پایان مشترک','','پیش از شروع هر صحنه، درمانگر خوشامد می‌گوید، حال و تغییرهای اخیر را می‌پرسد و با اجازه مراجع یادداشت آخر را مرور می‌کند. فن یا تکلیف انجام‌نشده به گذشته نسبت داده نمی‌شود. پایان از نیاز جاری، ترجیح، شاهد و مسئول/زمان واقعی می‌آید. بررسی یا ارجاع ناتمام به پایان موفق تبدیل نمی‌شود.']
for e in d['encounters']:
    lines+=['',f"## {e['id']}",'',e['opening'],'',f"منطق گذار نویسنده: {e['transition']}"]
    for n in e['nodes']:
        lines+=['',f"### {n['id']}"]
        for c in n['choices']:
            lines+=['',f"**{c['id']}**",'',f"درمانگر: {c['therapist']}",'',f"مراجع: {c['client']}",'',f"وضعیت منطقی (در گفتار خوانده نمی‌شود): `{c['state']}`"]
    lines+=['',f"حد پایان: {e['exit_guard']}"]
    if 'support_gate' in e:
        lines+=['','### ادامه حمایت در همین تماس']
        lines += [f"\n{beat['speaker']}: {beat['text']}" for beat in e['support_gate']['dialogue']]
        lines+=['','خروج بازیکن فقط تحویل به مسئول حاضر است؛ مراقبت در مرکز ادامه دارد و بهبود/ترخیص ثبت نمی‌شود.']
lines+=['','## پایان‌های وابسته به مسیر','','متن و شرط همه پایان‌ها در `closure_contract` فایل ساختاریافته است. نمایش صرف یک گزینه، شاهد توافق، انجام درمان، رسید مقصد یا ایمنی نیست. پایان درمان تنها پس از داده و توافق کافی باز می‌شود؛ سایر مسیرها با مسئول روشن باز می‌مانند.']
(folder/'continuations/PHASE10-CARRYOVER-DIALOGUE-R226.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
p=folder/'continuations/PHASE10-CARRYOVER-EPISODES-V1.md'
s=p.read_text(encoding='utf-8-sig')
banner='> **دور۲۲۶ — لایه گفت‌وگوی جاری:** [۱۴ تماس/۴۲ گره/۱۲۶ پاسخ](PHASE10-CARRYOVER-DIALOGUE-R226.md) به طرح زیر اضافه شد. گفتارهای این لایه بر خلاصه‌های گفتاری زیر مقدم‌اند؛ شناسه‌ها و گیت ورود/سوابق حفظ‌اند. متن، صحنه‌های کلیدی است و ادعای جلسه اجرایی کامل یا تأیید بالینی ندارد.\n\n'
if not s.startswith(banner):p.write_text(banner+s,encoding='utf-8')
print({'registered_encounters':len(expected),'nodes':42,'choices':126,'same_contact_support_authored':True})
