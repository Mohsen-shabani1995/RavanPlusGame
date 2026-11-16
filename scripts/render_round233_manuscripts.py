"""Render authored JSON to readable Persian review copies, never a game runtime."""
from pathlib import Path
import json

ROOT=Path(__file__).resolve().parents[1]
PACK=ROOT/'docs/game-design/phase-4-adult-individual/authored-r233'
OUT=PACK/'readable'
OUT.mkdir(parents=True,exist_ok=True)

def pretty(value):
    if isinstance(value,str):return value
    return json.dumps(value,ensure_ascii=False,indent=2)

rows=[]
for path in sorted(PACK.glob('*.json')):
    data=json.loads(path.read_text(encoding='utf-8-sig'))
    if 'caseId' not in data or 'sessions' not in data:continue
    parts=[f"# متن قابل مرور: {data['displayName']}\n",
        f"نسخه تولیدشده برای مرور محتوایی از [{path.name}](../{path.name}). ویرایش اصلی در همان منبع انجام شود. این فایل بازی قابل اجرا یا تأیید مستقل بالینی نیست.\n",
        '## پیوند با سابقه\n',pretty(data.get('entryBridge',''))+'\n']
    for key,value in data.items():
        if key not in {'caseId','displayName','entryBridge','sessions'}:
            parts += [f'### قرارداد پرونده: {key}\n',pretty(value)+'\n']
    for s in data['sessions']:
        parts += [f"## {s['id']} — روز {s['day']}، ساعت {s['time']}\n",
            f"**هدف:** {s.get('focus','')}\n",
            '**شرط ملاقات:** '+pretty(s['eligibility'])+'\n',
            '**سابقه مورد نیاز:** '+pretty(s.get('predecessor') or s.get('predecessorPolicy'))+'\n',
            '**مدت ملاقات:** ۴۵ دقیقه داستانی؛ دریافت جزء روش جدا ثبت می‌شود.\n',
            '### مرور تجربه بین جلسات\n']
        for key,value in s.items():
            if key not in {'id','day','time','durationMinutes','focus','eligibility','predecessor','predecessorPolicy','entryVariants','turns','exit'}:
                parts += [f'قرارداد ملاقات ({key}): '+pretty(value)+'\n']
        labels={'completed':'انجام‌شده','partial':'بخشی انجام‌شده','notDone':'انجام‌نشده','notAgreed':'توافق قبلی وجود ندارد یا متفاوت است','unknown':'اطلاعات نامعلوم'}
        for key,v in s.get('entryVariants',{}).items():
            parts += [f"**{labels.get(key,key)}:**\n",pretty(v)+'\n']
        parts += ['### گفت‌وگوی تألیفی\n']
        for i,t in enumerate(s['turns'],1):
            parts += [f"#### {i}. {t['id']}\n"]
            if t.get('guard'):parts += ['شرط نمایش: '+pretty(t['guard'])+'\n']
            if t.get('kind')=='exchange':
                parts += ['**درمانگر:** '+pretty(t.get('therapistText') or t.get('therapistTextFrom',''))+'\n',
                          '**مراجع:** '+pretty(t.get('patientText') or t.get('patientTextFrom',''))+'\n']
                for k,v in t.items():
                    if k not in {'id','kind','therapistText','therapistTextFrom','patientText','patientTextFrom','guard'} and v:
                        parts += [f'قاعده/شاخه ({k}): '+pretty(v)+'\n']
            else:
                parts += ['**حرف مراجع/زمینه:** '+pretty(t.get('cue',''))+'\n']
                if t.get('purpose'):parts += ['**هدف نویسندگی:** '+pretty(t['purpose'])+'\n']
                for j,c in enumerate(t.get('choices',[]),1):
                    parts += [f"**انتخاب {j}:** {c['text']}\n",
                        '**پاسخ مراجع:** '+c['reply']+'\n',
                        '**برای سوپرویژن:** '+c.get('supervisorReason','')+'\n']
                    if c.get('supervisorAlternative'):parts+=['**پیشنهاد بهتر:** '+pretty(c['supervisorAlternative'])+'\n']
                    for k,v in c.items():
                        if k not in {'id','text','reply','quality','supervisorReason','supervisorAlternative'} and v:
                            parts += [f'شرط/اثر ({k}): '+pretty(v)+'\n']
                for k,v in t.items():
                    if k not in {'id','kind','cue','purpose','guard','choices'} and v:
                        parts += [f'قاعده اتصال ({k}): '+pretty(v)+'\n']
        parts += ['### نتیجه قابل ثبت و برنامه ادامه\n',pretty(s['exit'])+'\n']
    out=OUT/(path.stem+'.md')
    rendered='\n'.join(line.rstrip() for line in '\n'.join(parts).splitlines()).rstrip()+'\n'
    out.write_bytes(rendered.encode())
    rows.append(f"| {data['displayName']} | {len(data['sessions'])} | [{out.name}]({out.name}) | [{path.name}](../{path.name}) |")
(OUT/'README.md').write_bytes(('# نسخه خواندنی برای مرور متخصص و محسن\n\nمتن‌ها از منابع اصلی تولید شده‌اند. شرط‌ها و دلیل سوپرویژن، یادداشت نویسندگی‌اند و همگی در گفت‌وگوی مراجع نمایش داده نمی‌شوند. این خروجی برای مرور است؛ متن اصلی JSON مرجع ویرایش و نسخه‌گذاری می‌ماند.\n\n| پرونده | جایگاه‌های تألیفی پایه و شرطی | متن خواندنی | منبع اصلی |\n|---|---|---|---|\n'+'\n'.join(rows)+'\n').encode())
print(json.dumps({'readable_case_manuscripts':len(rows),'destination':str(OUT)}))
