from pathlib import Path
import hashlib,json,os
R=Path(__file__).resolve().parents[2]
G=R/'docs/game-design'
Q=R/'docs/quality/clinical-repairs/round-226'
override=Q/'CHAPTERS04-06-BRANCH-OVERRIDES.md'
groups={
'phase-4-adult-individual':{
'continuations/P4-CONTINUATION-PACK-A-DIALOGUES-V1.md':8,
'continuations/P4-CONTINUATION-PACK-B-DIALOGUES-V1.md':9,
'continuations/P4-CONTINUATION-PACK-C-DIALOGUES-V1.md':11,
'continuations/P4-CONTINUATION-PACK-D-DIALOGUES-V1.md':9,
'cases/NEW-CASES-DIALOGUE-PACK-V1.md':8},
'phase-5-adult-individual':{
'continuations/NIMA-CONTACTS-13-16-V1.md':4,
'continuations/PARISA-CONTACTS-11-14-V1.md':4,
'continuations/HAMID-CONTACTS-05-07-V1.md':3,
'continuations/MARYAM-CONTACTS-05-07-V1.md':3,
'continuations/NEGAR-CONTACTS-07-08-V1.md':2,
'continuations/MAHIN-CONTACTS-09-10-V1.md':2,
'continuations/ROZHAN-CONTACTS-13-14-V1.md':2,
'continuations/CONDITIONAL-CHECKINS-V1.md':4,
'sessions/LALEH-CONTACTS-01-04-V1.md':4,
'sessions/KIARASH-CONTACTS-01-04-V1.md':4},
'phase-6-adult-individual':{
'continuations/LEGACY-FIRST-CONTACTS-A-V1.md':4,
'continuations/LEGACY-FIRST-CONTACTS-B-V1.md':4,
'continuations/LEGACY-FIRST-CONTACTS-C-V1.md':3,
'continuations/LEGACY-REMAINING-CONTACTS-A-V1.md':14,
'continuations/LEGACY-REMAINING-CONTACTS-B-V1.md':10,
'continuations/LEGACY-REMAINING-CONTACTS-C-V1.md':4,
'sessions/INITIAL-FOUR-CONTACTS-V1.md':4,
'sessions/NAZANIN-CONTACTS-03-10-V1.md':8,
'sessions/BAHRAM-CONTACTS-03-06-V1.md':4}}
coverage=[]
for chapter,files in groups.items():
 for name,contacts in files.items():
  p=G/chapter/name
  text=p.read_text(encoding='utf-8-sig')
  read_lines=len(text.splitlines())
  rel=os.path.relpath(override,p.parent).replace('\\','/')
  notice=f'> تقدم دور۲۲۶: [اصلاح شاخه‌های اجرا‌نشده، تداوم و محل بازخورد]({rel}) در شرط‌های مشخص بر متن پایه این فایل تقدم دارد. این بسته طرح تصمیم‌های برجسته است؛ ادعای جلسه اجرایی کامل یا اعتبارسنجی مستقل ندارد. پاسخ تاریخیِ ذخیره‌شده بازنویسی نمی‌شود.\n\n'
  if '> تقدم دور۲۲۶:' not in text:
   first,rest=text.split('\n',1)
   text=first+'\n\n'+notice+rest.lstrip('\n')
   p.write_text(text,encoding='utf-8',newline='\n')
  coverage.append({'path':p.relative_to(R).as_posix(),'contacts':contacts,'decision_nodes':contacts*3,'choices':contacts*9,'read_status':'full_text_read_in_bounded_chunks','read_scope':'all contact openings, therapist choices, patient replies, branch conditions, exits and embedded supervisor examples; no independent validation','source_lines_read_before_notice':[1,read_lines],'line_count_after_notice':len(text.splitlines()),'sha256_after':hashlib.sha256(p.read_bytes()).hexdigest()})
 for_header=G/chapter/'README.md'
 text=for_header.read_text(encoding='utf-8-sig')
 link=os.path.relpath(override,for_header.parent).replace('\\','/')
 notice=f'> وضعیت تفصیلی دور۲۲۶: تماس‌های زیر در سطح طرح سه تصمیم برجسته نوشته شده‌اند، نه جلسه بالینی اجرایی کامل. [اصلاح تداوم و شاخه‌ها]({link}) بر نتیجه‌گیری‌های پایه ناسازگار تقدم دارد. عبارت‌های تاریخی «بسته کامل» به پوشش جایگاه‌ها اشاره می‌کنند؛ پاسخ اختصاصی ارزیابی، گذار پیوسته، دوز واقعی و بازبینی مستقل پیش از انتشار همچنان لازم‌اند. تأییدهای محتوایی قبلی حذف نمی‌شوند.\n\n'
 if '> وضعیت تفصیلی دور۲۲۶:' not in text:
  first,rest=text.split('\n',1)
  for_header.write_text(first+'\n\n'+notice+rest.lstrip('\n'),encoding='utf-8',newline='\n')
doc={'round':226,'scope':'chapters4-6 contact dialogue specifications, not implementation','status':'semantic_read_and_bounded_repairs_not_clinical_validation','files':coverage,'totals':{'files':len(coverage),'contacts':sum(v['contacts'] for v in coverage),'decision_nodes':sum(v['decision_nodes'] for v in coverage),'choices':sum(v['choices'] for v in coverage)},'additional_reads':[{'path':f'docs/game-design/{ch}/README.md','coverage':'full'} for ch in groups]+[
{'path':'docs/game-design/phase-4-adult-individual/cases/P4-NEW-02-PERFECTIONISM-CASE-BIBLE-V1.md','coverage':'sampled identity/occupation/formulation lines7,26,41,45,73'},
{'path':'docs/game-design/phase-5-adult-individual/research/SOURCE-AUDIT-ROUND-125C-REMAINING-CONTINUATIONS.md','coverage':'full inherited source trace, not proof of fresh whole-book reading'},
{'path':'docs/game-design/phase-6-adult-individual/research/SOURCE-AUDIT-ROUND-125D-PHASE6.md','coverage':'full'},
{'path':'docs/game-design/phase-6-adult-individual/research/SOURCE-AUDIT-ROUND-125E-PHASE6.md','coverage':'full'}],
'kb_fresh_read':[{'title':'Treating Generalized Anxiety Disorder','authors':'Rygh & Sanderson','year':2004,'pdf_pages_read':[121,122,147,148],'printed_pages':[107,108,133,134],'method':'pypdf extraction; first output hidden by font warnings, pages121/122/147 reread with logging disabled; page148 visible; no install or KB write'}, {'title':'100 Cases in Psychiatry','edition':2,'year':2017,'case':30,'pdf_pages_read':[92,93],'printed_pages':[79,80],'method':'pypdf extraction; obsolete diagnostic assumptions not imported'}],
'not_claimed':['all chapter4-6 case bibles reread','all supervision scripts and learning materials reread','all source books reread','full clinical validation','end-to-end playtest of chapters4-6','all three-node outlines expanded into full clinical dialogues'],
'delegation_note':'P5 Kiarash exact consent/execution branch repairs by campaign_audit were read but not overwritten. P1/P2 active scripts are audited by phase3_audit/root; P7-12 by campaign_audit.'}
(Q/'CHAPTERS04-06-COVERAGE.json').write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(doc['totals']))
