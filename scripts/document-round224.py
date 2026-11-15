from pathlib import Path
import json,re
root=Path('.')
p=Path('docs/game-design/phase-3-adult-individual/PHASE3-ENCOUNTER-REGISTRY.json')
d=json.loads(p.read_text(encoding='utf-8-sig'))
d['runtime_round224']={'status':'source_informed_authored_local_review_prototype_independent_clinical_validation_pending','clinical_encounters':26,'dialogue_turns':341,'authored_choices':888,'supervision_including_month_end':4,'display_minutes_per_encounter':45,'duration_basis':'Mohsen R224 display instruction; not equivalence to complete clinical protocol dose','portable_dialogue_index':'runtime-round224/README.md','legacy_runtime':'p3-r223 preserved separately'}
for e in d['encounters']:
 e.setdefault('pre_round224_story_minutes',e['minutes'])
 e['minutes']=45
 e['timing_reconciliation']='round224_user_display_rule_45_not_protocol_dose'
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
p=Path('docs/game-design/phase-3-adult-individual/PHASE3-26-ENCOUNTER-CALENDAR-V1.md')
s=p.read_text(encoding='utf-8-sig')
s='> **قاعده جاری نمایش، دور۲۲۴:** همه نوبت‌های درمان در نمونه ۴۵ دقیقه نمایش داده می‌شوند. روز/ساعت و شماره تماس تغییر نکرده‌اند. زمان‌های تاریخی در `pre_round224_story_minutes` رجیستری حفظ‌اند؛ این تغییر، دوز واقعی پروتکل را تعیین نمی‌کند. [قرارداد اصلاح](PHASE3-REVIEW-CONTRACT-ROUND224.md) · [متن جاری](runtime-round224/README.md).\n\n'+s
s=re.sub(r'\| (90|60) \|', '| 45 |',s)
s=s.replace('مرور فاصله، آمادگی و جلسه طولانی طرح اجتماعی در نقطه مصوب؛ outcome جعل نشود','مرور تجربه فاصله، ترس ارزیابی و توجه در موقعیت اجتماعی؛ نتیجه تمرین از خود مراجع شنیده شود')
p.write_text(s,encoding='utf-8')
p=Path('docs/game-design/phase-3-adult-individual/runtime-round224/README.md')
s=p.read_text(encoding='utf-8')+'\n[پنج یادداشت انتقالی درمانگر قبلی](REFERRAL-HISTORY.md) · [قاعده نمایش و پیوستگی](../PHASE3-REVIEW-CONTRACT-ROUND224.md) · [اصلاح سه جلسه فرهاد در فصل دوم](../../phase-2-adult-individual/complete-pack/cases/FARHAD-ROUND224-REVIEW.md).\n'
p.write_text(s,encoding='utf-8')
p=Path('docs/game-design/phase-3-adult-individual/README.md')
s='> **دور۲۲۴ — اصلاح پس از بازبینی محسن:** ۲۶جلسه/۳۴۱نوبت/۸۸۸انتخاب، سابقه انتقالی، مرور و ثبت بخش‌به‌بخش، نمایش۴۵دقیقه، مالی پیوسته و نسخه تاریخی محفوظ. [متن جاری](runtime-round224/README.md) · [قرارداد اصلاح](PHASE3-REVIEW-CONTRACT-ROUND224.md) · [تحویل و حدود](../../handoff/ROUND-224-SESSION-CONTINUITY-AND-REVIEW.md). نگارش تازه نیازمند مرور محسن است؛ تأیید مستقل بالینی ادعا نمی‌شود.\n\n'+p.read_text(encoding='utf-8-sig')
p.write_text(s,encoding='utf-8')
