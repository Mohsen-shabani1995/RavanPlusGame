from pathlib import Path
p=Path('prototypes/phase-01-foundation/qa/round-224/playthrough.mjs')
s=p.read_text(encoding='utf-8')
s=s.replace('async function wheelCheck(selector){const r=', "async function wheelCheck(selector){await ev(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await delay(100);const r=")
p.write_text(s,encoding='utf-8')
p=Path('prototypes/phase-01-foundation/src/PhaseThreePanels.tsx');s=p.read_text(encoding='utf-8')
s=s.replace('<div className="p3-note-section" key={k}><h3>{label}</h3><p>{d.note[k]||\'این بخش هنوز خالی است.\'}</p></div>', '<details className="p3-note-section" key={k}><summary>{label}</summary><p>{d.note[k]||\'این بخش هنوز خالی است.\'}</p></details>')
p.write_text(s,encoding='utf-8')
