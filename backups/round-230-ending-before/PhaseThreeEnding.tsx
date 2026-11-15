import {phaseThreeEncounters as encounters,p3CaseMeta as cases} from './phaseThreeData';
import {agreed,p3LatestNote} from './phaseThreeRuntime';
import {p3EncounterForSave} from './phaseThreeClinicalVersions';
import type {P3Save,P3Turn} from './phaseThreeTypes';

const domains:{title:string;kinds:P3Turn['kind'][];meaning:string}[]=[
 {title:'شنیدن و فهمیدن مسیر مراجع',kinds:['opening','review','agenda'],meaning:'شروع با حال فعلی، مرور تجربه قبلی و تعیین اولویت با خود مراجع.'},
 {title:'ارزیابی و فهم مسئله',kinds:['assessment','formulation'],meaning:'روشن‌کردن داده‌های لازم، مرز پزشکی و معنی نشانه‌ها؛ بدون نتیجه‌گیری عجولانه.'},
 {title:'انتخاب قدم درمانی متناسب',kinds:['intervention','reflection'],meaning:'پیشنهاد متناسب با مسئله و آمادگی مراجع، و شنیدن نتیجه یا مانع آن.'},
 {title:'توافق و بستن جلسه',kinds:['agreement','closing'],meaning:'جمع‌بندی مشترک، توافق قابل انجام و روشن‌کردن قدم بعد؛ بدون فرضِ رضایت یا بهبود.'},
];
export function P3Ending({save,update}:{save:P3Save;update:(fn:(s:P3Save)=>P3Save)=>void}){
 const rows=save.attempts.flatMap(a=>{const e=p3EncounterForSave(a.encounter,save)!;return a.answers.map(answer=>({answer,e,turn:e.turns.find(t=>t.id===answer.turnId)!}));});
 const good=rows.filter(r=>r.answer.preferred),flagged=rows.filter(r=>!r.answer.preferred);
 const reviewed=new Set(save.reviews.flatMap(r=>r.reviewedIds));
 const lastReview=save.reviews.find(r=>r.week===4);
 return <section className="p3-ending"><small>کارنامه ماه سوم · از تجربه به قدم بعد</small><h1>{save.source.name}، مسیر این ماهت دیده می‌شود</h1>
 <p>در {save.attempts.length} جلسه، پیوند گذشته و امروز هشت مراجع را دنبال کردی و چهار بار با دکتر شعبانی مسیر را مرور کردی. حالا پرونده فقط مجموعه‌ای از سؤال‌ها نیست؛ هر تصمیم، پاسخ و توافق در ادامه آن جای دارد.</p>
 <div className="p3-report-stats"><span><b>{good.length}</b> انتخاب متناسب هدف آموزشی</span><span><b>{flagged.length}</b> تصمیم نیازمند مرور</span><span><b>{reviewed.size}</b> مورد مرورشده با دلیل و پیشنهاد اصلاح</span></div>
 <p className="p3-muted">مرورِ یک خطا، اثبات اصلاح آن در عمل نیست؛ در ادامه مسیر فرصت استفاده از بازخورد را داری. این کارنامه ارزیابی انتخاب‌های داخل بازی است، نه نمره سلامت مراجع یا مجوز درمان مستقل.</p>
 <h2>چه چیزی را تمرین کردی؟</h2><div className="p3-grid">{domains.map(d=>{const group=rows.filter(r=>d.kinds.includes(r.turn.kind)),positive=group.find(r=>r.answer.preferred),needs=group.find(r=>!r.answer.preferred);return <article key={d.title}><h3>{d.title}</h3><p>{d.meaning}</p><b>{group.filter(r=>r.answer.preferred).length} انتخاب متناسب از {group.length} موقعیت</b>{positive&&<details><summary>یک نمونه از عملکردت</summary><p>{positive.e.client} · جلسه {positive.e.session}: {positive.answer.text}</p><p>{positive.answer.reason}</p></details>}{needs&&<details><summary>نکته‌ای برای تقویت</summary><p>{needs.e.client} · جلسه {needs.e.session}: {needs.answer.text}</p><p>{needs.answer.reason}</p></details>}</article>;})}</div>
 <h2>هر پرونده به کجا رسید؟</h2><div className="p3-grid">{Object.keys(cases).map(id=>{const attempts=save.attempts.filter(a=>a.encounter.startsWith(id)),a=attempts.at(-1)!;const plan=a.answers.filter(x=>x.plan).at(-1);return <article key={id}><h3>{cases[id].name}</h3><small>{attempts.length} جلسه ثبت‌شده این ماه · آخرین تماس: جلسه {encounters.find(e=>e.key===a.encounter)?.session}</small><p><b>آخرین توافق واقعی:</b> {plan?.response??'هنوز برنامه مشترک روشنی ثبت نشده است.'}</p><p>{agreed(a.answers)?'پذیرفتن برنامه ثبت شده؛ نتیجه اجرای آن هنوز معلوم نیست.':'پیش از نسبت‌دادن تکلیف، مانع و توافق باید دوباره بررسی شوند.'}</p><details><summary>یادداشت و راه ادامه</summary><p><b>نیاز باقی در پرونده:</b> {p3LatestNote(save,a).remaining}</p><p><b>یادداشت تو پس از سوپرویژن:</b> {lastReview?.caseNotes[id]}</p><p><b>مسیر پیش‌بینی‌شده:</b> {cases[id].next}</p></details></article>;})}</div>
 <details className="p3-evidence"><summary>رشد شخصی من در چهار مرور</summary>{save.reviews.map(r=><article key={r.week}><h3>{r.week===4?'جمع‌بندی ماه':`هفته ${r.week}`}</h3><p>{r.therapistNote}</p></article>)}</details>
 <article className="p3-next-chapter"><small>ماه چهارم · پشت هر بازگشت، داستانی هست</small><h2>یک مراجع برمی‌گردد؛ اعتماد چگونه حفظ می‌شود؟</h2><p>پرونده‌های فعال ادامه دارند. بازگشت مهین و درخواست اطلاعات از طرف همسرش، تو را مقابل یک انتخاب درباره محرمانگی قرار می‌دهد. در کنار درمان، اولین قدم‌های معرفی مسئولانه کارت را هم تمرین می‌کنی.</p><p>یادداشت‌ها و تصمیم‌ها برای ادامه محفوظ‌اند. فصل چهارم هنوز در این نمونه قابل‌بازی نیست.</p></article>
 <button onClick={()=>update(s=>({...s,activeView:'profile'}))}>مرور دستاورد و به‌روزرسانی رزومه</button></section>;
}
