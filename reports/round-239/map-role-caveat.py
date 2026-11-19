from pathlib import Path
import json
p=Path('docs/content-revision/round-239/longitudinal/INDEX.json');d=json.loads(p.read_text(encoding='utf8'))
d['coverage']['kind_label_caveat']='Coarse registry labels only: 345 planned_conditional_clinical includes coordination-only source paths such as P10-W11-FAR-FU7. Do not report 345 therapy sessions. Resolve role and method dose from source and actual save.'
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
p=Path('reports/round-239/map-validate.py');s=p.read_text(encoding='utf8');s=s.replace("'clinical_templates':345","'registry_other_cards':345,'service_role_limit':'Registry labels do not establish 345 therapy sessions; inspect source role and actual state'");p.write_text(s,encoding='utf8')
p=Path('reports/round-239/map-build.py');s=p.read_text(encoding='utf8');s=s.replace("'received_sessions':None}","'received_sessions':None,'kind_label_caveat':'Coarse registry labels; 345 includes coordination-only paths such as P10-W11-FAR-FU7, not 345 therapy sessions.'}");p.write_text(s,encoding='utf8')
