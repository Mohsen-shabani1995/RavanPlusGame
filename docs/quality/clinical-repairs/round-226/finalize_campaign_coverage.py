from pathlib import Path
import json,hashlib,re,collections

out=Path('docs/quality/clinical-repairs/round-226');p=out/'CHAPTERS04-12-COVERAGE.json';c=json.loads(p.read_text(encoding='utf-8-sig'))
# Only files whose entire visible text was read by this agent in R226; not inferred from existence/hash.
full_names={
'KIARASH-CONTACTS-01-04-V1.md','SOROUSH-CONTACTS-01-08-V1.md','NAZANIN-CONTACTS-11-15-V1.md','P7-NEW-01-SOROUSH-CASE-BIBLE-V1.md','PHASE7-METHOD-DOSE-TOOL-MATRIX-V1.md','PHASE7-LEGACY-TRANSITION-CONTACTS-V1.md',
'MAHSA-CONTACTS-01-06-V1.md','P8-NEW-01-MAHSA-CASE-BIBLE-V1.md','PHASE8-METHOD-DOSE-TOOL-MATRIX-V1.md','PHASE8-CARRYOVER-EPISODES-V1.md',
'AMIRREZA-CONTACTS-01-12-V1.md','P9-NEW-01-AMIRREZA-CASE-BIBLE-V1.md','PHASE9-METHOD-DOSE-TOOL-MATRIX-V1.md','PHASE9-CARRYOVER-EPISODES-V1.md',
'AMIRREZA-CONTACTS-13-24-V1.md','POUYAN-CONTACTS-01-12-V1.md','P10-NEW-01-POUYAN-CASE-BIBLE-V1.md','PHASE10-CARRYOVER-EPISODES-V1.md',
'ELHAM-CONTACTS-01-04-AND-DISENGAGEMENT-V1.md','ELHAM-REPLY-AND-OUTREACH-FEEDBACK-V1.md','P11-NEW-01-ELHAM-CASE-BIBLE-V1.md','POUYAN-13-18-AND-AMIRREZA-25-30-V1.md','PHASE11-CONTINUATION-REPLY-LAYER-V1.md','PHASE11-LEGACY-TEMPLATE-DIALOGUE-V1.md','PHASE11-LEGACY-CASE-BINDINGS-V1.md','PHASE11-STATE-BASED-CONTINUITY-ROUTER-V1.md',
'PHASE12-FINAL-CLINICAL-ENCOUNTERS-V1.md','PHASE12-OUTCOME-RESOLVER-V1.md','PHASE12-PROTOCOL-COMPLETION-ELIGIBILITY-AUDIT-V1.md','PHASE12-FINAL-SUPERVISION-AND-LETTERS-V1.md','PHASE12-THREE-EQUAL-ENDINGS-V1.md','PHASE12-OPENING-AND-12-FRAME-RECAP-V1.md','WEEKLY-SUPERVISION-01-03-V1.md',
'PHASE12-ROZHAN-NIMA-METHOD-DOSE-COMPLETION-CONTRACT-V1.md','PHASE12-ROZHAN-NIMA-RECEIPT-MAP-V1.md'}
for ch in range(7,13):
 for f in Path(f'docs/game-design/phase-{ch}-adult-individual').rglob('*.md'):
  if any(x in f.parts for x in ['sessions','continuations','continuity','clinical','supervision','ending','cases']):
   if not any(x['file']==f.as_posix() for x in c['files']):c['files'].append({'chapter':ch,'file':f.as_posix(),'registry_sources':[],'discovery':'active_folder_and_readme_followup','clinical_candidate':f.name!='README.md'})
supplement=[Path('docs/game-design/phase-12-adult-individual/PHASE12-PROTOCOL-COMPLETION-ELIGIBILITY-AUDIT-V1.md'),*Path('docs/content/scientific/protocols').glob('PHASE12*md'),Path('docs/game-design/roadmap/adult-career/clinical/CONTINUATION-SUPERVISION-REPAIR-R226.md'),Path('docs/game-design/roadmap/adult-career/clinical/SAMAN-CURRENT-REVIEW-R226.md')]
for f in supplement:
 if not any(x['file']==f.as_posix() for x in c['files']):c['files'].append({'chapter':12 if 'PHASE12' in f.name else None,'file':f.as_posix(),'registry_sources':[],'clinical_candidate':True,'discovery':'clinical_dependency_followup'})
for f in c['files']:
 path=Path(f['file']);text=path.read_text(encoding='utf-8-sig');ch=f.get('chapter')
 full=path.name in full_names or ch in range(7,12) and 'supervision' in path.parts
 authored=path.name in ['P7-CONTINUATION-REPLIES-R226.md','P8-CONTINUATION-REPLIES-R226.md','P9-CONTINUATION-REPLIES-R226.md','CONTINUATION-SUPERVISION-REPAIR-R226.md','SAMAN-CURRENT-REVIEW-R226.md']
 f['read_scope']='fully_authored_and_read_R226' if authored else 'fully_read_R226' if full else 'not_reread_by_campaign_agent_R226'
 f['reader']='/root/campaign_audit' if full or authored else None
 if isinstance(ch,int) and 4<=ch<=6:
  f['delegated_coverage']='CHAPTERS04-06-COVERAGE.json';f['owner']='/root/science_audit'
 if path.name=='PHASE10-CARRYOVER-DIALOGUE-R226.md':
  f['read_scope']='authored_by_root_and_independently_read_by_science_R226';f['reader']=['/root','/root/science_audit'];f['owner']='/root'
 f['lines']=len(text.splitlines());f['chars']=len(text);f['sha256_after']=hashlib.sha256(path.read_bytes()).hexdigest()
 f['table_node_ids']=sorted(set(re.findall(r'^\|\s*`?([A-Z][A-Z0-9-]*(?:-N\d+|-\d{2}))`?\s*\|',text,re.M)))
 f['table_unique_node_count']=len(f['table_node_ids'])
 f['clinical_candidate']=any(x in path.parts for x in ['sessions','continuations','continuity','clinical','supervision','ending','cases']) or 'METHOD-DOSE' in path.name or 'RECEIPT' in path.name
c['status']='bounded_repair_record_not_blanket_completion';c['date']='2026-11-14';c['scope_statement']='Clinical/supervision/ending files named here were read as marked; all learning/career/calendar PDFs and all branches of the twelve-chapter project were not re-read or executed. Counts are text coverage only.'
c['registry_read_scope']='all 22 JSON files parsed for references, counts and minute fields; parsing is not clinical reading'
c['additional_sample_reads']=[{'file':'docs/game-design/cases/phase-2/CASE-P2-03-SHIVA/CASE-BIBLE.md','lines':'1-50'},{'file':'docs/game-design/cases/phase-2/CASE-P2-04-KAMRAN/CASE-BIBLE.md','lines':'1-42'}]
c['additional_full_context_reads']=['docs/game-design/phase-3-adult-individual/cases/P3-NEW-01-RECURRENT-DEPRESSION-CASE-BIBLE-V1.md','docs/game-design/roadmap/adult-career/ADULT-CAREER-12-CHAPTER-ROADMAP-V1.md','docs/quality/clinical-readiness/round-225/CHAPTERS-05-12.md','docs/quality/clinical-repairs/round-226/CHAPTERS04-06-REPAIR-REPORT.md']
c['summary']=dict(collections.Counter(f['read_scope'] for f in c['files']))
p.write_text(json.dumps(c,ensure_ascii=False,indent=2),encoding='utf-8')

checks=[]
for ch in [7,8,9]:
 folder=Path(f'docs/game-design/phase-{ch}-adult-individual/continuations');a=next(folder.glob('PHASE*.md'));b=folder/f'P{ch}-CONTINUATION-REPLIES-R226.md'
 ids=lambda f:re.findall(r'^\| ([A-Z0-9-]+-N\d+) \|',f.read_text(encoding='utf-8-sig'),re.M)
 x,y=ids(a),ids(b)
 checks.append({'chapter':ch,'base':a.as_posix(),'reply_layer':b.as_posix(),'base_nodes':len(x),'reply_nodes':len(y),'reply_choices':len(y)*3,'missing':list(set(x)-set(y)),'extra':list(set(y)-set(x)),'duplicate_reply_ids':len(y)!=len(set(y)),'status':'pass' if set(x)==set(y) and len(y)==len(set(y)) else 'fail'})
links=[]
for f in c['files']:
 if f['read_scope'] not in ['fully_authored_and_read_R226','fully_read_R226']:continue
 path=Path(f['file']);text=path.read_text(encoding='utf-8-sig')
 for label,href in re.findall(r'\[([^\]]+)\]\(([^)]+)\)',text):
  if 'R226' not in href and 'round-226' not in href and 'CASE-DOSE' not in href:continue
  if '://' in href or href.startswith('#'):continue
  if not (path.parent/href.split('#')[0]).exists():links.append({'file':f['file'],'href':href})
qa={'round':226,'checks':checks,'new_broken_links':links,'test_scope':'structural node coverage/link checks only; not clinical validation or executable gameplay; semantic reading is in coverage/report','status':'pass' if not links and all(x['status']=='pass' for x in checks) else 'fail'}
(out/'CHAPTERS07-12-STRUCTURAL-QA.json').write_text(json.dumps(qa,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'coverage':c['summary'],'node_qa':checks,'broken_links':links},ensure_ascii=False))
