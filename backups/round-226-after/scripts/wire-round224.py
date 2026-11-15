from pathlib import Path
p=Path('prototypes/phase-01-foundation/src')
f=p/'PhaseThreePanels.tsx'
s=f.read_text(encoding='utf-8').replace('setConfirm(ev.target.checked))','setConfirm(ev.target.checked)')
s=s.replace('<button key={label} className={step===i?', '<button key={label} aria-label={label} title={label} className={step===i?')
f.write_text(s,encoding='utf-8')
f=p/'PhaseThreeGame.tsx'
s=f.read_text(encoding='utf-8')
s=s.replace("import { agreed, blankP3Note, p3Answer, p3ChoiceOrder, p3LatestNote, p3NoteDraft, p3Notices, p3PriorAgreement, p3Progress, p3ReviewEvidence, resolveP3Turn }", "import { blankP3Note, p3Answer, p3ChoiceOrder, p3Notices, p3PriorAgreement, p3Progress, resolveP3Turn }")
s=s.replace("import type { P3Attempt, P3Draft, P3Encounter, P3Note, P3Review, P3Save }", "import type { P3Draft, P3Encounter, P3Save }")
s=s.replace("import './phaseThree.css';", "import './phaseThree.css';\nimport {P3FileLibrary,P3HistoryPager,P3SessionChart,P3SessionRecord} from './PhaseThreePanels';\nimport {P3Supervision} from './PhaseThreeSupervision';\nimport {p3FinancialFrame} from './phaseThreeFinance';")
s='\n'.join(line for line in s.split('\n') if not line.startswith('const noteLabels:') and not line.startswith('const noteView='))
s=s.replace('const target=restoreP3File(await file.text())','const target=await restoreP3File(await file.text())')
s=s.replace("const fixture=save.fixture;", "const fixture=save.fixture;\n const greeting=save.source.name==='همکار عزیز'?'همکار عزیز':`${save.source.name.trim().split(/\\s+/)[0]} عزیز`;\n const finance=p3FinancialFrame(save);")
s=s.replace('{save.source.name} عزیز، مسیرت ادامه دارد','{greeting}، مسیرت ادامه دارد')
s=s.replace('<strong>دکتر محسن شعبانی</strong>', '<h2>در این ماه چه یاد می‌گیری؟</h2><p>ماه قبل روی شناخت مشکل و ساختن رابطه درمانی کار کردی. اکنون یاد می‌گیری برنامه درمان را اجرا کنی، اثر تمرین‌ها را بررسی کنی و اگر پیشرفت کم بود، برنامه را با مراجع تغییر بدهی.</p><p>همچنین دو پرونده را از درمانگر قبلی تحویل می‌گیری: سابقه را می‌خوانی و از همان مسیر ادامه می‌دهی. در سوپرویژن، برای تصمیم‌هایت دلیل می‌آوری و قدم بعد را روشن می‌کنی.</p><strong>دکتر محسن شعبانی</strong>')
a=s.index(" {tab==='files'&&");b=s.index(" {tab==='inbox'&&",a)
s=s[:a]+" {tab==='files'&&<P3FileLibrary save={save} visibleCases={visibleCases} update={update}/>}\n"+s[b:]
a=s.index(" {tab==='finance'&&");b=s.index(" {tab==='profile'&&",a)
s=s[:a]+''' {tab==='finance'&&<section><h1>حساب همکاری از شروع مسیر</h1><p>سهم درمانگر ۵۰٪ و سهم مرکز ۵۰٪ است. اعتبارها مربوط به بازی‌اند؛ بازکردن دوباره پرونده یا غیبت درآمد تازه‌ای ندارد.</p>{finance.standaloneReview&&<p>این مرور با داده فرضی شروع شده؛ درآمد ماه‌های قبلی در آن ساخته نشده است.</p>}{(!finance.hasPriorFinance||finance.missingSessionIds.length>0)&&<p>بخشی از سابقه مالی قبلی در این ذخیره موجود نیست؛ فقط مبالغ ثبت‌شده نمایش داده می‌شوند.</p>}<div className="p3-report-stats"><span>مانده ماه‌های قبل<b>{finance.openingBalance}</b></span><span>خالص این ماه<b>{finance.currentNet}</b></span><span>مانده مسیر<b>{finance.totalBalance}</b></span></div><div className="p3-table-scroll"><table><thead><tr><th>فصل</th><th>جلسه ثبت‌شده</th><th>دریافتی کل</th><th>سهم مرکز</th><th>سهم درمانگر از جلسه‌ها</th><th>هزینه</th><th>خالص</th></tr></thead><tbody>{finance.chapters.map(c=><tr key={c.chapter}><td>{c.chapter}</td><td>{c.sessionCount}</td><td>{c.gross}</td><td>{c.center}</td><td>{c.earned}</td><td>{c.expenses}</td><td>{c.balance}</td></tr>)}</tbody></table></div><details><summary>ریز گردش ثبت‌شده</summary>{finance.entries.map(e=><p key={e.id}>{e.label} · خالص: {e.net} اعتبار</p>)}</details></section>}
'''+s[b:]
a=s.index('function P3PriorHistory(');b=s.index('function P3Consult(',a)
s=s[:a]+s[b:]
s=s.replace(",[confirm,setConfirm]=useState(false)",'')
a=s.index(' const previous=');b=s.index(' return <main className="p3-session"',a)
s=s[:a]+''' const history=<P3HistoryPager save={save} client={e.client}/>;
 if(d.view==='chart')return <P3SessionChart e={e} save={save} d={d} setD={setD} close={close}/>;
 if(d.view==='note')return <P3SessionRecord e={e} d={d} setD={setD} onPause={close} onBack={()=>setD(x=>({...x,view:'session'}))} onSubmit={()=>{update(s=>{if(s.attempts.some(a=>a.encounter===e.key))return s;const drafts={...s.drafts};delete drafts[e.key];return {...s,drafts,attempts:[...s.attempts,{encounter:e.key,answers:d.answers,goal:d.goal,note:d.note,personalNote:d.personalNote,priorAgreement:d.priorAgreement,completedAt:new Date().toISOString()}]};});close();}}/>;
'''+s[b:]
s=s.replace('زمان داستانی {Math.round','زمان جلسه {Math.round')
s=s[:s.index('\nfunction P3Supervision(')]+'\n'
f.write_text(s,encoding='utf-8')
f=p/'phaseThreeRuntime.ts'
s=f.read_text(encoding='utf-8')
s="import {isP3PriorFinance} from './phaseThreeFinance';\n"+s
s=s.replace(" if(s.source.reviewSource!==undefined", " if(s.source.priorFinance!==undefined&&(!isP3PriorFinance(s.source.priorFinance)||s.source.priorFinance.reviewSource!==s.fixture))return fail();\n if(s.source.reviewSource!==undefined")
for name in ['نیما رضوی','پریسا کاویانی','سامان فرهمند','نگار امینی']:
 s=s.replace(name,name.split()[0])
f.write_text(s,encoding='utf-8')
