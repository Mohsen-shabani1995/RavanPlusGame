from pathlib import Path
import json,re
root=Path('prototypes/phase-01-foundation')
for name in ['phase-three-save','phase-three-source']:
 src=root/'scripts'/f'{name}-round223.cjs'
 dst=root/'scripts'/f'{name}-round224.cjs'
 dst.write_text(src.read_text(encoding='utf-8'),encoding='utf-8')
p=root/'scripts/export-phase-three-round224.cjs'
s=(root/'scripts/export-phase-three-round223.cjs').read_text(encoding='utf-8').replace('runtime-round223','runtime-round224').replace('دور۲۲۳','دور۲۲۴').replace('ROUND223-CONTINUATION-AUTHORING','ROUND224-CLINICAL-REVIEW').replace('ROUND223-NEW-CASE-AUTHORING','ROUND224-NEW-CASE-REVIEW')
s=s.replace('[e.week,e.day,e.time,e.fictionalMinutes],[r.week,r.day,r.time,r.minutes]', '[e.week,e.day,e.time],[r.week,r.day,r.time]')
s=s.replace('همه زمان‌های داستانی با رجیستری جاری تطبیق داده شدند.', 'روز و ساعت‌ها با رجیستری تطبیق دارند. نمایش هر جلسه طبق تصمیم محسن در دور۲۲۴ برابر ۴۵ دقیقه است؛ این یک قرارداد نمایشی است و جای دوز پروتکل واقعی را نمی‌گیرد.')
p.write_text(s,encoding='utf-8')
p=root/'src/PhaseThreeGame.tsx';s=p.read_text(encoding='utf-8')
s=s.replace('زمان جلسه {Math.round(d.node/e.turns.length*e.fictionalMinutes)} / {e.fictionalMinutes} دقیقه','زمان جلسه: {Math.round(d.node/e.turns.length*e.fictionalMinutes).toLocaleString(\'fa-IR\')} از {e.fictionalMinutes.toLocaleString(\'fa-IR\')} دقیقه')
p.write_text(s,encoding='utf-8')
p=root/'src/PhaseThreeSupervision.tsx';s=p.read_text(encoding='utf-8')
s=s.replace("import type {P3Update} from './PhaseThreePanels';", "import {P3HistoryPager,type P3Update} from './PhaseThreePanels';")
s=s.replace('<h2>{cases[current.id].name} · ادامه از جلسه {encounter.session}</h2>', '<h2>{cases[current.id].name} · ادامه از جلسه {encounter.session}</h2><p>دیدارهای این مرور: {attempts.filter(x=>x.encounter.startsWith(current.id)).map(x=>encounters.find(e=>e.key===x.encounter)!.session).join(\'، \')}</p><details><summary>مرور سوابق و مقایسه با دیدار قبلی</summary><P3HistoryPager key={current.id} save={save} client={encounter.client}/></details>{save.reviews.filter(r=>r.week<week&&r.caseNotes[current.id]).slice(-1).map(r=><p key={r.week}><b>یادداشت تو از سوپرویژن قبلی:</b> {r.caseNotes[current.id]}</p>)}')
p.write_text(s,encoding='utf-8')
