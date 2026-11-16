import {useEffect,useRef,useState} from 'react';
import {p4Cases} from './phaseFourContent';
import type {P4CaseId,P4Review,P4Save,P4Update} from './phaseFourTypes';
import {p4ActualAttempts,p4AllDecisionEvidence,p4CaseSupervisionHistory,p4CompleteReview,p4DraftReviewNote,p4EncounterOf,p4LatestNote,p4NewReview,p4ReviewAttempts,p4ReviewDays,p4ReviewEvidence,p4ReviewPages,p4ReviewQuestions,p4StableOrder,p4SupervisionMissing,p4SupervisionPlans} from './phaseFourSupervision';
import './phaseFourSupervision.css';

const fa=(n:number)=>n.toLocaleString('fa-IR');
const absent='این بخش در سابقه ذخیره‌شده ثبت نشده است.';

export function P4Supervision({week,save,update,close}:{week:number;save:P4Save;update:P4Update;close:()=>void}){
 const safeWeek=Math.max(1,Math.min(8,week)),completed=save.reviews.find(r=>r.week===safeWeek&&r.completedAt);
 const review=completed??save.reviewDrafts[safeWeek]??p4NewReview(safeWeek);
 const [page,setPage]=useState(review.page??0),[draftNotice,setDraftNotice]=useState('');
 const scroll=useRef<HTMLDivElement>(null);
 useEffect(()=>{setPage((save.reviews.find(r=>r.week===safeWeek)??save.reviewDrafts[safeWeek])?.page??0);},[safeWeek]);
 useEffect(()=>{scroll.current?.scrollTo(0,0);setDraftNotice('');},[page]);
 const patch=(change:Partial<P4Review>)=>{if(!completed)update(s=>({...s,reviewDrafts:{...s.reviewDrafts,[safeWeek]:{...(s.reviewDrafts[safeWeek]??p4NewReview(safeWeek)),...change}}}));};
 const pages=p4ReviewPages(save,safeWeek),currentIndex=Math.min(page,pages.length-1),current=pages[currentIndex];
 const go=(n:number)=>{const bounded=Math.max(0,Math.min(pages.length-1,n));setPage(bounded);patch({page:bounded});};
 const plan=p4SupervisionPlans[safeWeek-1],weak=p4ReviewEvidence(save,safeWeek),questions=p4ReviewQuestions(save,safeWeek),attempts=p4ReviewAttempts(save,safeWeek);
 const missing=completed?[]:p4SupervisionMissing(save,review);
 const allRows=p4AllDecisionEvidence(save,plan.day),unknown=allRows.filter(r=>!r.answer.quality||!r.answer.cue||!r.answer.reason);
 const row=current.kind==='decision'?weak.find(r=>r.id===current.id):undefined;
 const question=current.kind==='question'?questions.find(q=>q.id===current.id):undefined;
 const selected=question?.choices.find(c=>c.id===review.answers[question.id]);
 const caseId=current.kind==='case'?current.id as P4CaseId:undefined;
 const latest=caseId?p4ActualAttempts(save,plan.day).filter(a=>p4EncounterOf(a)!.caseId===caseId).at(-1):undefined;
 const note=latest?p4LatestNote(save,latest):undefined;
 const prior=caseId?p4CaseSupervisionHistory(save,caseId).filter(n=>n.chapter<4||(n.week??0)<safeWeek):[];
 const strength=caseId?allRows.filter(r=>r.caseId===caseId&&r.answer.quality==='appropriate').at(-1):undefined;
 const previousRead=new Set(save.reviews.filter(r=>r.week<safeWeek&&r.completedAt).flatMap(r=>r.reviewedIds));
 const professionalPost=save.posts.filter(p=>p.day<=plan.day&&p.text.trim()).at(-1);
 const opening=safeWeek===3&&!professionalPost?'امروز نتیجه تمرین‌ها را مرور می‌کنیم و برای معرفی روشن و مسئولانه کار خودت آماده می‌شویم.':safeWeek===5&&!save.privacy?.started?'امروز تفاوت نیازهای پرونده‌ها و مرزهای حرفه‌ای کارمان را بررسی می‌کنیم.':plan.opening;
 const dayLabel=`روز ${fa(plan.day)} · ساعت ۱۶:۳۰`;
 const privacyPending=(save.privacy?.disclosed||save.privacy?.implicitDisclosure)&&!save.privacy.responseHandled;
 const finish=()=>{if(!missing.length){update(s=>p4CompleteReview(s,review));close();}};
 return <main className="p4-supervision" dir="rtl" style={{backgroundImage:`url(./visuals/interview-dr-shabani-player-${save.source.gender}-v1.png)`}}>
  <section className="p4-supervision-panel" aria-label={`سوپرویژن هفته ${fa(safeWeek)}`}>
   <header><div><small>دکتر محسن شعبانی · {dayLabel}</small><h1>{safeWeek===8?'جمع‌بندی دو ماه':safeWeek===4?'مرور ماه چهارم':`سوپرویژن هفته ${fa(safeWeek)}`}</h1></div><button onClick={close}>ذخیره و بازگشت</button></header>
   <div className="p4-supervision-progress"><span>بخش {fa(currentIndex+1)} از {fa(pages.length)}</span><progress value={currentIndex+1} max={pages.length} aria-label="بخش‌های سوپرویژن"/></div>
   <div className="p4-supervision-scroll" ref={scroll}>
    {current.kind==='intro'&&<>
     <small>مرور پرونده‌های واقعی این دوره</small><h2>{save.source.name}، از مسیر هر مراجع شروع کنیم</h2>
     <p>{attempts.length?opening.replace('{نام}',save.source.name):'این بار جلسه تازه‌ای نداریم که از آن نتیجه بگیریم. برنامه نوبت‌های پیش رو و نکته‌ای را که از مرور قبلی نگه داشته‌ای بررسی کنیم.'}</p>
     <div className="p4-review-callout">{weak.length?<p>{fa(weak.length)} انتخاب ثبت‌شده نیاز به مرور دارد. حرف مراجع، پاسخ تو، واکنش او و دلیل بازخورد را یکی‌یکی می‌بینیم؛ هیچ موردی از این فهرست کنار گذاشته نمی‌شود.</p>:unknown.length?<p>برای داوری بعضی انتخاب‌ها سابقه کافی نداریم؛ از بخشی که ثبت شده شروع می‌کنیم.</p>:attempts.length?<p>در تصمیم‌های ثبت‌شده این هفته خطایی که نیاز به اصلاح داشته باشد پیدا نکردیم. از یک تصمیم خوبت بگو: چه حرفی از مراجع باعث شد این راه را انتخاب کنی و چه چیزی هنوز روشن نیست؟</p>:<p>از برنامه و یادداشت‌های موجود استفاده می‌کنیم؛ تصمیم یا نتیجه تازه‌ای به پرونده‌ها اضافه نمی‌شود.</p>}</div>
     <p>{fa(attempts.length)} دیدار تازه برای این مرور ثبت شده است. یادداشت‌های قدیمی در هر پرونده در دسترس‌اند.</p>
     <ol><li>مرور انتخاب‌هایی که نیاز به دقت بیشتری دارند.</li><li>گفت‌وگو درباره مسیر درمان و قدم بعد.</li><li>ثبت نکته هر پرونده و برنامه رشد خودت.</li></ol>
     {completed&&<p role="status">این سوپرویژن قبلاً ثبت شده است؛ می‌توانی تمام بخش‌ها و نوشته‌هایت را مرور کنی.</p>}
    </>}
    {row&&<>
     <small>{row.privacy?'رخداد پذیرش؛ جلسه درمانی محسوب نمی‌شود':`جلسه ${fa(row.sessionNumber??0)} · روز ${fa(row.day)}`}</small><h2>{row.client}؛ یک تصمیم برای بازنگری</h2>
     <dl className="p4-frozen-evidence"><dt>حرف یا سؤال همان لحظه</dt><dd>{row.answer.cue||absent}</dd><dt>انتخاب تو</dt><dd>{row.answer.therapistText||absent}</dd><dt>پاسخی که شنیدی</dt><dd>{row.answer.patientText||absent}</dd></dl>
     <div className="p4-supervisor-feedback"><h3>بازخورد دکتر شعبانی</h3><p>{row.answer.reason||'برای این انتخاب دلیل کافی در ذخیره نداریم؛ نمی‌توانیم بازخورد تازه‌ای را به اجرای قبلی نسبت بدهیم.'}</p></div>
     <h3>راه مناسب‌تر در همان موقعیت</h3><p>{row.answer.alternative||'پاسخ جایگزین در این سابقه ثبت نشده؛ این مورد برای بازبینی محتوا باز می‌ماند.'}</p>
     {row.privacy&&privacyPending&&<p className="p4-review-attention">رسیدگی به افشای اطلاعات هنوز کامل ثبت نشده است. این مرور جای اقدام فوری مرکز را نمی‌گیرد؛ آن کار را در بخش پیام‌های مرکز دنبال کن.</p>}
     <label className="p4-check"><input type="checkbox" disabled={!!completed} checked={review.reviewedIds.includes(row.id)} onChange={e=>patch({reviewedIds:e.target.checked?[...new Set([...review.reviewedIds,row.id])]:review.reviewedIds.filter(id=>id!==row.id)})}/>این انتخاب، دلیل اشکال و پاسخ مناسب‌تر را مرور کردم.</label>
     <p className="p4-review-muted">خواندن بازخورد انتخاب گذشته را تغییر نمی‌دهد. در بخش پرونده، می‌نویسی در فرصت بعد چه چیزی را حفظ یا تغییر می‌دهی.</p>
     {previousRead.has(row.id)&&<small>این مورد پیش‌تر هم مرور شده؛ متن انتخاب گذشته محفوظ است.</small>}
    </>}
    {question&&<>
     <small>{question.title}</small><h2>{question.question}</h2><p>برداشت خودت را انتخاب کن؛ بعد دلیل پاسخ را با دکتر شعبانی مرور می‌کنیم.</p>
     {question.title.startsWith('معرفی حرفه‌ای')&&professionalPost&&<article className="p4-review-callout"><b>{professionalPost.publishedAt?'متنی که در فضای بازی منتشر کردی':'پیش‌نویس خودت برای مرور'}</b><p>{professionalPost.text}</p></article>}
     <div className="p4-review-options">{p4StableOrder(question.choices,`${save.runId}:${question.id}`).map(c=><button key={c.id} className={selected?.id===c.id?'selected':''} disabled={!!selected||!!completed} aria-pressed={selected?.id===c.id} onClick={()=>patch({answers:{...review.answers,[question.id]:c.id}})}>{c.text}</button>)}</div>
     {selected&&<div className="p4-supervisor-feedback" role="status"><h3>دکتر شعبانی</h3><p>{selected.feedback}</p><p className="p4-review-muted">برداشتت ثبت شد؛ لازم نیست پاسخ اول را پاک کنی. نکته‌ای را که می‌خواهی به کار ببری در یادداشت پرونده بنویس.</p></div>}
     {question.caseIds.map(id=>{const a=p4ActualAttempts(save,plan.day).filter(x=>p4EncounterOf(x)!.caseId===id).at(-1);return a?<details key={id}><summary>یادداشت آخرین دیدار {p4Cases[id].name}</summary><p>{p4LatestNote(save,a).report||'گزارشی نوشته نشده است.'}</p><p><b>موضوع باز:</b> {p4LatestNote(save,a).remaining||'در یادداشت مشخص نشده است.'}</p></details>:null;})}
    </>}
    {caseId&&<>
     <small>یادداشت مربوط به همین پرونده</small><h2>{p4Cases[caseId].name}؛ از اینجا ادامه می‌دهیم</h2>
     {latest&&<><p><b>آخرین ملاقات:</b> جلسه {fa(latest.sessionNumber)} · روز {fa(p4EncounterOf(latest)!.day)}</p><p><b>تمرکز آن دیدار:</b> {p4EncounterOf(latest)!.focus}</p><details><summary>یادداشت بالینی ثبت‌شده خودت</summary><p><b>گزارش:</b> {note?.report||'ثبت نشده'}</p><p><b>برداشت:</b> {note?.understanding||'ثبت نشده'}</p><p><b>موضوع باقی:</b> {note?.remaining||'ثبت نشده'}</p><p><b>برنامه:</b> {note?.nextPlan||'ثبت نشده'}</p></details></>}
     {!latest&&<p>ملاقات درمانی تازه‌ای با این فرد در این دوره ثبت نشده است. یادداشت این بخش فقط به رخداد یا مرور موجود مربوط می‌شود.</p>}
     {prior.length>0&&<details><summary>نکته‌های سوپرویژن و رشد از قبل</summary>{prior.map(n=><article className="p4-history-note" key={n.id}><strong>{n.label} · فصل {fa(n.chapter)}</strong><p>{n.text}</p></article>)}</details>}
     {strength&&<details><summary>یک انتخاب متناسب ثبت‌شده</summary><p><b>مراجع:</b> {strength.answer.cue||absent}</p><p><b>تو:</b> {strength.answer.therapistText}</p><p><b>پاسخ:</b> {strength.answer.patientText}</p><p>{strength.answer.reason}</p></details>}
     {weak.filter(r=>r.caseId===caseId).length>0&&<p>{fa(weak.filter(r=>r.caseId===caseId).length)} تصمیم این پرونده در همین مرور بررسی شد. بنویس بازخورد آن‌ها چه اثری بر برنامه تو دارد.</p>}
     <label>یادداشت من از راهنمایی دکتر شعبانی برای {p4Cases[caseId].name}<textarea aria-label={`یادداشت سوپرویژن ${caseId}`} disabled={!!completed} value={review.caseNotes[caseId]??''} onChange={e=>patch({caseNotes:{...review.caseNotes,[caseId]:e.target.value}})} placeholder="از کدام حرف مراجع چه فهمیدم؟ چه نکته‌ای از راهنمایی دکتر شعبانی برای این پرونده مهم بود؟"/></label>
     {!completed&&<button className="p4-secondary" onClick={()=>{const text=p4DraftReviewNote(save,review,caseId);patch({caseNotes:{...review.caseNotes,[caseId]:review.caseNotes[caseId]?.trim()?`${review.caseNotes[caseId]}\n\n${text}`:text}});setDraftNotice('پیش‌نویس به نوشته‌ات اضافه شد؛ آن را با برداشت خودت مرور و ویرایش کن.');}}>افزودن پیش‌نویس از همین مرور</button>}
     {draftNotice&&<p role="status">{draftNotice}</p>}
     <label>در دیدار بعد چه چیزی را حفظ یا تغییر می‌دهم؟<textarea aria-label={`برنامه پس از سوپرویژن ${caseId}`} disabled={!!completed} value={review.casePlans[caseId]??''} onChange={e=>patch({casePlans:{...review.casePlans,[caseId]:e.target.value}})} placeholder="یک قدم مشخص بنویس؛ اگر پایان یا انتقال مطرح است، نیاز و اقدام باقی را روشن کن."/></label>
     <p className="p4-review-muted">پس از ثبت سوپرویژن، این دو نوشته در پرونده {p4Cases[caseId].name} می‌مانند. یادداشت درمان قبلی بازنویسی نمی‌شود.</p>
    </>}
    {current.kind==='reflection'&&<>
     <small>برنامه رشد خودت</small><h2>{safeWeek===8?'چه چیزی از این دو ماه با خودت می‌بری؟':'تا مرور بعد چه چیزی را تمرین می‌کنی؟'}</h2><p>{plan.closing}</p>
     <label>یادداشت رشد من<textarea aria-label="یادداشت رشد خودم" disabled={!!completed} value={review.therapistNote} onChange={e=>patch({therapistNote:e.target.value})} placeholder="یک تصمیم واقعی، دلیل حفظ یا تغییر آن، و یک هدف مشخص برای فرصت بعد را بنویس. اگر خطایی نداشتی، از یک تصمیم خوب و چیزی که هنوز باید بررسی شود بگو."/></label>
     {safeWeek===8&&<p>پرونده‌ها با آخرین ملاقات واقعی، یادداشت‌ها، وضعیت ادامه و توافق خود مراجع حفظ می‌شوند. پایان این دوره، پایان خودکار درمان نیست.</p>}
     {privacyPending&&<div className="p4-review-attention">اقدام مربوط به افشای اطلاعات در پذیرش هنوز باز است. مرور حاضر می‌تواند ثبت شود؛ ادامه مسئولیت آن پرونده به رسیدگی لازم وابسته می‌ماند.</div>}
     {!completed&&missing.length>0&&<aside className="p4-review-missing" aria-label="بخش‌های باقی‌مانده"><h3>برای ثبت نهایی، این بخش‌ها مانده است</h3>{missing.map((m,i)=><button key={`${m.page}:${i}`} onClick={()=>go(m.page)}>{m.message}<span>رفتن به بخش {fa(m.page+1)}</span></button>)}</aside>}
     {completed&&<div className="p4-supervisor-feedback"><h3>سوپرویژن ثبت شد</h3><p>یادداشت‌های هر مراجع در پرونده خودش و یادداشت رشد در پنل تو محفوظ‌اند.</p></div>}
    </>}
   </div>
   <footer><button disabled={currentIndex===0} onClick={()=>go(currentIndex-1)}>بخش قبل</button><button className="p4-review-jump" onClick={()=>go(pages.length-1)}>جمع‌بندی</button>{currentIndex<pages.length-1?<button className="p4-primary" onClick={()=>go(currentIndex+1)}>بخش بعد</button>:completed?<button className="p4-primary" onClick={close}>بازگشت به پنل</button>:<button className="p4-primary" disabled={missing.length>0} onClick={finish}>ثبت سوپرویژن و ادامه</button>}</footer>
  </section>
 </main>;
}
