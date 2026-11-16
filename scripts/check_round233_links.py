"""Check local targets in newly authored or added Markdown lines only."""
from pathlib import Path
import json,re,subprocess
from urllib.parse import unquote
ROOT=Path(__file__).resolve().parents[1]
GIT=Path('C:/Users/Mohsen-Sh/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/git/cmd/git.exe')
BASE='ff23ed8659b4c7e3f847e53acd4f6335f608ea17'
def git(*args):
 return subprocess.check_output([str(GIT),*args],cwd=ROOT).decode('utf-8')
changed=[p for p in git('diff',BASE,'--name-only','--diff-filter=AM').splitlines() if p.endswith('.md')]
new=[p for p in git('ls-files','--others','--exclude-standard','-z').split('\0') if p.endswith('.md')]
checked=[];errors=[]
for name in sorted(set(changed+new)):
 p=ROOT/name
 if name in new:text=p.read_text(encoding='utf-8-sig')
 else:text='\n'.join(x[1:] for x in git('diff',BASE,'--unified=0','--',name).splitlines() if x.startswith('+') and not x.startswith('+++'))
 for m in re.finditer(r'\]\(([^)]+)\)',text):
  target=m.group(1).strip().strip('<>')
  if target.startswith(('http:','https:','mailto:','#','codex:','plugin:')):continue
  target=unquote(target.split('#',1)[0])
  if not target:continue
  dest=(p.parent/target).resolve()
  checked.append({'file':name,'target':target})
  if not dest.exists():errors.append({'file':name,'target':target,'resolved':str(dest)})
result={'status':'pass' if not errors else 'fail','scope':'local_file_targets_in_added_markdown; not_external_urls_or_heading_anchors',
        'files':len(set(changed+new)),'links':len(checked),'errors':errors}
out=ROOT/'docs/quality/clinical-repairs/round-233/LINK-CHECKS.json'
out.write_bytes((json.dumps(result,ensure_ascii=False,indent=2)+'\n').encode())
print(json.dumps(result,ensure_ascii=True))
raise SystemExit(bool(errors))
