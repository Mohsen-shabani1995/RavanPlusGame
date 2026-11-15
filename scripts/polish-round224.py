from pathlib import Path
p=Path('prototypes/phase-01-foundation/src')
f=p/'PhaseThreeSupervision.tsx';s=f.read_text(encoding='utf-8')
s=s.replace('مهین به وقت پیگیری نیامده و مرکز از راه خصوصیِ مجاز پیگیری می‌کند. نیلوفر پایان توافق‌شده درمانش را پشت سر گذاشته و کامران نزد من ادامه می‌دهد. این‌ها با غیبت یا قطع بی‌خبر درمان یکی نیستند.', 'مهین به وقت پیگیری نیامده و مرکز از راه خصوصیِ مجاز پیگیری می‌کند. وضعیت نیلوفر و کامران را هم مطابق جمع‌بندی واقعی پرونده‌شان نگه می‌داریم؛ نبودن در تقویم این ماه به‌تنهایی به معنی پایان درمان نیست.')
f.write_text(s,encoding='utf-8')
f=p/'PhaseThreePanels.tsx';s=f.read_text(encoding='utf-8')
s=s.replace('هنوز یادداشت سوپرویژن این پرونده در ماه سوم ثبت نشده است. توصیه‌های ماه قبل در سوابق پرونده در دسترس‌اند.', 'هنوز یادداشت سوپرویژن این پرونده در ماه سوم ثبت نشده است. اگر توصیه‌ای در پرونده انتقالی وجود داشته باشد، آن را در «جلسه‌های قبلی» می‌بینی.')
s=s.replace('<h1>از مسیر قبلی ادامه بده</h1>',"<h1>{historyRows(save,e.client).length?'از مسیر قبلی ادامه بده':'با مراجع و دلیل مراجعه آشنا شو'}</h1>")
s=s.replace("[['history','جلسه‌های قبلی'],['intake','پذیرش و مسیر'],['supervision','یادداشت سوپرویژن']]","[['history','جلسه‌های قبلی'],['intake','پذیرش و مسیر'],['supervision','یادداشت سوپرویژن'],['trend','مقایسه روند']]")
s=s.replace("tab==='history'?<P3HistoryPager key={id}","tab==='trend'?<P3CaseTrend save={save} client={name}/>:tab==='history'?<P3HistoryPager key={id}")
s+='''
function P3CaseTrend({save,client}:{save:P3Save;client:string}){
 const rows=historyRows(save,client).filter(r=>!r.id.includes('SUP')&&!r.id.includes('ADDENDUM'));
 return <section><h2>از اولین یادداشت تا آخرین دیدار</h2><p>گفته‌ها و نیازهای باقی را کنار هم بخوان. این مقایسه به‌تنهایی تشخیص یا درصد بهبود نمی‌سازد.</p>{rows.length<2?<p>برای مقایسه هنوز دو یادداشت در این پرونده نداریم.</p>:[rows[0],rows.at(-1)!].map(r=><article className="p3-note-section" key={r.id}><h3>{r.label.split(' — ')[0]}</h3><p>{r.note.report}</p><h4>موضوع‌های باقی</h4><p>{r.note.remaining}</p><h4>قدم بعد</h4><p>{r.note.nextPlan}</p></article>)}</section>;
}
'''
f.write_text(s,encoding='utf-8')
f=p/'phaseThreeData.ts';s=f.read_text(encoding='utf-8')
s=s.replace('// Source: canonical P3 encounter registry. NEG2 reconciled to its case bible (45m).','// Calendar/session counts follow the canonical registry. R224 user direction sets\n// the prototype display to 45 minutes; source protocol dose remains separate.')
s=s.replace('session,phaseSession,fictionalMinutes], index)', 'session,phaseSession], index)')
s=s.replace('پرونده‌ها ← مسیر درمان','پرونده‌ها ← پذیرش و مسیر').replace('پرونده‌ها ← مرور روند','پرونده‌ها ← مقایسه روند')
f.write_text(s,encoding='utf-8')
