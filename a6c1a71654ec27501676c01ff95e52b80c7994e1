"""Verify changed documentation and preserve the authorized review prototype.
No path in the read-only knowledge base is used for writing or backup output.
"""
import argparse, hashlib, json, re, shutil
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote

root=Path(__file__).resolve().parents[2]
report=root/'docs/quality/clinical-repairs/round-226'
before=root/'backups/round-226-before'
manifest=json.loads((before/'MANIFEST.json').read_text(encoding='utf-8-sig'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old={r['path']:r['sha256'] for r in manifest['files']}
# Historical QA folders contain browser caches and deliberately malformed import
# fixtures. Preserve them in place; this checkpoint includes current evidence.
selection=['docs','scripts','qa/round-226','prototypes/phase-01-foundation/src','prototypes/phase-01-foundation/scripts','prototypes/phase-01-foundation/qa/round-226','prototypes/phase-01-foundation/public','prototypes/phase-01-foundation/dist']
def files():
    found=set()
    for name in selection:
        p=root/name
        if p.exists():found.update(x for x in p.rglob('*') if x.is_file() and '__pycache__' not in x.parts and x.suffix!='.pyc')
    found.update(p for p in (root/'prototypes/phase-01-foundation').iterdir() if p.is_file() and (p.suffix in ['.json','.html','.ts','.md'] or p.name.endswith('.lock')))
    if (root/'AGENTS.md').is_file():found.add(root/'AGENTS.md')
    return sorted(found)
changed=[];missing=[];r225=[];bad=[];parsed=0;invalid_json=[]
for name,digest in old.items():
    p=root/name
    if not p.exists():missing.append(name)
    elif sha(p)!=digest:changed.append(name)
    if '/clinical-readiness/round-225/' in name:r225.append({'path':name,'unchanged':p.is_file() and sha(p)==digest})
new=[]
for p in files():
    name=p.relative_to(root).as_posix()
    if name not in old:new.append(name)
    if p.suffix=='.json' and (name in changed or name in new):
        try:
            json.loads(p.read_text(encoding='utf-8-sig'));parsed+=1
        except (json.JSONDecodeError,UnicodeError) as exc:
            invalid_json.append({'file':name,'error':str(exc)})
    if p.suffix!='.md' or not (name in changed or name in new):continue
    text=p.read_text(encoding='utf-8-sig')
    prior=(before/name).read_text(encoding='utf-8-sig') if (before/name).exists() else ''
    previous=set(re.findall(r'\[[^\]]*\]\(([^)]+)\)',prior))
    for link in re.findall(r'\[[^\]]*\]\(([^)]+)\)',text):
        if link in previous or link.startswith(('http:','https:','#','mailto:','data:','codex:')):continue
        target=unquote(link.strip('<>').split('#')[0].split('?')[0])
        if not target:continue
        target=re.sub(r':\d+$','',target)
        resolved=(p.parent/target).resolve()
        if not resolved.exists():bad.append({'file':name,'target':link})
assets=[]
for p in (root/'prototypes/phase-01-foundation/public').rglob('*'):
    if p.is_file():
        historical=root/'backups/round-224-after'/p.relative_to(root)
        assets.append({'path':p.relative_to(root).as_posix(),'unchanged':historical.is_file() and sha(p)==sha(historical)})
qa=root/'prototypes/phase-01-foundation/qa/round-226'
qa_results={}
for name in ['results.json','early-repairs-results.json','phase1-supervision-results.json','phase2-repair-results.json','legacy-import-results.json']:
    value=json.loads((qa/name).read_text(encoding='utf-8-sig'));qa_results[name]=value.get('passed') is True
result={'round':226,'verifiedAt':datetime.now(timezone.utc).isoformat(),'changed_tracked_files':changed,'new_selected_files':new,'missing_before_files':missing,'r225_historical_audit':r225,'parsed_changed_json_files':parsed,'invalid_json':invalid_json,'new_broken_local_links':bad,'assets_count':len(assets),'public_assets_unchanged_from_r224':all(x['unchanged'] for x in assets),'browser_evidence':qa_results,'limits':'File integrity and structural/link checks only; not independent clinical validation or all dialogue paths.'}
(report/'WORKSPACE-VERIFICATION.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'changed':len(changed),'new':len(new),'missing':missing,'invalid_json':invalid_json,'broken_links_count':len(bad),'broken_links_first_12':bad[:12],'r225_unchanged':all(x['unchanged'] for x in r225),'assets_unchanged':result['public_assets_unchanged_from_r224'],'browser':qa_results},ensure_ascii=False))
assert not missing and not bad and not invalid_json and all(x['unchanged'] for x in r225) and all(qa_results.values())
assert result['public_assets_unchanged_from_r224']
parser=argparse.ArgumentParser();parser.add_argument('--backup',action='store_true');args=parser.parse_args()
if args.backup:
    destination=root/'backups/round-226-after'
    assert destination.resolve().is_relative_to(root.resolve())
    assert not destination.exists(),'Existing checkpoint is never overwritten'
    destination.mkdir()
    entries=[]
    for p in files():
        rel=p.relative_to(root);target=destination/rel
        target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target)
        digest=sha(p);assert digest==sha(target)
        entries.append({'path':rel.as_posix(),'sha256':digest,'bytes':p.stat().st_size})
    (destination/'MANIFEST.json').write_text(json.dumps({'round':226,'createdAt':datetime.now(timezone.utc).isoformat(),'files':entries,'copies_verified':True,'scope':'Documents, review source/config/scripts, QA evidence, built local preview, all current public assets; no dependencies or knowledge-base originals.'},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    (destination/'README.md').write_text('# پشتیبان پس از دور۲۲۶\n\nتمام فایل‌های فهرست MANIFEST پس از کپی با SHA-256 منبع مقایسه شدند. اصل منابع پایگاه دانش و پوشه وابستگی‌ها در این پشتیبان نیستند. گزارش اصلی در docs/quality/clinical-repairs/round-226/README.md است. این نسخه، نمونه مرور محلی است و تأیید بالینی/انتشار محصول نیست.\n',encoding='utf-8')
    print(json.dumps({'backup':destination.as_posix(),'verified_files':len(entries),'bytes':sum(x['bytes'] for x in entries)}))
