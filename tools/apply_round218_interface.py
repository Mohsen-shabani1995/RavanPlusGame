from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'prototypes/phase-01-foundation/src'
p = root / 'PhaseTwoEncounter.tsx'
s = p.read_text(encoding='utf-8-sig')
s = s.replace('type View = "chart" | "session" | "record" | "feedback";', 'type View = "chart" | "session" | "record" | "feedback";\nconst emptyNote = (): ClinicalNoteDraft => ({ clientReport: "", therapistObservation: "", provisionalUnderstanding: "", unknowns: "", nextPlan: "" });')
s = s.replace('draft?.record ?? encounter.recordSuggestion', 'draft?.record ?? emptyNote()')
s = s.replace('  const [repairSeen, setRepairSeen] = useState(false);', '''  const [personalWriting, setPersonalWriting] = useState(saved ? "سابقه ثبت‌شده" : state.desk.quickNotes[`p2-note-authored:${encounter.id}`] ?? "");
  const supervisionNotes = [1, 2, 3, 4].flatMap(week => {
    const text = state.desk.quickNotes[`p2-supervision-w${week}-${encounter.caseId}`];
    return text ? [{ week, text }] : [];
  });''')
s = s.replace('const noteReady = Object.values(record).every(value => value.trim().length >= 8);', 'const noteReady = Object.values(record).every(value => value.trim().length >= 8) && (Boolean(saved) || personalWriting.trim().length >= 20);')
s = s.replace('    setRecord(phaseTwoDraft(encounter, choices, repairs));\n    setView("record");', '    setView("record");')
s = s.replace("encounter.revision !== 'p2-r217'", "encounter.revision !== 'p2-r218'")
s = s.replace('<h1>{history.length ? "مسیر قبلی را جلسه‌به‌جلسه مرور کن" : "اطلاعات محدود را با تشخیص اشتباه نگیر"}</h1>', '<h1>{history.length ? "مسیر قبلی را جلسه‌به‌جلسه مرور کن" : `آشنایی اولیه با ${encounter.client}`}</h1><p><b>مشخصات اولیه:</b> {encounter.age} · {encounter.occupation}</p><p><b>دلیل درخواست جلسه:</b> {encounter.referralBrief}</p>{supervisionNotes.length > 0 && <details open><summary>یادداشت‌های من از راهنمایی دکتر شعبانی</summary>{supervisionNotes.map(n => <article key={n.week}><b>سوپرویژن هفته {n.week}</b><p style={{whiteSpace:"pre-wrap"}}>{n.text}</p></article>)}</details>')
s = s.replace('goal={goal} history={history} orders=', 'goal={goal} history={history} supervisionNotes={supervisionNotes} orders=')
start = s.index('  if (view === "record") return')
s = s[:start] + '''  const writeField = (key: keyof ClinicalNoteDraft, value: string) => {
    setRecord(previous => ({ ...previous, [key]: value }));
    setPersonalWriting(value);
    state.changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [`p2-note-authored:${encounter.id}`]: value } }));
  };
  const suggestBlanks = () => {
    const suggestion = phaseTwoDraft(encounter, choices, repairs);
    setRecord(previous => Object.fromEntries(noteFields.map(f => [f.key, previous[f.key].trim() ? previous[f.key] : suggestion[f.key]])) as ClinicalNoteDraft);
  };
  if (view === "record") return <main className="p2-nil-record"><header><Brand encounter={encounter} /><div><small>پرونده طولی {encounter.client}</small><strong>یادداشت مستقل جلسه {encounter.session}</strong></div><span>یادداشت شخصی قابل ویرایش</span></header><section><article className="p2-nil-record-context"><h1>از نگاه خودت بنویس</h1><p>چه چیزی از مراجع فهمیدی؟ چه چیزی هنوز روشن نیست و بر سر کدام قدم بعدی توافق شد؟ هر بخش را با زبان خودت ثبت کن.</p><div><small>هدف جلسه</small><span>{goal}</span></div><div><small>یادداشت سریع</small><span>{quickNote || "یادداشت سریعی ثبت نشد."}</span></div><p>اول یک جمله از خودت بنویس (حداقل ۲۰ نویسه). سپس می‌توانی با دکمه زیر بخش‌های خالی را از گفت‌وگوی ثبت‌شده تکمیل و ویرایش کنی؛ نوشته خودت حفظ می‌شود.</p><button className="secondary-button" disabled={!saved && personalWriting.trim().length < 20} onClick={suggestBlanks}>ساخت پیش‌نویس برای بخش‌های خالی</button><details><summary>مرور گفت‌وگوی همین جلسه</summary>{encounter.nodes.map((n,i) => { const c=n.choices[choices[i]]; return c && <p key={n.id}><b>{encounter.client}:</b> {n.clientLine}<br/><b>من:</b> {c.text}<br/><b>پاسخ مراجع:</b> {c.response}</p>; })}</details></article><div className="p2-nil-record-fields">{noteFields.map(field => <label key={field.key}><span>{field.label}</span><small>{field.helper}</small><textarea rows={4} value={record[field.key]} placeholder="با زبان خودت بنویس…" onChange={event => writeField(field.key, event.target.value)} /></label>)}</div></section><div className="p2-nil-record-actions">{saved && <label>دلیل اصلاح<textarea value={revisionReason} onChange={e => setRevisionReason(e.target.value)} /></label>}{saved && <button className="primary-button" disabled={!noteReady || revisionReason.trim().length < 5} onClick={() => { state.changeDesk(d => reviseRecord(d, encounter.id, saved.record, record, revisionReason)); setRevisionSaved(true); }}>ذخیره نسخه اصلاح‌شده</button>}{revisionSaved && <span role="status">نسخه جدید ثبت شد؛ نسخه قبلی محفوظ است.</span>}<button className="secondary-button" onClick={() => setView("session")}>بازگشت به گفت‌وگو</button><button className="primary-button" disabled={!noteReady} onClick={() => setView("feedback")}>مرور یادداشت و ثبت جلسه</button></div></main>;

  return <main className="p2-nil-record"><header><Brand encounter={encounter}/><strong>ثبت جلسه {encounter.session}</strong></header><section><article className="p2-nil-record-context"><h1>یادداشت این جلسه آماده ثبت است</h1><p>گفت‌وگو و یادداشت تو به همین جلسه در پرونده {encounter.client} اضافه می‌شوند. تصمیم‌ها در سوپرویژن هفته {encounter.week} با دکتر شعبانی مرور خواهند شد.</p><p>پیش از تأیید، برنامه جلسه بعد و مواردی را که هنوز باید روشن شوند مرور کن.</p></article><article className="p2-nil-record-fields">{noteFields.map(f => <div key={f.key}><h2>{f.label}</h2><p style={{whiteSpace:"pre-wrap"}}>{record[f.key]}</p></div>)}</article></section><div className="p2-nil-record-actions"><button className="secondary-button" onClick={()=>setView("record")}>ویرایش یادداشت</button><button className="primary-button" onClick={saved ? onClose : complete}>{saved ? "بازگشت به میز کار" : "تأیید ثبت و بازگشت به تقویم"}</button></div></main>;
}
'''
p.write_text(s, encoding='utf-8')
p = root/'PhaseTwoSession.tsx'
s=p.read_text(encoding='utf-8')
s=s.replace('repairs: string[]; quickNote:', 'supervisionNotes: { week: number; text: string }[];\n  repairs: string[]; quickNote:')
s=s.replace('<HistoryList history={p.history} />', '<HistoryList history={p.history} />{p.supervisionNotes.map(n => <article key={n.week}><b>یادداشت من از سوپرویژن هفته {n.week}</b><p style={{whiteSpace:"pre-wrap"}}>{n.text}</p></article>)}')
p.write_text(s,encoding='utf-8')
p = root/'phaseTwoClinicalRuntime.ts'
s=p.read_text(encoding='utf-8-sig')
s=s.replace("import { draftFromConversation", "import { phaseTwoEncountersRound217 } from './phaseTwoData.round217';\nimport { draftFromConversation")
s=s.replace("if (nodeIds?.some(id => id.startsWith('R217-'))) return encounter;", "if (nodeIds?.some(id => id.startsWith('R218-'))) return encounter;\n  if (nodeIds?.some(id => id.startsWith('R217-'))) return phaseTwoEncountersRound217.find(e => e.id === encounter.id)!;")
p.write_text(s,encoding='utf-8')
