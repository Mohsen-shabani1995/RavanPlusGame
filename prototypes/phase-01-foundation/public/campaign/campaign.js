import {PREFIX,fa,emptyFile,currentVisit,calendar,weekNow,available,ordered,makeVisit,playableTurn,selections,outcome,followups,matchesNiloufarPractice} from "./model.mjs";
import {trackLengths,clinicalChapter,workDays,appointmentTimes,booking,timeAvailable,supervisionReady,sessionForVisit,clinicalEntries,currentReviewVersion,needsReview,noteDraft} from "./model.mjs";

import {prepareCampaignCase} from "./case-loader.mjs";
import {supervisionGoals264,recordedFocus264,agreementCaption,chartAnchor264,speechLines264} from "./learning-focus-264.mjs";
import {farhadOpeningContext264} from "./review-content-264.mjs";
import {rayanDisposition264} from "./chart-paths-264.mjs";
import {childSafetyPending,pendingMessage,resumeSafety261,scheduledAfterSafety} from "./cp25-safety-261.mjs";
import {credits, sessionReceipt, suggestedSessionCost, monthFinance259} from "./finance-259.mjs";
import {authoredPlans,preparationGoals259,refreshDraftGoals,excerptGoal} from "./preparation-259.mjs";
import {prospectivePlans265} from "./preparation-265.mjs";
import {choicePreview268} from "./choice-preview-268.mjs";
import {importTabReview} from "./reviewer-storage.mjs";
import {exportReviewerBackup,importReviewerBackup} from "./reviewer-backup.mjs";
import {niloufarOpeningContext265} from "./niloufar-265.mjs";
import {roomLines265} from "./dialogue-alignment-265.mjs";
import {adultPilotContext,adultPilotHold,adultAdministrativeVisit} from "./pilot-adult-267.mjs";
import {adultClinicalContext268,adultClinicalAgreement268} from "./adult-clinical-268.mjs";
import {kamranAgreement,kamranRecord,kamranStep,kamranFeedback,transferSummary,requestTurn,
  recordKamranRequest,advanceKamranRequest,supervisorReply,tellKamran} from "./kamran-continuity.mjs";
import {childPilotHold,childPilotRecord,childPilotAgreement} from "./pilot-child-267.mjs";
import {couplesPilotAgreement,couplesPilotRecord,couplesPilotSafetyGuidance,couplesPilotHold} from "./couples-pilot.mjs";
import {coursePilotHold,coursePilotRecord,coursePilotAgreement} from "./pilot-course-267.mjs";
import {adultAgreement259,adultOpeningContext259} from "./adult-dialogue-259.mjs";
import {sepehrVisitContext} from "./sepehr.mjs";
import {reviewedInterval} from "./review-dialogue.mjs";
import {coupleHomework} from "./cp17-ending.mjs";
import {chartAgreement027,openingContext027} from "./choices-027.mjs";
import {adultFinalAgreement,adultFinalOpeningContext} from "./adult-final-review.mjs";
import {continuingAtChapterEnd} from "./model.mjs";
import {arash258Agreement,arash258Ending} from "./arash-258.mjs";
import {niloufarAgreement258,niloufarInterval258,niloufarOpeningContext258} from "./niloufar-258.mjs";
import {immediateSupervision,waitingForSupervisor,sessionPriorities,supervisionChoices} from "./ui-258.mjs";
import {canBackfillMonthly,dueMonthlyReview,firstMonthlyReview,monthOfWeek,monthsIn,monthlyEvidence,outcomes,trainingScene} from "./monthly-259.mjs";
const app=document.querySelector("#app");
const params=new URL(location.href).searchParams;
const requested=params.get("track");
const track=["adult","couples","child"].includes(requested)?requested:"adult";
const reviewCase=params.get("preview")==="1" && params.get("case");
const reviewNumber=Number(params.get("session") || 1);
const casePreview=reviewCase && /^[A-Z]{2}-\d{2}$/.test(reviewCase) && Number.isSafeInteger(reviewNumber) && reviewNumber>0;
const previewEdition=params.get("preview")==="1" && ["255","258","259","261","264","265","267","268"].includes(params.get("edition")) ? Number(params.get("edition")) : null;
const editionPreview=Boolean(previewEdition);
const newVisitEdition=previewEdition || currentReviewVersion;
const previewStorage=!!casePreview || editionPreview;
const reviewer=previewEdition===268 && params.get("resume")!=="0";
const base=new URL("../campaign-data/",location.href);
const labels={adult:"فردی بزرگسال",couples:"زوج‌درمانی",child:"کودک و نوجوان"};
const mainChapters=trackLengths[track];
function periodLabel(period,withCount=false){
  return "فصل "+fa(clinicalChapter(track,period))+(withCount?" از "+fa(mainChapters):"");
}
let profile;
try{profile=JSON.parse(localStorage.getItem("ravanplus-phase-01-prototype"))?.state;}catch{}
const scope=casePreview?"case-preview:"+reviewCase+":"+reviewNumber+(editionPreview?":"+previewEdition:""):editionPreview?"review-desk:"+previewEdition:
  profile?.readinessCompleted && profile.campaignProfileId ? profile.campaignProfileId:"standalone-preview";
const key=PREFIX+":"+scope+":"+track+":";
const bookmarkKey=PREFIX+":review-location:"+previewEdition+":"+track;
const first=profile?.readinessCompleted ? profile.resumeDraft?.fullName?.trim().split(/\s+/)[0]:"";
const files={}, memory=new Map(), cache=new Map();
let index,cases,slots,scheduledSlots,art={},curriculum,admissions,page,active,revision=0;
function warn(){const alert=document.querySelector("#save-alert");alert.hidden=false;alert.textContent="ذخیره در مرورگر ممکن نشد. این تغییرها فقط تا وقتی این صفحه باز است نگه داشته می‌شوند.";}
let storage;
try {
  storage=previewStorage && !reviewer?sessionStorage:localStorage;
  if(reviewer){
    try{importTabReview(sessionStorage,storage,key);}
    catch{storage=sessionStorage;warn();}
  }
} catch{warn();}
// A direct case has its own synthetic history. Remember only its location
// here so its notes and decisions never enter the calendar's real playthrough.
function rememberReviewLocation(){
  if(!reviewer || !page)return;
  try{
    if(storage!==localStorage)return;
    if(casePreview)storage.setItem(bookmarkKey,JSON.stringify({id:reviewCase,session:reviewNumber}));
    else storage.removeItem(bookmarkKey);
  }catch{warn();}
}
function read(id,fallback){
  if(memory.has(id)) return memory.get(id);
  try{return JSON.parse(storage.getItem(key+id)) ?? fallback;}catch{warn();return fallback;}
}
function write(id,value){
  try{storage.setItem(key+id,JSON.stringify(value));memory.delete(id);rememberReviewLocation();}
  catch{memory.set(id,value);warn();}
}
function reviewBackupPanel(){
  const panel=document.querySelector("#review-backup");
  if(!panel)return;
  const upload=panel.querySelector("input"),
    download=panel.querySelector("[data-download]"),restore=panel.querySelector("[data-restore]"),status=panel.querySelector("[role=status]");
  panel.hidden=false;
  download.onclick=()=>{
    try{
      const overrides=new Map([...memory].map(([id,value])=>[key+id,JSON.stringify(value)]));
      overrides.set(bookmarkKey,casePreview?JSON.stringify({id:reviewCase,session:reviewNumber}):null);
      const data=exportReviewerBackup(storage,track,overrides);
      const link=el("a"),objectURL=URL.createObjectURL(new Blob([data],{type:"application/json"}));
      link.download="ravanplus-268-"+track+"-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";
      link.href=objectURL;panel.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(objectURL),30000);
      status.textContent="فایل پشتیبان را در دانلودهای مرورگر پیدا می‌کنی.";
    }catch{status.textContent="پشتیبان ساخته نشد. همین صفحه را باز نگه دار و دوباره تلاش کن.";}
  };
  upload.onchange=()=>{
    restore.hidden=!upload.files.length;
    status.textContent=upload.files.length?"با بازیابی، پیشرفت این مسیر با ذخیرهٔ فایل جایگزین می‌شود.":"";
  };
  restore.onclick=async()=>{
    const file=upload.files[0];
    if(!file)return;
    restore.disabled=true;upload.disabled=true;
    try{
      if(!storage || storage!==localStorage){status.textContent="برای بازیابی، ذخیره‌سازی سایت را در مرورگر فعال کن.";return;}
      if(file.size>32*1024*1024){status.textContent="حجم این فایل برای پشتیبان بازی بیش از حد مجاز است.";return;}
      const data=await file.text();
      importReviewerBackup(storage,track,data);
      const url=new URL(location.href);
      url.search=new URLSearchParams({track,preview:"1",edition:String(previewEdition)});
      location.replace(url.href);
    }catch{
      status.textContent="بازیابی انجام نشد. یک فایل پشتیبانِ نسخهٔ ۲۶۸ از همین مسیر انتخاب کن و فضای ذخیرهٔ مرورگر را بررسی کن.";
    }finally{restore.disabled=false;upload.disabled=false;}
  };
}
function change(id,fn){
  const saved=read(id,emptyFile());
  fn(saved);files[id]=saved;write(id,saved);
}
function editVisit(fn){change(page.id,f=>fn(f.visits[page.v]));}
function go(screen,fields={}){page={screen,...fields};write("view",page);render(true);}
function el(tag,value="",cls=""){
  const node=document.createElement(tag);
  if(value!=null && value!=="")node.textContent=value;
  if(cls)node.className=cls;return node;
}
function box(cls,...children){
  const node=el("div","",cls);node.append(...children.filter(Boolean));return node;
}
function p(value,cls){return el("p",value,cls);}
function heading(value,rank=2){return el("h"+rank,value);}
function button(label,fn,cls="",disabled=false){
  const b=el("button",label,cls);b.type="button";b.disabled=disabled;b.addEventListener("click",fn);return b;
}
function photo(src,description){
  const i=el("img");i.src=src;i.alt=description;i.decoding="async";return i;
}
function picture(path,fallback,description){
  const i=photo(path || fallback,description);
  if(path)i.addEventListener("error",()=>{i.src=fallback;},{once:true});
  return i;
}
function meta(...items){return box("meta",...items.filter(Boolean).map(x=>el("span",x)));}
function details(label,...items){const d=el("details");d.append(el("summary",label),...items);return d;}
function editor(label,value,save,placeholder=""){
  const wrap=el("label","","block");const t=el("textarea");t.value=value || "";t.placeholder=placeholder;
  if(save)t.addEventListener("input",()=>save(t.value));wrap.append(el("strong",label),t);return wrap;
}
function badge(s){return el("small",s,"kicker");}
function countVisits(){return cases.reduce((n,c)=>n+currentVisit(files[c.id]),0);}
function summaryHead(title,sub,...actions){return box("page-head",box("block",badge(sub),heading(title,1)),box("actions",...actions));}
const desk=()=>go("desk");
function shortSession(s){return "جلسه "+fa(s.number);}
function weekLabel(n){return "هفته "+fa(n);}
function slotFor(id,v){return slots.find(x=>x.caseId===id && x.v===v);}
function caseSummary(id){return cases.find(c=>c.id===id);}
function introduced(c,week){return slotFor(c.id,0).week<=week || !!files[c.id]?.letterRead || Object.keys(files[c.id]?.visits || {}).length>0;}
const monthlyEnabled=()=>!casePreview && newVisitEdition>=259;
const officeState=()=>read("office",{expenses:[]});
// A payment and closing its month share one ledger, including across tabs.
function withLedger(fn){
  return navigator.locks && (!previewStorage || reviewer) ? navigator.locks.request(key+"ledger",fn) : fn();
}
function ledgerFiles(){
  return Object.fromEntries(cases.map(c=>[c.id,read(c.id,emptyFile())]));
}
function pendingMonth(){return monthlyEnabled()?dueMonthlyReview(slots,files,officeState()):null;}
function byWeek(){return pendingMonth()?.lastWeek ?? weekNow(slots,files);}
function canOpen(id,v){
  if(visitHold(id,v,files[id]))return false;
  const week=byWeek();
  return available(slotFor(id,v),week,files) && !pendingMonth() && !waitingForSupervisor(slots,files,week);
}
function visitHold(id,v,file){
  if(newVisitEdition<267)return "";
  if(id==="CP-25" && v>0)return "بررسی ایمنی کودکان در دست پیگیری است. چهار نوبت زوجی بعدی قفل هستند.";
  return childPilotHold(id,v,file) || adultPilotHold(id,v,file) || couplesPilotHold(id,v,file) || coursePilotHold(id,v,file);
}
function pilotSchedule(){
  return scheduledAfterSafety(scheduledSlots,files["CP-25"]).filter(slot=>
    !visitHold(slot.caseId,slot.v,files[slot.caseId]) || files[slot.caseId]?.visits?.[slot.v]?.complete);
}
function supervisionOpen(slot){
  const visit=slot && files[slot.caseId]?.visits[slot.v];
  if(immediateSupervision(slot,visit))return visit.complete && slot.week<=(byWeek() ?? Infinity);
  return !!slot && slot.week<=(byWeek() ?? Infinity) && supervisionReady(slots.filter(s=>s.week===slot.week),files);
}
async function fetchJson(url){const resp=await fetch(url);if(!resp.ok)throw new Error("load "+resp.status);return resp.json();}
async function load(c){
  if(!cache.has(c.id)){
    const promise=fetchJson(new URL(c.path,base)).then(async data=>{
      if(data.id!==c.id || data.trackId!==track || !Array.isArray(data.sessions))throw new Error("case");
      return prepareCampaignCase(data,name=>fetchJson(new URL(name,import.meta.url)));
    }).catch(err=>{cache.delete(c.id);throw err;});
    cache.set(c.id,promise);
  }
  return cache.get(c.id);
}
const deskTabs = [
  ["calendar","تقویم هفتگی"], ["tasks","کارهای من"], ["messages","پیام‌ها و نامه‌ها"],
  ["files","پرونده‌های مراجعان"], ["learn","سوپرویژن"], ["money","درآمد و هزینه"],
  ["chapters","مسیر یادگیری"]
];
const referralLabels = {self_referral:"مراجعه به درخواست خود فرد",family_encouraged:"مراجعه با پیشنهاد خانواده",
  medical_referral:"معرفی از سوی پزشک",internal_transfer:"انتقال از درمانگر پیشین",school_referral:"معرفی از مدرسه"};
const timeLabel = slot => {const time=booking(slot,files);return workDays[time.day]+" · ساعت "+appointmentTimes[time.time];};
function renderBooking(slot) {
  const select = el("select"), current=booking(slot,files);
  select.setAttribute("aria-label","زمان جدید نوبت "+caseSummary(slot.caseId).title);
  for(let day=0;day<workDays.length;day++) for(let time=0;time<appointmentTimes.length;time++){
    if(!timeAvailable(slot,{day,time},slots,files))continue;
    const option=el("option",workDays[day]+" · "+appointmentTimes[time]);
    option.value=day+"-"+time;option.selected=day===current.day && time===current.time;select.append(option);
  }
  const status=el("p","","hint");status.setAttribute("role","status");
  return details("تغییر زمان در همین هفته",select,button("ثبت زمان",()=>{
    const [day,time]=select.value.split("-").map(Number);
    if(!canOpen(slot.caseId,slot.v) || files[slot.caseId].visits[slot.v]?.started || !timeAvailable(slot,{day,time},slots,files)){
      status.textContent="این زمان دیگر آزاد نیست. تقویم را دوباره باز کنید.";return;
    }
    change(slot.caseId,f=>{(f.appointments??={})[slot.v]={day,time};});render();
  }),status);
}
function chartCard(c,v,ready){
  const visit=files[c.id].visits[v],slot=slotFor(c.id,v);
  const title=visit?.complete?"بازخوانی جلسه":visit?.started?"ادامه جلسه":"مرور پرونده";
  const info=box("block",badge(timeLabel(slot)),heading(c.title,3),
    el("small",(v===0?"دیدار اول":"پیگیری")+" · جلسه "+fa(v+1)+" · "+weekLabel(slot.week)+" · ۴۵ دقیقه"),
    visit?.complete?el("small","ثبت‌شده","visit-status"):null);
  const actions=box("actions",button(ready || visit?.complete?title:"جلسهٔ آینده",()=>go(visit?.complete?"file":"dossier",{id:c.id,v}),ready?"primary":"",!ready&&!visit?.complete));
  const row=box("case-row",info,actions);
  return ready && !visit?.started ? box("booking-row",row,renderBooking(slot)) : row;
}
function arrival(c){
  const a=admissions[c.id];
  const kind=referralLabels[a.via] || "پذیرش در مرکز";
  return {kind,brief:a.brief,profile:a.profile || [a.age?fa(a.age)+" ساله":"",a.occupation].filter(Boolean).join("، ")};
}
function letter(c){
  const a=arrival(c),s=slotFor(c.id,0);
  return box("letter",badge("واحد پذیرش · "+weekLabel(s.week)),heading("معرفی "+c.title+" به درمانگر",3),
    p("موضوع مراجعه: "+a.brief),p(a.kind+" · نوبت اول "+timeLabel(s),"muted"));
}
function casePhoto(c,v){
  const path=visitArt(c.id,v);
  return caseImage(path,c.id,v,path===emptyRoom()?"اتاق درمان روان‌پلاس":"نمای دیدار "+c.title);
}
function supervisionCard(rows){
  const week=rows[0].week;
  const awaiting=waitingForSupervisor(rows,files,week);
  if(awaiting){
    const title=caseSummary(awaiting.caseId).title;
    return box("week-supervision",badge(awaiting.caseId==="CP-25"?"پیگیری ایمنی · پس از دیدار":"ماه اول · پس از دیدار"),heading("مرور جلسهٔ "+title+" با دکتر شعبانی",3),
      p("پیش از دیدار بعد، انتخاب‌ها و یادداشت این جلسه را با دکتر شعبانی مرور کن."),
      button("ورود به سوپرویژن "+title,()=>go("learn",{id:awaiting.caseId,v:awaiting.v}),"primary"));
  }
  const remaining=rows.filter(s=>!files[s.caseId].visits[s.v]?.complete).length;
  const pending=rows.filter(s=>!files[s.caseId].visits[s.v]?.supervisionReviewed);
  const start=pending[0] || rows[0];
  const archived=!pending.length;
  const early=week<=4 && newVisitEdition>=258 && rows.some(slot=>!files[slot.caseId].visits[slot.v] || immediateSupervision(slot,files[slot.caseId].visits[slot.v]));
  const message=remaining && early ? "در ماه آزمایشی پس از ثبت هر دیدار تازه، همان پرونده را با دکتر شعبانی مرور می‌کنی."
    : remaining ? "پس از ثبت "+fa(remaining)+" جلسهٔ باقی‌مانده، پرونده‌های این هفته را با دکتر شعبانی مرور می‌کنی."
    : archived ? "مرور این هفته ثبت شده است. می‌توانی یادداشت‌ها و تصمیم‌ها را دوباره ببینی."
    : "دیدارهای این هفته ثبت شده‌اند. برای ادامهٔ تقویم، "+fa(pending.length)+" پرونده را با دکتر شعبانی مرور کن.";
  return box("week-supervision",badge("پایان "+weekLabel(week)),heading("سوپرویژن با دکتر شعبانی",3),p(message),
    button(archived?"بازخوانی سوپرویژن":remaining?(early?"پس از ثبت دیدار":"پس از آخرین جلسهٔ هفته"):"مرور این هفته",
      ()=>go("learn",{id:start.caseId,v:start.v,weekReview:true}),remaining || archived?"":"primary",!!remaining));
}
function weeklySupervision(section,wk){
  section.append(heading("دیدارهای سوپرویژن"));
  if(monthlyEnabled()){
    const office=officeState();
    for(const [key,record] of Object.entries(office.monthlyReviews || {}).reverse()){
      if(record.completed)section.append(button("بازخوانی جلسهٔ پایان ماه "+fa(Number(key)),()=>openMonth(Number(key))));
    }
    const historical=monthsIn(slots).filter(month=>canBackfillMonthly(slots,files,office,month));
    if(historical.length)section.append(details("دیدارهای ماهانهٔ ثبت‌نشده در ذخیرهٔ قبلی",p("می‌توانی با همان تصمیم‌ها و یادداشت‌های قبلی برای اولین بار صورت‌جلسه ثبت کنی."),
      ...historical.map(month=>button("تکمیل مرور جاافتادهٔ ماه "+fa(month),()=>openMonth(month)))));
  }
  const weeks=[...new Set(slots.filter(s=>s.week<=wk).map(s=>s.week))].reverse();
  for(const week of weeks)section.append(supervisionCard(slots.filter(s=>s.week===week)));
}
function receiptEditor(slot,month,refresh){
  const cost=el("input"),label=el("label","هزینهٔ ملزومات این دیدار (اعتبار بازی) ");
  cost.value=String(slot.cost);cost.inputMode="numeric";label.append(cost);
  const form=el("form","","expense-form"),save=el("button","ثبت مبلغ این دیدار","primary"),message=el("span");
  save.type="submit";message.setAttribute("role","status");
  form.append(label,save,message);
  form.onsubmit=event=>{
    event.preventDefault();
    const amount=credits(cost.value);
    if(amount===null){message.textContent="مبلغ را به اعتبار صحیح بنویس. برای دیدار بدون هزینه، صفر وارد کن.";return;}
    if(save.disabled)return;save.disabled=true;
    void withLedger(()=>{
      const file=read(slot.caseId,emptyFile()),visit=file.visits[slot.v];
      if(officeState().monthlyReviews?.[month]?.completed || !visit?.complete || visit.simulated){render();return;}
      if((visit.finance?.cost ?? 0)!==slot.cost){
        files[slot.caseId]=file;refresh("مبلغ این دیدار تغییر کرده است. مبلغ تازه را مرور کن.");return;
      }
      visit.finance=sessionReceipt(amount);files[slot.caseId]=file;write(slot.caseId,file);
      refresh("مبلغ دیدار ثبت شد.");
    });
  };
  return details("ویرایش هزینهٔ این دیدار",form);
}
function finance(section,wk){
  const office=officeState();
  const totals=box("stack");
  function showTotals(){
    const balance=monthFinance259(slots,files,officeState());
    totals.replaceChildren(meta("کل سهم تو "+fa(balance.share),"کل هزینه‌ها "+fa(balance.expenses),"مانده از آغاز همکاری "+fa(balance.net)));
  }
  section.append(heading("دفتر مالی این مسیر"),p("مبلغ هر دیدار ۱۰۰ اعتبار بازی است. سهم تو و مرکز هر کدام ۵۰ اعتبار است. هزینهٔ جلسه و خرج‌های دیگر از سهم تو کم می‌شود."),totals);
  if(newVisitEdition>=265)section.append(p("هزینهٔ پیشنهادی ملزومات هر دیدار ۱۰ اعتبار است. تا پیش از ثبت صورت‌جلسهٔ ماه می‌توانی مبلغ هر دیدار را اینجا تغییر دهی. برای دیدار بدون هزینه، صفر بنویس."));
  const picker=el("select"),monthLabel=el("label","نمایش گردش مالی "),lines=box("stack");
  for(let m=Math.ceil(wk/4);m>=1;m--){const option=el("option","ماه "+fa(m));option.value=String(m);picker.append(option);}
  monthLabel.append(picker);section.append(monthLabel,lines);
  function showMonth(){
    showTotals();
    const month=Number(picker.value),latest=officeState();
    const book=monthFinance259(slots,files,latest,month);
    lines.replaceChildren(meta("دریافتی مرکز از مراجعان "+fa(book.gross),"سهم مرکز "+fa(book.center),"سهم تو "+fa(book.share)),
      meta("هزینهٔ جلسه‌ها "+fa(book.serviceCosts),"سایر هزینه‌ها "+fa(book.manualCosts),"خالص ماه "+fa(book.net)));
    for(const s of book.receipts.slice().reverse()){
      const row=box("event",p(caseSummary(s.caseId).title+" · جلسه "+fa(s.v+1)+" · "+weekLabel(s.week)+" · سهم تو "+fa(s.share)+"، هزینهٔ جلسه "+fa(s.cost)+"، خالص "+fa(s.share-s.cost)));
      if(newVisitEdition>=265 && !latest.monthlyReviews?.[month]?.completed)row.append(receiptEditor(s,month,status=>{
        showMonth();const notice=p(status);notice.setAttribute("role","status");lines.prepend(notice);
      }));
      lines.append(row);
    }
    for(const e of book.manual.slice().reverse())lines.append(p(e.label+" · "+weekLabel(e.week)+" · هزینه "+fa(e.amount)+" اعتبار","event"));
    if(!book.receipts.length && !book.manual.length)lines.append(p("هنوز برای این ماه دریافتی یا هزینه‌ای ثبت نشده است.","muted"));
  }
  picker.addEventListener("change",showMonth);showMonth();
  if(office.monthlyReviews?.[Math.ceil(wk/4)]?.completed){
    section.append(p("صورت‌حساب این ماه همراه با صورت‌جلسهٔ پایان ماه ثبت شده است."));return;
  }
  const form=el("form","","expense-form"), label=el("input"), amount=el("input"), msg=el("span");
  label.maxLength=100;label.required=true;amount.inputMode="numeric";amount.required=true;
  const purpose=el("label","شرح هزینهٔ دیگر در "+weekLabel(wk));purpose.append(label);const money=el("label","اعتبار مصرف‌شده");money.append(amount);
  const submit=el("button","ثبت هزینه","primary");submit.type="submit";msg.setAttribute("role","status");form.append(purpose,money,submit,msg);
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(submit.disabled)return;
    const n=credits(amount.value),name=label.value.trim();
    if(!name || n===null || n<1){msg.textContent="شرح هزینه و تعداد صحیح اعتبار را وارد کن.";return;}
    submit.disabled=true;
    void withLedger(()=>{
      const latest=officeState();
      if(latest.monthlyReviews?.[Math.ceil(wk/4)]?.completed){render();return;}
      if(n>monthFinance259(slots,ledgerFiles(),latest).net){
        msg.textContent="این هزینه از ماندهٔ اعتبار این مسیر بیشتر است.";submit.disabled=false;return;
      }
      (latest.expenses??=[]).push({label:name,amount:n,week:wk});write("office",latest);render();
    });
  });
  section.append(form);
}
function chapterFinished(chapter){
  const expected=slots.filter(s=>s.chapter===chapter);
  const office=monthlyEnabled()?officeState():null;
  const monthlyComplete=!office || monthsIn(expected).every(month=>(month<(office.monthlyStart || 1) && !(month===1 && office.monthlyStart===2)) || office.monthlyReviews?.[month]?.completed);
  return monthlyComplete && supervisionReady(expected,files) && expected.every(s=>files[s.caseId].visits[s.v].supervisionReviewed);
}
function reportButton(chapter){
  return button("باز کردن جمع‌بندی فصل "+fa(chapter),()=>go("desk",{tab:"chapters",report:chapter}),"primary");
}
async function chapterReport(chapter){
  const items=slots.filter(s=>s.chapter===chapter);
  const ids=[...new Set(items.map(s=>s.caseId))];
  const data=new Map(await Promise.all(ids.map(async id=>[id,await load(caseSummary(id))])));
  const records=items.map(slot=>{
    const visit=files[slot.caseId].visits[slot.v], session=sessionForVisit(data.get(slot.caseId).sessions[slot.v],visit);
    return {slot,visit,session,decisions:selections(session,visit)};
  });
  const examples=records.flatMap(record=>record.decisions.map(row=>({...row,slot:record.slot})));
  const review=examples.filter(needsReview);
  const strengths=examples.filter(row=>row.picked.quality==="optimal" && !row.picked.pendingClinicalReview && !needsReview(row) && row.picked.reply);
  const ungraded=examples.filter(row=>!row.picked.quality);
  const gaps=records.filter(r=>r.session.gaps?.length || !r.session.turns.length || r.session.turns.length!==r.decisions.length);
  const panel=box("chapter-review stack",badge(chapter===mainChapters?"پایان مسیر "+labels[track]:"مرور فصل "+fa(chapter)),heading(curriculum[track][chapter-1].title,1),
    meta(fa(records.length)+" نوبت مرورشده",fa(examples.length)+" انتخاب ثبت‌شده",fa(records.filter(r=>r.visit.supervisionReviewed).length)+" مرور سوپرویژن"));
  if(records.some(({visit})=>visit.reviewVersion>=264)){
    panel.append(p(curriculum[track][chapter-1].goal));
    const goalsByCase=new Map();
    for(const {slot,visit} of records){
      const focus=recordedFocus264(visit);
      if(focus)goalsByCase.set(slot.caseId,{slot,focus});
    }
    if(goalsByCase.size)panel.append(details("آخرین تمرین من برای هر پرونده",
      ...Array.from(goalsByCase.values(),({slot,focus})=>quote(caseSummary(slot.caseId).title+" · جلسهٔ "+fa(slot.v+1),focus.goal))));
  }
  const practised=records.flatMap(({slot,session,visit,decisions})=>
    (visit.priorityLinks || []).filter(link=>decisions.some(({turn})=>turn.id===link.turnId))
      .map(link=>caseSummary(slot.caseId).title+" · جلسهٔ "+fa(slot.v+1)+" · "+planLabel(session,visit,link.label)));
  if(practised.length)panel.append(details("کدام موضوع‌های برنامه‌ات در گفت‌وگو مطرح شدند؟",...practised.map(text=>p(text))));
  if(gaps.length)panel.append(p("در "+fa(gaps.length)+" نوبت، بخشی از متن یا تصمیم‌ها برای داوری در دست نیست.","hint"));
  function sample(label,rows){
    if(!rows.length)return;
    const selected=[],seen=new Set();
    for(const row of rows){if(seen.has(row.slot.caseId))continue;seen.add(row.slot.caseId);selected.push(row);if(selected.length===2)break;}
    panel.append(heading(label,3));
    for(const {slot,turn,picked} of selected){
      const c=caseSummary(slot.caseId), better=turn.options.find(o=>o.quality==="optimal" && !o.pendingClinicalReview && o.id!==picked.id);
      const item=box("event",badge(c.title+" · جلسه "+fa(slot.v+1)),
        p("انتخاب تو: "+picked.text),p(picked.reply?"پاسخ ثبت‌شده: "+picked.reply:"پاسخ مراجع برای این انتخاب در دست نیست."));
      if(picked.feedback)item.append(p(picked.feedback));
      if(better)item.append(p("برای مقایسه: "+better.text));
      item.append(button("بازخوانی در سوپرویژن",()=>go("learn",{id:c.id,v:slot.v})));panel.append(item);
    }
  }
  sample("تصمیم‌هایی که ارزش بازبینی دارند",review);
  sample("نمونه‌ای از انتخاب‌های مؤثر در گفت‌وگو",strengths);
  if(!review.length&&!strengths.length)sample("نمونهٔ انتخاب ثبت‌شده",examples);
  if(ungraded.length)panel.append(p("برای "+fa(ungraded.length)+" انتخاب، ارزیابی اختصاصی در متن ثبت نشده است.","muted"));
  const notes=records.filter(r=>r.visit.supervisionNote?.trim());
  if(notes.length)panel.append(details("یادداشت‌های سوپرویژن این فصل",...notes.map(({slot,visit})=>
    box("event",badge(caseSummary(slot.caseId).title+" · جلسه "+fa(slot.v+1)),p(visit.supervisionNote)))));
  const open=continuingAtChapterEnd(slots,chapter);
  panel.append(p(open.length?"در پایان این فصل، برای این پرونده‌ها نوبت دیگری در تقویم بود: "+open.map(id=>caseSummary(id).title).join("، "):"در پایان این فصل برای این پرونده‌ها نوبت دیگری در تقویم نبود. جمع‌بندی هر پرونده در همان پرونده قابل مرور است."));
  if(ids.includes("CP-25") && newVisitEdition>=261 && childSafetyPending(files["CP-25"]))panel.append(p(pendingMessage,"hint"));
  const office=read("office",{expenses:[]});
  panel.append(editor("یادداشت رشد من در این فصل",office.growth?.[chapter],value=>{
    const latest=read("office",{expenses:[]});(latest.growth??={})[chapter]=value;write("office",latest);
  },"در دیدار بعد، کدام بخش از کار خودت را می‌خواهی تغییر بدهی؟"));
  if(chapter<mainChapters){
    const next=curriculum[track][chapter];
    panel.append(box("arrival-notice",badge("فصل بعد"),heading(next.title,3),p(next.goal)));
  }else{
    const portfolio=curriculum[track].flatMap((item,i)=>office.growth?.[i+1]?[p("فصل "+fa(i+1)+" · "+office.growth[i+1],"event")]:[]);
    panel.append(heading("کارنامهٔ مسیر "+labels[track],3),p(fa(countVisits())+" نوبت در تقویم این مسیر ثبت شده است. پرونده‌ها و یادداشت‌های تو برای بازخوانی در میز درمانگر در دسترس‌اند."));
    if(portfolio.length)panel.append(details("یادداشت‌های رشد دوره",...portfolio));
  }
  panel.append(button("بازگشت به تقویم",()=>go("desk",{tab:"calendar"})));return panel;
}
function openMonth(month){go("desk",{tab:"learn",monthly:month});}
function changeMonth(month,changes){
  if(pendingMonth()?.month!==month && !canBackfillMonthly(slots,files,officeState(),month))return;
  const office=officeState(),reviews=office.monthlyReviews ??= {};
  if(reviews[month]?.completed)return;
  reviews[month]={...reviews[month],...changes};
  write("office",office);
}
async function monthEnd(month){
  const office=officeState(),saved=office.monthlyReviews?.[month] || {};
  const events=slots.filter(slot=>monthOfWeek(slot.week)===month);
  const ids=[...new Set(events.map(slot=>slot.caseId))];
  const sources=new Map(await Promise.all(ids.map(async id=>[id,await load(caseSummary(id))])));
  const records=events.map(slot=>{
    const visit=files[slot.caseId].visits[slot.v],session=sessionForVisit(sources.get(slot.caseId).sessions[slot.v],visit);
    return {slot,session,visit,decisions:selections(session,visit)};
  });
  const report=monthlyEvidence(records,needsReview), nextSlot=slots.find(slot=>monthOfWeek(slot.week)>month);
  const bill=saved.bill || monthFinance259(slots,files,office,month);
  const step=saved.completed?(page.monthlyStage===1?1:3):Math.min(saved.step || 0,2);
  const name=first?first+"، ":"";
  const title=(month===1?"پایان ماه آزمایشی":"پایان ماه "+fa(month));
  const questions=[
    name+"از بین گفت‌وگوهای این ماه کدام پاسخ هنوز در ذهنت مانده؟ اول برداشت خودت را بگو تا با پرونده مقایسه کنیم.",
    "بیاییم به همان لحظه‌ای برگردیم که جواب دادی. از پاسخ مراجع چه فهمیدی؟ اگر دوباره در آن موقعیت بودی چه چیزی را حفظ یا عوض می‌کردی؟",
    nextSlot?"کدام رفتار مشخص را می‌خواهی در دیدار بعد تمرین کنی؟ از چه نشانه‌ای می‌فهمیم که آن را انجام داده‌ای؟":"در این مسیر چه چیزی از شیوهٔ کارت را می‌خواهی به تجربهٔ بعدی ببری؟ یک قرار برای پیگیری بعد از دوره بنویس.",
    nextSlot?"قرارمان ثبت شد. در سوپرویژن بعد می‌توانیم همین هدف را با یک نمونه از کار خودت مرور کنیم.":"جلسه‌های این مسیر تمام شدند. می‌توانی دوباره به پرونده‌ها، صورت‌جلسه‌ها و برنامه‌ای که برای خودت نوشته‌ای برگردی."
  ];
  const shell=box("clinic-screen supervision-screen monthly-screen",clinicHeader("دفتر دکتر شعبانی · "+labels[track],title,
    "جلسهٔ ارزیابی ماهانه · "+fa(records.filter(r=>!r.visit.simulated).length)+" دیدار ثبت‌شده","میز درمانگر",desk));
  const panel=box("dialogue supervisor-review monthly-review");
  panel.dataset.month=String(month);panel.dataset.step=String(step);
  const next=(n)=>{
    if(saved.completed){go("desk",{tab:"learn",monthly:month,monthlyStage:n===1?1:3});return;}
    changeMonth(month,{step:n});render(true);
  };
  const describe=row=>caseSummary(row.slot.caseId).title+" · جلسهٔ "+fa(row.slot.v+1);
  function evidence(row){
    const block=box("event",badge(describe(row)),quote(row.turn.cueLabel || "موقعیت جلسه",row.turn.client),
      quote("انتخاب تو",row.picked.text));
    if(row.picked.reply)block.append(quote(row.picked.replyKind==="observation"?"آنچه مشاهده شد":"پاسخ ثبت‌شده",row.picked.reply));
    if(row.picked.feedback)block.append(p(row.picked.feedback));
    const alt=row.picked.reviewAlternative || row.turn.options.find(o=>o.id!==row.picked.id && o.quality==="optimal" && !o.pendingClinicalReview)?.text;
    if(alt && needsReview(row))block.append(quote("برای مقایسه",alt));
    return block;
  }
  if(step===0){
    panel.append(heading("این ماه از نگاه تو"),p("یک تصمیم یا یک گفت‌وگوی مشخص را به یاد بیاور و بنویس چرا برایت مهم بود."));
    const reflection=editor("برداشت من از این ماه",saved.reflection,text=>changeMonth(month,{reflection:text}));
    const open=button("مرور نمونه‌های همین ماه",()=>next(1),"primary",!saved.reflection?.trim());
    reflection.querySelector("textarea").oninput=e=>{open.disabled=!e.currentTarget.value.trim();};
    panel.append(reflection,open);
  }else if(step===1){
    panel.append(heading("تصمیم‌های تو در اتاق درمان"),meta(fa(report.rows.length)+" تصمیم ثبت‌شده",fa(report.grades.length)+" انتخاب با ارزیابی مشخص"));
    if(report.strong.length)panel.append(heading("یک نقطهٔ قوت در این اجرا",3),evidence(report.strong[0]));
    const detail=report.critical || report.repair[0];
    if(detail)panel.append(heading("یک تصمیم برای بازبینی",3),evidence(detail));
    if(!report.strong.length && !detail && report.rows.length)panel.append(evidence(report.rows[0]));
    if(!report.rows.length)panel.append(p("برای این ماه انتخاب ثبت‌شده‌ای در دست نیست. یادداشت و هدف خودت را می‌توانی با دکتر شعبانی مرور کنی."));
    for(const d of report.domains){
      const good=d.rows.filter(r=>report.strong.includes(r)),bad=d.rows.filter(r=>needsReview(r));
      const entries=[p(d.rows.length?fa(d.rows.length)+" تصمیم مرتبط · "+fa(good.length)+" پاسخ همسو با هدف · "+fa(bad.length)+" مورد برای مرور":"در انتخاب‌های این ماه شاهد مشخصی برای این حوزه پیدا نشد.")];
      if(good.length)entries.push(evidence(good[0]));
      if(bad.length)entries.push(evidence(bad[0]));
      panel.append(details(d.name,...entries));
    }
    panel.append(details("یادداشت‌ها و تداوم پرونده‌ها",...records.filter(r=>!r.visit.simulated).map(({slot,visit})=>
      box("event",badge(describe({slot})),p(visit.note || "یادداشت بالینی جداگانه ثبت نشده است."),
        ...(visit.supervisionNote?[p("یادداشت سوپرویژن · "+visit.supervisionNote)]:[])))));
    panel.append(heading("دفتر مالی همین ماه",3),meta("درآمد ناخالص "+fa(bill.gross),"سهم مرکز "+fa(bill.center),"سهم درمانگر "+fa(bill.share),"هزینه‌ها "+fa(bill.expenses),"خالص "+fa(bill.net)),
      ...(saved.completed?[button("بازگشت به صورت‌جلسه",()=>next(3),"primary")]:[button("بازگشت به خودارزیابی",()=>next(0),"quiet"),button("نتیجه و قرار بعدی",()=>next(2),"primary")]));
  }else if(step===2){
    const result=month===1?report.result:null;
    panel.append(heading(result?outcomes[result]:"برنامهٔ رشد پس از ماه "+fa(month)));
    if(result)panel.append(p(result==="unrated"?"برای تصمیم استخدامی در سناریو شاهد نمره‌دار کافی نداریم. ادامهٔ مسیر با نظارت پیش می‌رود.":result==="safety"?"یک انتخاب جدی در موضوع ایمنی یا محرمانگی ثبت شده است. آن موقعیت را در فضای تمرین با من مرور می‌کنی.":fa(report.strong.length)+" انتخاب از "+fa(report.grades.length)+" انتخاب ارزیابی‌شده با هدف موقعیت همسو بود. نتیجه به عملکردت در این شبیه‌سازی مربوط است."));
    if(nextSlot){
      const continued=ids.filter(id=>slots.some(slot=>slot.caseId===id && monthOfWeek(slot.week)===monthOfWeek(nextSlot.week)));
      if(continued.length)panel.append(p("برای این پرونده‌ها در ماه پیش رو نوبت ثبت شده است · "+continued.map(id=>caseSummary(id).title).join("، ")));
    }
    if((result==="safety" || result==="extend") && !saved.exercisePassed){
      const scene=trainingScene(report);
      panel.append(heading("تمرین با دکتر شعبانی",3),p(scene.prompt));
      if(saved.exerciseAttempt!==undefined)panel.append(p(scene.reason,"hint"));
      scene.options.forEach((option,i)=>panel.append(button(option,()=>{
        changeMonth(month,{exerciseAttempt:i,exercisePassed:i===scene.right});render(true);
      },"choice")));
    }else{
      if(saved.exercisePassed)panel.append(p("تمرین جبرانی را مرور کردی. نمونهٔ بعدی کارت را همراه سوپروایزر بررسی کن."));
      const domains=report.domains.filter(d=>d.rows.length);
      const options=domains.length?domains:report.domains;
      panel.append(heading("روی چه چیزی کار می‌کنی؟",3));
      for(const domain of options)panel.append(button(domain.name,()=>{
        changeMonth(month,{priority:domain.id,plan:domain.plan});render(true);
      },saved.priority===domain.id?"primary":""));
      const plan=editor("قدم عملی من",saved.plan,text=>changeMonth(month,{plan:text}),"در کدام موقعیت چه می‌کنی؟");
      const when=editor("این قرار را کِی مرور می‌کنی؟",saved.when,text=>changeMonth(month,{when:text}),"مثلاً بعد از اولین دیدار مرتبط، در سوپرویژن هفتهٔ بعد");
      const finish=button("ثبت صورت‌جلسهٔ ماه",()=>withLedger(()=>{
        const live=officeState().monthlyReviews?.[month];
        if(live?.completed){render(true);return;}
        if(!live?.reflection?.trim() || !live.priority || !live.plan?.trim() || !live.when?.trim())return;
        const {gross,center,share,expenses,net}=monthFinance259(slots,ledgerFiles(),officeState(),month);
        changeMonth(month,{completed:true,step:3,result,retrospective:month<office.monthlyStart,graded:report.grades.length,aligned:report.strong.length,
          bill:{gross,center,share,expenses,net},at:new Date().toISOString()});render(true);
      }),"primary");
      const sync=()=>{finish.disabled=!saved.priority || !plan.querySelector("textarea").value.trim() || !when.querySelector("textarea").value.trim();};
      for(const field of [plan,when])field.querySelector("textarea").addEventListener("input",sync);
      sync();panel.append(plan,when,finish);
    }
    panel.append(button("بازگشت به نمونه‌های ماه",()=>next(1),"quiet"));
  }else{
    panel.append(heading("صورت‌جلسهٔ ماه "+fa(month)),p(saved.result?outcomes[saved.result]:"مرور ماهانه ثبت شد."),
      quote("خودارزیابی",saved.reflection),quote("قدم عملی",saved.plan),quote("زمان مرور",saved.when),
      meta("درآمد خالص ماه "+fa(bill.net),fa(saved.graded || 0)+" انتخاب ارزیابی‌شده"),button("بازخوانی نمونه‌ها و یادداشت‌های ماه",()=>next(1)));
    panel.append(button(nextSlot?"بازگشت به تقویم و ادامهٔ مسیر":"بازگشت به کارنامه و پرونده‌ها",
      ()=>go("desk",nextSlot?{tab:"calendar"}:{tab:"chapters",report:mainChapters}),"primary"));
  }
  shell.append(box("clinical-layout",roomFigure({label:"دکتر شعبانی",text:questions[step]},true),panel));return shell;
}
function dashboard(){
  const week=byWeek(),wk=week || slots.at(-1)?.week || 1;
  const chapter=clinicalChapter(track,Math.ceil(wk/4)), lesson=curriculum[track][chapter-1];
  const view=deskTabs.some(([id])=>id===page.tab)?page.tab:"calendar";
  const current=slots.filter(s=>s.week===week && canOpen(s.caseId,s.v));
  const orderBookings=(s,t)=>{const a=booking(s,files),b=booking(t,files);return a.day-b.day || a.time-b.time;};
  current.sort(orderBookings);
  const reached=cases.filter(c=>introduced(c,wk));
  const completed=slots.filter(s=>files[s.caseId].visits[s.v]?.complete);
  const unread=reached.filter(c=>!files[c.id].letterRead).length;
  const hero=box("hero",box("hero-copy",badge("روان‌پلاس · "+labels[track]),heading(first?"میز درمانگر "+first:"میز درمانگر",1),
    p(week?lesson.title:"پایان دوره و پیگیری پرونده‌ها"),
    meta(periodLabel(chapter,true),weekLabel(wk),fa(completed.length)+" دیدار ثبت‌شده")),current.length?casePhoto(caseSummary(current[0].caseId),current[0].v):photo("../visuals/orientation-player-room-v1.png","اتاق کار درمانگر در روان‌پلاس"));
  const tabs=box("tabs");tabs.setAttribute("aria-label","بخش‌های میز درمانگر");
  if(editionPreview && previewEdition>=265){
    const directory=details("فهرست بازبینی پرونده‌ها");
    directory.addEventListener("toggle",()=>{
      if(!directory.open || directory.children.length>1)return;
      directory.append(p("با انتخاب جلسه، همان نسخهٔ بازبینی با سابقهٔ فرضی باز می‌شود."));
      for(const c of cases){
        const links=box("actions");
        for(let n=1;n<=c.sessionCount;n++){
          if(c.id==="CP-25" && n>1)continue;
          const link=el("a","جلسهٔ "+fa(n));
          const url=new URL("index.html",location.href);
          url.search=new URLSearchParams({preview:"1",edition:String(previewEdition),track,case:c.id,session:String(n)});
          if(reviewer)url.searchParams.set("resume","1");
          link.href=url.href;links.append(link);
        }
        directory.append(details(c.title,links));
      }
    });
    tabs.append(directory);
  }else if(editionPreview){
    const catalog=el("a","فهرست بازبینی پرونده‌ها");catalog.href="./review-255.html#"+track;tabs.append(catalog);
  }
  for(const [t,label] of deskTabs){const b=button(label+(t==="messages"&&unread?" ("+fa(unread)+")":""),()=>go("desk",{tab:t}));
    b.setAttribute("aria-pressed",String(view===t));if(t==="messages" && unread)b.classList.add("has-unread");tabs.append(b);}
  const section=box("card");
  if(["calendar","tasks"].includes(view) && newVisitEdition>=261 && childSafetyPending(files["CP-25"])){
    section.append(details("پیگیری پروندهٔ بهنام و سپیده",p(pendingMessage),button("مشاهدهٔ پرونده",()=>go("file",{id:"CP-25",v:0}))));
  }
  if(newVisitEdition>=267 && ["calendar","tasks"].includes(view)){
    for(const c of reached){
      const file=files[c.id],next=currentVisit(file);
      if(!next || c.id==="CP-25")continue;
      const reason=visitHold(c.id,next,file);
      if(reason)section.append(details("پیگیری پروندهٔ "+c.title,p(reason),button("مشاهدهٔ پرونده",()=>go("file",{id:c.id,v:next-1}))));
    }
  }
  const monthly=pendingMonth(), office=officeState();
  if(monthly)section.append(box("week-supervision monthly-gate",badge("جلسه با دکتر شعبانی"),heading("مرور پایان ماه "+fa(monthly.month),3),
    p(monthly.month===1?"جلسه‌های ماه آزمایشی را مرور کردی. حالا با دکتر شعبانی نمونه‌ای از کارت را می‌بینی، نتیجهٔ دوره را می‌شنوی و برای قدم بعد برنامه می‌نویسی.":"دیدارها و سوپرویژن این ماه ثبت شدند. حالا با دکتر شعبانی تصمیم‌ها و برنامهٔ ماه را جمع‌بندی کن."),
    button("ورود به دیدار پایان ماه",()=>openMonth(monthly.month),"primary")));
  if((view==="tasks" || view==="calendar") && monthlyEnabled()){
    const previous=office.monthlyReviews?.[monthOfWeek(wk)-1];
    if(previous?.completed)section.append(details("قرار ماه قبل با دکتر شعبانی",p(previous.plan),p(previous.when),button("دیدن صورت‌جلسه",()=>openMonth(monthOfWeek(wk)-1))));
  }
  if(view==="calendar"){
    const weeks=[...new Set(slots.filter(s=>s.week<=wk).map(s=>s.week))];
    const shown=weeks.includes(page.calendarWeek)?page.calendarWeek:wk;
    const position=weeks.indexOf(shown), rows=slots.filter(s=>s.week===shown).sort(orderBookings);
    const showWeek=calendarWeek=>go("desk",{tab:"calendar",calendarWeek});
    section.append(heading("تقویم "+weekLabel(shown)),
      box("calendar-navigation",button("هفتهٔ قبل",()=>showWeek(weeks[position-1]),"",position<1),
        shown!==wk?button("برگشت به "+weekLabel(wk),()=>showWeek(wk)):null,
        button("هفتهٔ بعد",()=>showWeek(weeks[position+1]),"",position===weeks.length-1)));
    const seen=rows.filter(s=>files[s.caseId].visits[s.v]?.complete).length;
    section.append(p(fa(seen)+" از "+fa(rows.length)+" جلسه ثبت شده است.","muted"));
    if(week===shown && seen===rows.length){
      if(completed.some(s=>s.week>wk))section.append(p("دیدارهای هفته‌های بعد در پرونده‌ها محفوظ‌اند. مرور این هفته با دکتر شعبانی باقی مانده است.","hint"));
      section.append(supervisionCard(rows));
    }
    workDays.forEach((day,i)=>{
      const appointments=rows.filter(s=>booking(s,files).day===i);
      if(appointments.length)section.append(box("calendar-day",heading(day,3),
        ...appointments.map(s=>chartCard(caseSummary(s.caseId),s.v,canOpen(s.caseId,s.v)))));
    });
    if(week!==shown || seen<rows.length)section.append(supervisionCard(rows));
    if(!week && shown===wk)section.append(p("جلسه‌ها و سوپرویژن این مسیر به پایان رسیدند."),reportButton(mainChapters));
    const future=slots.filter(s=>s.week>shown && reached.includes(caseSummary(s.caseId)) && slotFor(s.caseId,0).week<=shown).slice(0,4);
    if(future.length)section.append(details("جلسه‌های بعدی پرونده‌های این هفته",...future.map(s=>chartCard(caseSummary(s.caseId),s.v,false))));
  }else if(view==="tasks"){
    section.append(heading("برنامهٔ کاری این هفته"));
    for(const c of reached.filter(c=>!files[c.id].letterRead))section.append(box("case-row",p("نامهٔ پذیرش "+c.title),button("خواندن نامه",()=>go("desk",{tab:"messages"}))));
    for(const s of current){const c=caseSummary(s.caseId);section.append(box("case-row",box("block",heading("آمادگی برای دیدار "+c.title,3),p(files[c.id].visits[s.v]?.plan || "پرونده را مرور کن و دو اولویت این جلسه را مشخص کن.")),button("مرور و برنامه‌ریزی",()=>go("dossier",{id:c.id,v:s.v}))));}
    section.append(supervisionCard(slots.filter(s=>s.week===wk)));
  }else if(view==="files"){
    section.append(heading("پرونده‌های من"));
    for(const c of reached){const done=currentVisit(files[c.id]),v=Math.min(done,c.sessionCount-1);
      section.append(box("case-row",box("block",heading(c.title,3),p(arrival(c).brief),el("small",fa(done)+" دیدار ثبت‌شده")),
        button("باز کردن پرونده",()=>go("file",{id:c.id,v}))));}
  }else if(view==="messages"){
    section.append(heading("پیام‌ها و نامه‌های پذیرش"));
    for(const c of reached.slice().reverse()){
      const d=details((files[c.id].letterRead?"":"تازه · ")+c.title+" · "+weekLabel(slotFor(c.id,0).week),letter(c),
        button("مشاهده پرونده",()=>go("file",{id:c.id,v:Math.min(currentVisit(files[c.id]),c.sessionCount-1)})));
      d.addEventListener("toggle",()=>{if(d.open&&!files[c.id].letterRead){change(c.id,f=>{f.letterRead=true;});d.querySelector("summary").textContent=c.title+" · "+weekLabel(slotFor(c.id,0).week);
        const remaining=reached.filter(x=>!files[x.id].letterRead).length;const b=tabs.querySelector('[aria-pressed="true"]');if(b){b.textContent="پیام‌ها و نامه‌ها"+(remaining?" ("+fa(remaining)+")":"");b.classList.toggle("has-unread",remaining>0);}}});section.append(d);
    }
  }else if(view==="learn")weeklySupervision(section,wk);
  else if(view==="money")finance(section,wk);
  else if(Number.isInteger(page.report) && chapterFinished(page.report)){
    const ch=page.report,token=revision;
    section.append(p("در حال آماده‌سازی جمع‌بندی…"));
    chapterReport(ch).then(report=>{if(token===revision)section.replaceChildren(report);}).catch(()=>{
      if(token===revision)section.replaceChildren(p("پرونده‌های این فصل بارگیری نشدند."),reportButton(ch));
    });
  }
  else{
    section.append(heading("مسیر یادگیری "+labels[track]));
    curriculum[track].forEach((item,i)=>{
      const ch=i+1,d=details("فصل "+fa(ch)+" · "+item.title,p(item.goal));
      if(ch===chapter)d.open=true;
      const opened=reached.filter(c=>clinicalChapter(track,c.chapter)===ch);
      if(opened.length)d.append(p("پرونده‌های معرفی‌شده: "+opened.map(c=>c.title).join("، "),"muted"));
      if(chapterFinished(ch))d.append(reportButton(ch));
      section.append(d);
    });
  }
  const side=box("side",badge("هدف فصل "+fa(chapter)),heading(lesson.title),p(lesson.goal),
    button("دیدن مسیر یادگیری",()=>go("desk",{tab:"chapters"})));
  const lastDone=[...curriculum[track].keys()].map(i=>i+1).filter(chapterFinished).at(-1);
  if(lastDone && page.report!==lastDone)side.append(box("arrival-notice",heading("جمع‌بندی فصل "+fa(lastDone)+" آماده است",3),reportButton(lastDone)));
  if(unread && view!=="messages")side.append(box("arrival-notice",heading("نامهٔ تازه از پذیرش",3),
    p(fa(unread)+" نامه برای مرور داری."),button("باز کردن نامه‌ها",()=>go("desk",{tab:"messages"}),"primary")));
  if(!casePreview && scope!=="standalone-preview"){
    const a=el("a","پروندهٔ حرفه‌ای، رزومه و پشتیبان‌گیری","button");a.href="../index.html?desk=1";side.append(a);
  }
  return box("stack therapist-office",hero,tabs,box("columns",section,side));
}
const priorities={
  adult:["شنیدن روایت مراجع","روشن کردن هدف مشترک","مرور کارکرد روزمره","پیگیری ابهام جلسه قبل","توجه به احساس امنیت و اختیار"],
  couples:["شنیدن روایت فرد حاضر","توجه به امنیت و مرزهای گفتگو","روشن کردن خواسته هر نفر","پیگیری الگوی تعامل","مرور توافق قبلی"],
  child:["شناخت دیدگاه مراجع یا مراقب","روشن کردن افراد حاضر و رضایت","توجه به زبان متناسب با سن","مرور تجربه در خانه یا مدرسه","پیگیری ابهام جلسه قبل"]
}[track];
function plansFor(session,visit){
  if(visit.reviewVersion>=268 && session.id==="AD-09-S01"){
    const plans=prospectivePlans265(session,visit);
    plans[0]={label:"شنیدن دلیل مراجعه از زبان کامران و بررسی یک نمونهٔ تازه"};
    return plans;
  }
  if(visit.reviewVersion>=265)return prospectivePlans265(session,visit);
  const authored=authoredPlans(session,visit);
  if(newVisitEdition>=259)return preparationGoals259(session,authored,turn=>playableTurn(turn,visit));
  return sessionPriorities(session,authored,turn=>playableTurn(turn,visit));
}
function planLabel(session,visit,label){
  if(newVisitEdition<259 || !excerptGoal(label))return label;
  const ref=visit.priorityLinks?.find(link=>link.label===label)?.turnId;
  const turn=session?.turns.find(t=>t.id===ref);
  if(!turn)return "موضوع انتخاب‌شده در برنامهٔ قبلی";
  const exact=plansFor(session,visit).find(g=>g.turnId===ref);
  if(exact)return exact.label;
  return preparationGoals259({id:"",turns:[turn]},null,t=>playableTurn(t,visit))[0]?.label || "موضوع انتخاب‌شده در برنامهٔ قبلی";
}
function recordedAgreement(session,visit){
  if(session.id.startsWith("AD-09-") && visit.kamranRevision===1)return kamranAgreement(session,visit);
  if(visit.reviewVersion>=268){
    const agreement=adultClinicalAgreement268(session,visit);
    if(agreement)return agreement;
  }
  if(visit.reviewVersion>=267){
    if(adultAdministrativeVisit(session,visit))return {status:"none",ref:"",text:""};
    const agreement=childPilotAgreement(session,visit) || couplesPilotAgreement(session,visit) || coursePilotAgreement(session,visit);
    if(agreement)return agreement;
  }
  if(session.safetyHandoff261)return {status:"none",ref:"",text:""};
  if(visit.reviewVersion>=259){
    const agreement=adultAgreement259(session,visit);
    if(agreement)return agreement;
  }
  if(visit.reviewVersion>=258){
    if(session.id.startsWith("AD-01-"))return niloufarAgreement258(session,visit);
    if(session.id.startsWith("AD-02-"))return arash258Agreement(session,visit);
  }
  return adultFinalAgreement(session,visit) || chartAgreement027(session,visit) || coupleHomework(session,visit);
}
function randomSeed(){const values=new Uint32Array(1);crypto.getRandomValues(values);return values[0];}
function caseJournal(){return editor("یادداشت شخصی این پرونده",files[active.id].journal,value=>change(active.id,f=>{f.journal=value;}));}
function visitNote(id,v,field,label) {
  const visit=files[id].visits[v];
  const entry=editor(label,visit[field]);
  const input=entry.querySelector("textarea");
  let firstEdit=true;
  input.addEventListener("focus",()=>{firstEdit=true;});
  input.addEventListener("change",()=>{firstEdit=true;});
  input.addEventListener("input",event=>change(id,f=>{
    const current=f.visits[v];
    const replacement=!event.inputType || ["insertFromPaste","insertReplacementText"].includes(event.inputType);
    if((firstEdit || replacement) && current[field]?.trim() && current[field]!==input.value) {
      (current.revisions??=[]).push({field,text:current[field],at:new Date().toISOString()});
    }
    firstEdit=false;
    current[field]=input.value;
  }));
  return entry;
}
function previousVersions(visit){
  const versions=visit.revisions || [];
  if(!versions.length)return null;
  return details("نسخه‌های پیشین یادداشت‌ها",...versions.slice().reverse().map(item=>
    box("event",badge(item.field==="supervisionNote"?"یادداشت سوپرویژن":item.field==="growthNote"?"یادداشت رشد درمانگر":item.field==="openQuestion264"?"پرسش باز پرونده":"یادداشت جلسه"),p(item.text))));
}
function chartEvidence(entries){
  const list=el("ul");
  for(const entry of entries)list.append(el("li",entry));
  return box("event",heading("مشاهدات ثبت‌شده در این دیدار",3),list);
}
function sessionNotes(initial){
  const id=active.id, file=files[id], history=active.sessions.map((_,v)=>v).filter(v=>file.visits[v]?.complete);
  if(!history.length)return p("اولین یادداشت این پرونده بعد از جلسه اینجا می‌آید.","muted");
  const label=el("label","","block"), selector=el("select"), panel=box("session-notes");
  for(const v of history.slice().reverse()){
    const slot=slotFor(id,v);
    const option=el("option",shortSession(active.sessions[v])+" · "+weekLabel(slot.week)+" · "+timeLabel(slot));
    option.value=String(v);selector.append(option);
  }
  selector.value=String(history.includes(initial)?initial:history.at(-1));
  label.append(el("strong","یادداشت‌های کدام جلسه را می‌خواهی ببینی؟"),selector);
  function show(){
    const v=Number(selector.value), visit=files[id].visits[v];
    const entries=clinicalEntries(sessionForVisit(active.sessions[v],visit),visit);
    panel.replaceChildren(
      visitNote(id,v,"note","یادداشت بالینی جلسه"),
      ...(visit.reviewVersion>=264?[visitNote(id,v,"openQuestion264","چه چیزی هنوز دربارهٔ این پرونده روشن نیست؟")]:[]),
      visitNote(id,v,"supervisionNote","یادداشت سوپرویژن برای این پرونده"),
      details("دفتر یادگیری درمانگر",visitNote(id,v,"growthNote","یادداشت رشد من"),
        ...(recordedFocus264(visit)?[quote("تمرین انتخاب‌شده با دکتر شعبانی",recordedFocus264(visit).goal)]:[])),
      p("قرار بین دو جلسه: "+(visit.homework?.text || (visit.homework?.status==="declined"?"پیشنهاد پذیرفته نشد.":"ثبت نشده"))));
    if(entries.length)panel.prepend(chartEvidence(entries));
    if(visit.supervisionConsultation)panel.append(quote("موضوع مشورت در این سوپرویژن",visit.supervisionConsultation));
    if(visit.revisions?.length)panel.append(previousVersions(visit));
    if(page.screen!=="room"){
      const ready=supervisionOpen(slotFor(id,v));
      panel.append(button(ready?"مرور گفت‌وگو و بازخورد این جلسه":"سوپرویژن پس از آخرین جلسهٔ هفته",()=>go("learn",{id,v}),"",!ready));
    }
  }
  selector.addEventListener("change",show);show();
  return box("stack note-history",label,panel);
}
function dossier(){
  const {id,v}=page,s=active.sessions[v],file=files[id],exists=file.visits[v];
  const c=caseSummary(id), arrivalInfo=arrival(c);
  const shell=box("stack",summaryHead(active.title,"پرونده درمانگر · "+labels[track],button("میز درمانگر",desk)));
  const profileCard=box("card admission-summary",casePhoto(c,v),badge("پذیرش روان‌پلاس"),heading("مشخصات اولیهٔ "+c.title),
    ...(arrivalInfo.profile?[p(arrivalInfo.profile)]:[]),p(arrivalInfo.brief),p(arrivalInfo.kind,"muted"));
  if(id==="AD-11")profileCard.append(p("در مدارک پذیرش نیما، اصل نامهٔ تاریخ‌دار درمانگر قبلی موجود نیست. گفته‌های نیما را با ذکر گوینده در یادداشتت ثبت کن.","hint"));
  const past=box("card",heading("یادداشت‌های جلسات "+c.title),sessionNotes(exists?.complete?v:v-1),caseJournal());
  const held=visitHold(id,currentVisit(file),file);
  if(held)profileCard.append(p(held,"hint"));
  if(id==="CP-25" && newVisitEdition>=261 && childSafetyPending(file))profileCard.append(p(pendingMessage,"hint"));
  if(currentVisit(file)>0){
    const request=editor("موضوع و دلیل مشورت با دکتر شعبانی",file.consultation?.text,
      value=>change(id,f=>{f.consultation={text:value};}),"کدام مشاهده یا تصمیم نیاز به مشورت دارد؟");
    past.append(details("مشورت دربارهٔ ادامه یا ارجاع",p("این یادداشت در سوپرویژن همین پرونده دیده می‌شود. زمان نوبت بعدی را در تقویم می‌بینی."),request));
  }
  if(page.screen==="file" || exists?.complete){
    if(canOpen(id,v))shell.append(button("مرور برای نوبت پیش رو",()=>go("dossier",{id,v}),"primary"));
    else if(exists?.complete){
      const ready=supervisionOpen(slotFor(id,v));
      shell.append(button(ready?"سوپرویژن این جلسه":"سوپرویژن پس از آخرین جلسهٔ هفته",()=>go("learn",{id,v}),"primary",!ready));
    }
    if(currentVisit(file)===active.sessions.length)shell.append(outcomeCard());
    shell.append(profileCard,past);return shell;
  }
  if(!canOpen(id,v))return box("card",p("این نوبت هنوز در تقویم باز نشده است."),button("میز درمانگر",desk));
  const canRefreshDraft=exists && !exists.started && !exists.complete && !exists.cursor && !Object.keys(exists.picks || {}).length;
  if(!exists || (canRefreshDraft && (exists.reviewVersion || 0)<newVisitEdition))change(id,f=>{
    const previous=f.visits[v-1];
    const visit=f.visits[v] || makeVisit(previous,randomSeed());
    if(id==="AD-09" && newVisitEdition>=268)visit.kamranRevision=1;
    if(f.visits[v] && newVisitEdition>=258 && previous?.complete && !previous.simulated && previous.homework?.status==="agreed"){
      visit.priorAgreement=previous.homework.text || "";
    }
    visit.reviewVersion=newVisitEdition;
    if(newVisitEdition>=264)Object.assign(visit,farhadOpeningContext264(id,v,previous));
    Object.assign(visit,openingContext027(id,v,previous,visit),adultFinalOpeningContext(id,v,previous,visit),niloufarOpeningContext258(id,v,previous,visit),adultOpeningContext259(id,v,previous,visit));
    if(newVisitEdition>=265)Object.assign(visit,niloufarOpeningContext265(id,v,previous,visit));
    if(newVisitEdition>=267)Object.assign(visit,adultPilotContext(id,v,f));
    if(newVisitEdition>=268)Object.assign(visit,adultClinicalContext268(id,v,f,visit));
    if(id==="CH-28")Object.assign(visit,sepehrVisitContext(previous));
    if(exists && newVisitEdition>=259)Object.assign(visit,refreshDraftGoals(visit,plansFor(sessionForVisit(s,visit),visit)));
    f.visits[v]=visit;
  });
  const visit=files[id].visits[v];
  const effective=sessionForVisit(s,visit);
  const plans=visit.reviewVersion>=258 ? plansFor(effective,visit) : priorities.map(label=>({label}));
  // A resumed appointment keeps its selections even when a prior edition used different labels.
  for(const label of visit.priorities)if(!plans.some(plan=>plan.label===label))plans.push({label});
  const required=Math.min(2,plans.length);
  const lead=box("card",badge(timeLabel(slotFor(id,v))+" · "+weekLabel(slotFor(id,v).week)+" · ۴۵ دقیقه"),heading("جلسهٔ "+fa(s.number)+" با "+c.title),
    p(required===2?"دو موضوعی را که می‌خواهی در گفت‌وگوی امروز پیگیری کنی انتخاب کن.":required===1?"موضوع گفت‌وگوی امروز را انتخاب کن.":"برای این دیدار موضوع انتخابی ثبت نشده است."));
  if(v>0){
    const prev=files[id].visits[v-1];
    const focus=recordedFocus264(prev);
    const previousSession=sessionForVisit(active.sessions[v-1],prev);
    const priorEntries=clinicalEntries(previousSession,prev);
    const anchor=chartAnchor264(selections(previousSession,prev),prev);
    lead.append(box("quote",badge("از جلسه قبل"),p(prev.note || "یادداشتی نوشته نشده است."),
      priorEntries.length>0 && details("شواهد ثبت‌شده در جلسهٔ "+fa(v),chartEvidence(priorEntries)),
      prev.supervisionNote?.trim() && quote("یادداشت سوپرویژن",prev.supervisionNote),
      p("قرار قبلی: "+agreementCaption(prev.homework))));
    if(visit.reviewVersion>=264 && anchor)lead.append(details("یک شاهد از دیدار قبل",p(anchor.entry),meta("محل ثبت در گفت‌وگو · "+anchor.turnId)));
    if(prev.openQuestion264?.trim())lead.append(quote("پرسشی که از جلسهٔ قبل باز گذاشتی",prev.openQuestion264));
    if(focus)lead.append(box("event",badge("از سوپرویژن جلسهٔ "+fa(v)),heading("تمرین من برای این دیدار",3),p(focus.goal),
      details("این تمرین از کدام تصمیم آمد؟",quote("انتخاب من در دیدار قبل",focus.choice))));
  }
  const checklist=box("checks"),start=button(visit.started?"ادامه جلسه":"ورود به اتاق جلسه",()=>{
    if(!canOpen(id,v) || files[id].visits[v].priorities.length!==required)return;
    editVisit(stored=>{
      stored.started=true;
    });go("room",{id,v});
  },"primary",visit.priorities.length!==required);
  function syncChecks(){
    const chosen=files[id].visits[v].priorities;
    for(const input of checklist.querySelectorAll("input")){input.checked=chosen.includes(input.value);input.disabled=visit.started || (!input.checked && chosen.length>=required);}
    start.disabled=chosen.length!==required;
  }
  plans.forEach(({label:priority})=>{const label=el("label"),input=el("input");input.type="checkbox";input.value=priority;
    input.addEventListener("change",()=>{editVisit(st=>{
      if(st.started)return;
      st.priorities=Array.from(checklist.querySelectorAll("input:checked"),e=>e.value).slice(0,required);
      if(st.reviewVersion>=258)st.priorityLinks=plans.filter(plan=>plan.turnId && st.priorities.includes(plan.label));
    });syncChecks();});
    label.append(input,el("span",planLabel(effective,visit,priority)));checklist.append(label);});
  syncChecks();lead.append(checklist,
    editor("برنامهٔ من برای این دیدار",visit.plan,value=>editVisit(st=>{st.plan=value;}),"از کجا شروع می‌کنی و چه چیزی را پیگیری می‌کنی؟"),start);
  shell.append(box("columns",lead,box("stack",profileCard,past)));return shell;
}

const fallbackRooms={
  "AD-01":"clinical-session-clean-player-"+(profile?.avatarDraft?.gender==="man"?"man":"woman")+"-v1.png",
  "AD-03":"phase1-raha-therapy-room-v1.png","AD-04":"phase1-kian-therapy-room-v1.png",
  "AD-05":"phase1-mahtab-therapy-room-v1.png","AD-06":"phase2-rozhan-therapy-room-v1.png",
  "AD-07":"phase2-farhad-therapy-room-v3.png","AD-08":"phase2-shiva-therapy-room-v3.png",
  "AD-09":"phase2-kamran-therapy-room-v3.png","AD-10":"phase2-mahin-therapy-room-v1.png",
  "AD-11":"phase3-nima-therapy-room-v1.png","AD-12":"phase3-parisa-therapy-room-v2.png",
  "AD-13":"phase3-saman-therapy-room-v1.png","AD-14":"phase3-negar-therapy-room-v2.png",
  "AD-15":"phase4-hamid-therapy-room-v1.png","AD-16":"phase4-maryam-therapy-room-v1.png"
};
const emptyRoom=()=>art.room || "../visuals/orientation-player-room-v1.png";
const playerGender=()=>["man","woman"].includes(profile?.avatarDraft?.gender)?profile.avatarDraft.gender:null;
function caseImage(path,id,v,description,supervisor=false){
  // Keep the source pixel ratio in every panel. For a single fixed shoulder
  // or an anonymous preview the crop contains the person speaking, not the player.
  let crop;
  if(!supervisor && id==="AD-02" && path.includes("arash-session-states")){
    crop=[1536,1024,v?768:0,v?512:0,630,512];
  }else if(!supervisor && /^AD-0[345]$/.test(id) && path.includes("phase1-")){
    crop=[1672,941,0,0,1190,941];
  }else if(!supervisor && id==="AD-01" && !playerGender()){
    crop=[1672,941,0,0,900,941];
  }else if(supervisor && !playerGender()){
    crop=[1672,941,830,0,842,941];
  }
  if(!crop)return picture(path,emptyRoom(),description);
  const [sourceWidth,sourceHeight,x,y,w,h]=crop;
  const frame=el("div","","client-photo"+(id==="AD-02" && !supervisor?" arash-portrait":""));
  frame.setAttribute("role","img");frame.setAttribute("aria-label",description);
  const svgNS="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(svgNS,"svg");svg.setAttribute("viewBox","0 0 "+w+" "+h);
  svg.style.aspectRatio=w+" / "+h;
  svg.setAttribute("aria-hidden","true");
  const inner=document.createElementNS(svgNS,"svg");
  inner.setAttribute("width",w);inner.setAttribute("height",h);inner.setAttribute("overflow","hidden");
  const image=document.createElementNS(svgNS,"image");
  image.setAttribute("href",path);image.setAttribute("x",-x);image.setAttribute("y",-y);
  image.setAttribute("width",sourceWidth);image.setAttribute("height",sourceHeight);
  inner.append(image);svg.append(inner);frame.append(svg);return frame;
}
function visitArt(id,v=0){
  const path=art.sessions?.[id]?.[String(v+1)] || art.cases?.[id];
  if(path && !/\/campaign-art\/(?:CP|CH|AD)-\d+\.jpg$/i.test(path))return path;
  if(fallbackRooms[id])return "../visuals/"+fallbackRooms[id];
  return emptyRoom();
}
function roomFigure(spoken,supervisor=false){
  const id=supervisor?"supervisor":active.id;
  const path=supervisor?"../visuals/interview-dr-shabani-player-"+(profile?.avatarDraft?.gender==="man"?"man":"woman")+"-v1.png":visitArt(id,page.v);
  const fig=el("figure","","session-stage");
  const description=supervisor?"دکتر شعبانی در دفتر سوپرویژن":path===emptyRoom()?"اتاق درمان مرکز روان‌پلاس":"صحنهٔ جلسهٔ "+active.title;
  fig.dataset.scene=supervisor?"supervisor":id;
  const frame=box("session-frame");
  frame.append(caseImage(path,id,page.v,description,supervisor));
  if(spoken?.text){
    const speech=el("figcaption","","scene-speech"+(spoken.observed?" observed":""));
    speech.setAttribute("aria-live","polite");
    speech.tabIndex=0;
    let lastLabel;
    const edition=active && files[active.id]?.visits?.[page.v]?.reviewVersion;
    const lines=edition>=265 ? roomLines265(spoken.text,spoken.label,active.title) : speechLines264(spoken.text,spoken.label);
    for(const line of lines){
      if(line.label!==lastLabel)speech.append(badge(line.label));
      speech.append(p(line.text));lastLabel=line.label;
    }
    frame.append(speech);
  }
  fig.append(frame);return fig;
}
function clinicHeader(section,title,caption,backLabel,back){
  return box("clinic-heading",box("block",badge(section),heading(title,1),el("span",caption,"clinic-caption")),button(backLabel,back,"quiet"));
}
function quote(label,text,cls=""){
  return box("quote "+cls,badge(label),p(text));
}
function sceneSpeaker(text){
  if(/^(?:یادداشت پرونده|طبق پرونده|در پرونده|جلسه قبل تمرینی برای فاصله دو دیدار در پرونده ثبت نکردیم)/u.test(text))
    return "یادداشت پرونده";
  if(/^(?:مشاهده|توصیف صحنه|توضیح صحنه|مشاهدهٔ درمانگر)[:：]/u.test(text))return "مشاهده در اتاق";
  // In multi-person visits the source identifies each speaker within the text.
  if(track!=="adult")return "گفت‌وگوی حاضران جلسه";
  return active.title;
}
function historyOfTurn(turn,picked,visit){
  const parts=[quote(picked.choiceKind==="action"?"اقدام انتخابی شما":"انتخاب شما",picked.text)];
  if(turn.id===requestTurn && picked.informedLine){
    parts.push(quote("پاسخ دکتر شعبانی",supervisorReply),quote("اطلاع به کامران",picked.informedLine));
  }
  if(picked.reply){
    const label=picked.replyKind==="observation"?"واکنش یا پیامد مشاهده‌شده":"پاسخ مراجع";
    const lines=visit?.reviewVersion>=265 ? roomLines265(picked.reply,label,active?.title) : speechLines264(picked.reply,label);
    for(const line of lines)parts.push(quote(line.label,line.text,"response"));
  }
  else parts.push(p("پاسخ مشخصی برای این انتخاب در متن ثبت نشده است.","hint"));
  if(picked.repairLine && visit?.repairs?.[turn.id]===picked.id){
    parts.push(quote("ادامهٔ صحبت شما",picked.repairLine));
    if(picked.repairReply)parts.push(quote("پاسخ بعدی در اتاق",picked.repairReply,"response"));
  }
  if(picked.closingLine265)parts.push(quote("پایان صحبت شما",picked.closingLine265));
  return parts;
}
function intervalReport(s,visit){
  if(visit.reviewVersion>=258 && s.id.startsWith("AD-01-")){
    const report=niloufarInterval258(s,visit);
    if(report)return report;
  }
  const reviewed=visit.reviewVersion>=244 && reviewedInterval(s.id,visit);
  if(reviewed)return reviewed;
  const branchKey={done:"completed",barrier:"not_done",partial:"partial",declined:"declined",unknown:"unknown"}[visit.interval];
  if(s.id==="AD-01-S03" && Object.hasOwn(visit,"priorEvidence") && !matchesNiloufarPractice(visit))
    return {client:visit.interval==="declined"?"این فاصله تصمیم گرفتم تمرین توافق‌شده رو انجام ندم.":followups[visit.interval] || followups.unknown};
  const original=branchKey && s.homeworkReview?.branches?.[branchKey];
  if(!original)return {client:visit.interval==="declined" && visit.priorEvidence ? "این فاصله تصمیم گرفتم تمرین توافق‌شده رو انجام ندم." : followups[visit.interval] || followups.unknown};
  return {...original,source:original.source || s.homeworkReview.source};
}
function inRoom(){
  const {id,v}=page,visit=files[id].visits[v],session=sessionForVisit(active.sessions[v],visit),n=session.turns.length;
  // These scenes already let the family or client give the report during play.
  const scriptedOpening=visit.reviewVersion>=244 &&
    ((id==="CH-28" && v<7) || (id==="AD-06" && reviewedInterval(session.id,visit)) ||
      (visit.reviewVersion>=245 && ((id==="CP-17" && v>=11) || (id==="CP-03" && (v===2 || v===3)))) ||
      (visit.reviewVersion>=248 && ((id==="CP-14" && v===7) || ((id==="CH-16" || id==="AD-20") && v===1))));
  const integratedOpening=(visit.reviewVersion>=268 && id==="AD-09") ||
    (visit.reviewVersion>=268 && id==="AD-05" && v===1) ||
    (visit.reviewVersion>=255 && ["AD-20","AD-21"].includes(id) && (v===2 || v===3)) ||
    (visit.reviewVersion>=258 && ["AD-01","AD-02"].includes(id)) ||
    (visit.reviewVersion>=259 && ["AD-03","AD-04"].includes(id)) ||
    (visit.reviewVersion>=264 && ["AD-05-S05","CH-05-S06","CP-01-S03","AD-07-S02"].includes(session.id));
  const hasInterval=v>0 && !scriptedOpening && !integratedOpening && (visit.reviewVersion<255 || !visit.reviewVersion ||
    (n>0 && visit.interval!=="none" && visit.interval!=="unknown" && intervalReport(session,visit).client!==playableTurn(session.turns[0],visit).client));
  const shell=box("clinic-screen",clinicHeader("اتاق درمان · "+labels[track],active.title,shortSession(session)+" · "+weekLabel(slotFor(id,v).week),"مکث و بازگشت به میز",desk));
  const cursor=Math.min(visit.cursor,n), minute=n?Math.round(45*cursor/n):0;
  const meter=el("progress");meter.max=45;meter.value=minute;meter.setAttribute("aria-label","دقایق سپری‌شده جلسه");
  const historyAt=Number.isInteger(page.reviewQuestion) && page.reviewQuestion>=0 && page.reviewQuestion<cursor ? page.reviewQuestion : null;
  function showQuestion(i){go("room",i<cursor?{id,v,reviewQuestion:i}:{id,v});}
  const dialogue=box("dialogue",meta("دقیقه "+fa(minute)+" از ۴۵",historyAt!==null?"مرور سؤال "+fa(historyAt+1)+" از "+fa(n):
    cursor<n?"سؤال "+fa(cursor+1)+" از "+fa(n):"ثبت پایان جلسه"),meter);
  if(visit.reviewVersion>=258 && visit.priorities?.length){
    const turn=session.turns[historyAt ?? cursor];
    const here=visit.priorityLinks?.find(plan=>plan.turnId===turn?.id);
    if(here)dialogue.append(p("از برنامهٔ تو برای امروز · "+planLabel(session,visit,here.label),"hint"));
    dialogue.append(details("برنامهٔ من برای این دیدار",...visit.priorities.map(label=>p(planLabel(session,visit,label))),...(visit.plan?[p(visit.plan)]:[])));
  }
  let spoken;
  if(historyAt!==null){
    const turn=playableTurn(session.turns[historyAt],visit),picked=turn.options.find(o=>o.id===visit.picks[turn.id]);
    spoken={label:turn.cueLabel || sceneSpeaker(turn.client),text:turn.client,observed:/مشاهده|تصمیم|یادداشت/u.test(turn.cueLabel || "")};
    dialogue.append(heading("مرور سؤال قبلی"),...(picked?historyOfTurn(turn,picked,visit):[p("پاسخ این بخش در ذخیرهٔ قبلی مشخص نشده است.","muted")]));
    const actions=box("stage-actions");
    if(historyAt>0)actions.append(button("سؤال قبلی",()=>showQuestion(historyAt-1)));
    if(historyAt+1<cursor)actions.append(button("سؤال بعدی",()=>showQuestion(historyAt+1)));
    actions.append(button(cursor===n?"بازگشت به ثبت جلسه":"بازگشت به ادامهٔ جلسه",()=>showQuestion(cursor),"primary"));
    dialogue.append(actions);
  }else if(hasInterval && !visit.intervalSeen){
    const prev=files[id].visits[v-1], report=intervalReport(session,visit);
    spoken={label:"از دیدار قبل",text:report.client};
    dialogue.append(heading("از دیدار قبلی تا امروز"),
      p("قرار ثبت‌شده در پرونده: "+(prev.homework?.text || (prev.homework?.status==="declined"?"مراجع تمرین را نپذیرفت.":"تمرینی ثبت نشده است."))));
    if(report.therapist){
      dialogue.append(button("پاسخ به گزارش مراجع",()=>{editVisit(st=>{st.intervalAnswered=true;});render();},"",visit.intervalAnswered));
      if(visit.intervalAnswered)dialogue.append(quote("بازتاب درمانگر",report.therapist));
    }
    dialogue.append(button("ادامه گفت‌وگو",()=>{editVisit(st=>{st.intervalSeen=true;});render(true);},"primary",!!report.therapist&&!visit.intervalAnswered));
  }else if(cursor<n){
    const source=session.turns[cursor],turn=playableTurn(source,visit);
    const picked=turn.options.find(o=>o.id===visit.picks[turn.id]);
    spoken={label:turn.cueLabel || sceneSpeaker(turn.client),text:turn.client,observed:/مشاهده|تصمیم|یادداشت/u.test(turn.cueLabel || "")};
    if(turn.direction && !(visit.reviewVersion>=265))dialogue.append(p(turn.direction,"subtle muted"));
    if(picked){
      if(picked.reply)spoken={label:picked.replyKind==="observation"?"آنچه در اتاق مشاهده می‌کنی":sceneSpeaker(picked.reply),text:picked.reply,observed:picked.replyKind==="observation"};
      else dialogue.append(p("پاسخ این انتخاب در منبع ثبت نشده است.","hint"));
      dialogue.append(quote(picked.choiceKind==="action"?"اقدام تو":"پاسخ تو",picked.text));
      const heard=visit.repairs?.[turn.id]===picked.id;
      const step=turn.id===requestTurn && kamranStep(visit);
      if(turn.id===requestTurn && picked.informedLine)dialogue.append(quote("پاسخ دکتر شعبانی",supervisorReply),quote("اطلاع به کامران",tellKamran));
      if(step){
        const advance=action=>{
          editVisit(st=>{
            if(st.cursor===cursor && kamranStep(st)===step)advanceKamranRequest(st,action);
          });
          render(true);
        };
        if(step==="receipt"){
          dialogue.append(button("دیدن پاسخ دکتر شعبانی",()=>advance("receipt"),"primary handoff-step"),
            button("ادامه در انتظار پاسخ",()=>advance("wait"),"handoff-wait"));
        }else{
          spoken={label:"پاسخ دکتر شعبانی",text:supervisorReply,observed:true};
          dialogue.append(button("اطلاع به کامران و شنیدن نظر او",()=>advance("inform"),"primary handoff-step"));
        }
      }else if(picked.repairLine && !heard){
        dialogue.append(button(picked.repairLine,()=>{
          editVisit(st=>{if(st.cursor===cursor && st.picks[turn.id]===picked.id)(st.repairs??={})[turn.id]=picked.id;});render(true);
        },"choice"));
      }else{
        if(heard && picked.repairLine){
          dialogue.append(quote("ادامهٔ صحبت تو",picked.repairLine));
          if(picked.repairReply)spoken={label:"پاسخ بعدی در اتاق",text:picked.repairReply};
        }
        if(picked.closingLine265)dialogue.append(quote("پایان صحبت تو",picked.closingLine265));
        const nextLabel=session.safetyHandoff261 && turn.id==="CP-25-S01-T03"?"توقف بحث زوجی و پیگیری ایمنی کودکان":cursor+1===n?"رفتن به جمع‌بندی جلسه":"خواندم، سؤال بعدی";
        dialogue.append(button(nextLabel,()=>{
          editVisit(st=>{if(st.cursor===cursor && st.picks[turn.id]===picked.id && (!picked.repairLine || st.repairs?.[turn.id]===picked.id))st.cursor++;});render(true);
        },"primary"));
      }
    }else{
      const options=box("choice-list");
      const preview=choicePreview268(turn.options,visit.reviewVersion,id,v);
      const reading=box("choice-reading");
      if(preview)options.classList.add("choice-previews");
      for(const opt of ordered(turn.options,visit.seed,turn.id)){
        const select=()=>{
          editVisit(st=>{
            if(st.cursor!==cursor || st.picks[turn.id])return;
            if(!st.reviewVersion){
              if(id==="CH-28" && !st.cursor && !Object.keys(st.picks).length)st.reviewVersion=244;
              else (st.reviewedPicks??={})[turn.id]=true;
            }
            if(source.preEdit243 || source.closingHomework)(st.copy243??={})[turn.id]=true;
            st.picks[turn.id]=opt.id;
            if(turn.id===requestTurn && st.kamranRevision===1)recordKamranRequest(st);
          });render(true);
        };
        const readChoice=(focus)=>{
          for(const other of options.querySelectorAll("button"))other.setAttribute("aria-pressed",String(other===choice));
          const send=button(opt.choiceKind==="action"?"انجام این اقدام":"گفتن این پاسخ",select,"primary confirm-choice");
          reading.replaceChildren(p(opt.text),send);
          if(focus)send.focus({preventScroll:true});
        };
        const choice=button(opt.text,()=>{
          if(!preview){select();return;}
          if(reviewer){page.reading={turn:turn.id,option:opt.id};write("view",page);}
          readChoice(true);
        },"choice");
        if(preview){
          const words=opt.text.trim().split(/\s+/u);
          const excerpt=words.slice(0,preview).join(" ");
          choice.replaceChildren(el("span",excerpt,"choice-excerpt"),el("small","خواندن پاسخ","choice-read"));
          choice.setAttribute("aria-label",opt.text);
          choice.setAttribute("aria-pressed","false");
        }
        choice.dataset.choiceId=opt.id;
        options.append(choice);
        if(preview && reviewer && page.reading?.turn===turn.id && page.reading.option===opt.id)readChoice(false);
      }
      dialogue.append(heading("پاسخ درمانگر",2),options);
      if(preview)dialogue.append(reading);
    }
  }else{
    dialogue.append(...wrapFields(session,visit));
  }
  if(historyAt===null && cursor>0)dialogue.append(button("سؤال قبلی",()=>showQuestion(cursor-1),"quiet"));
  if(historyAt===null && cursor<n && (visit.intervalSeen || !hasInterval)){
    const note=details("یادداشت این جلسه",visitNote(id,v,"note","مشاهده یا پرسش شخصی"));
    if(reviewer){
      note.open=page.noteAt===cursor;
      note.addEventListener("toggle",()=>{
        if(!note.isConnected || note.open===(page.noteAt===cursor))return;
        if(note.open)page.noteAt=cursor;else delete page.noteAt;
        write("view",page);
      });
    }
    dialogue.append(note);
  }
  if(visit.reviewVersion>=264){
    const intake=arrival(caseSummary(id));
    dialogue.append(details("مشخصات و دلیل مراجعه",heading(active.title,3),p(intake.profile),p(intake.brief),p(intake.kind,"muted")));
  }
  if(v>0)dialogue.append(details("یادداشت‌های جلسات گذشته",sessionNotes(v-1)));
  shell.append(box("clinical-layout",roomFigure(spoken),dialogue));return shell;
}
function wrapFields(session,visit){
  const {id,v}=page,recorded=selections(session,visit);
  const note=visitNote(id,v,"note","یادداشت بالینی این دیدار"),noteInput=note.querySelector("textarea");
  noteInput.required=recorded.length>0;
  noteInput.placeholder="از گفته یا رفتار مراجع چه چیزی را برای پیگیری در پرونده ثبت می‌کنی؟";
  const result=[heading("ثبت جلسه"),note];
  if(visit.reviewVersion>=264)result.push(visitNote(id,v,"openQuestion264","چه چیزی برای پیگیری در پرونده باز مانده؟ (اختیاری)"));
  const entries=clinicalEntries(session,visit);
  const draftLines=entries.length?entries:noteDraft(session,visit);
  if(draftLines.length){
    if(entries.length)result.push(chartEvidence(entries));
    const draft=button(entries.length?"افزودن مشاهدات جلسه به پیش‌نویس من":"افزودن نمونه‌ای از گفت‌وگوی همین جلسه به پیش‌نویس من",()=>{
      const remaining=draftLines.filter(entry=>!noteInput.value.includes(entry));
      if(!noteInput.value.trim() || !remaining.length)return;
      noteInput.value=noteInput.value.trimEnd()+"\n"+remaining.join("\n");
      noteInput.dispatchEvent(new Event("input",{bubbles:true}));
    });
    function allowDraft(){draft.disabled=!noteInput.value.trim() || draftLines.every(entry=>noteInput.value.includes(entry));}
    noteInput.addEventListener("input",allowDraft);allowDraft();result.push(draft);
  }
  if(recorded.length)result.push(p("برای ثبت جلسه، یک نکته از همین گفت‌وگو را در پرونده بنویس.","hint"));
  if(!recorded.length)result.push(p("برای این جلسه گفت‌وگوی انتخابی قابل اجرا در دسترس نیست. فقط بررسی این جایگاه در تقویم ثبت می‌شود.","hint"));
  const form=box("book"),status=el("select"),reference=el("select"),task=el("input");
  task.type="text";task.value=visit.homework?.text || "";task.maxLength=500;
  const statuses=[["none","در این دیدار تمرینی ثبت نشد"],["agreed","توافق مشخصی در گفت‌وگو بود"],["declined","تمرین مطرح شد و پذیرفته نشد"]];
  const opt=(id,text)=>{const x=el("option",text);x.value=id;return x;};
  statuses.forEach(([key,label])=>{const x=opt(key,label);if(!recorded.length && key!=="none")x.disabled=true;status.append(x);});
  status.value=visit.homework?.status || "none";
  reference.append(opt("","گفت‌وگوی مربوط را انتخاب کنید"));
  recorded.forEach(({turn,picked})=>reference.append(opt(turn.id,(turn.title || "انتخاب")+" · "+picked.text.slice(0,110))));
  reference.value=visit.homework?.ref || "";
  const referenceLabel=el("label","","block");referenceLabel.append(el("strong","شاهد از انتخاب‌های همین جلسه"),reference);
  const taskLabel=el("label","","block");taskLabel.append(el("strong","کار مشخص برای فاصله دو دیدار"),task);
  const statusLabel=el("label","","block");statusLabel.append(el("strong","قرار بین دو دیدار"),status);
  const evidence=box("stack");
  const spokenAgreement=recordedAgreement(session,visit);
  const finalVisit=visit.reviewVersion>=258 && v===active.sessions.length-1;
  if(finalVisit){
    const ending=id==="AD-09" && visit.kamranRevision===1 ? transferSummary(visit) :
      id==="AD-02"?arash258Ending(session,visit):"";
    result.push(heading("پایان دیدارهای ثبت‌شدهٔ "+active.title,3),
      p(ending || "در یادداشت پایانی ثبت کن که مراجع چه تغییری را گزارش کرد، چه چیزی هنوز دشوار بود و دربارهٔ ادامه یا بازگشت چه گفتید."));
  }
  if(spokenAgreement){
    status.value=spokenAgreement.status;status.disabled=true;
    reference.value=spokenAgreement.ref;reference.disabled=true;
    task.value=spokenAgreement.text;task.readOnly=true;
    result.push(p(spokenAgreement.status==="none"
      ?"در این دیدار توافق روشنی برای تمرین ثبت نشد. پیشنهاد یا موضوع باز را می‌توانی در یادداشتت بنویسی."
      :"قرار این دیدار از گفت‌وگوی ثبت‌شده می‌آید. برداشتت را در یادداشت بالینی بنویس.","hint"));
  }
  const immediate=immediateSupervision(slotFor(id,v),visit);
  const billing=recorded.length>0 && !visit.simulated && newVisitEdition>=259 && !(visit.reviewVersion>=267 && adultAdministrativeVisit(session,visit));
  const roomBill=billing && newVisitEdition<265;
  const cost=el("input"),receiptPreview=el("p","","muted");
  if(roomBill){
    cost.inputMode="numeric";cost.value=String(visit.draftCost ?? suggestedSessionCost);
    const costLabel=el("label","هزینهٔ ملزومات این جلسه (اعتبار بازی) ");costLabel.append(cost);
    result.push(box("book",heading("صورت‌حساب این دیدار",3),p("هزینهٔ پیشنهادی ۱۰ اعتبار است. اگر هزینه‌ای نداشتی صفر بزن یا مبلغ این دیدار را بنویس."),costLabel,receiptPreview));
  }
  const finish=button(immediate?"ثبت جلسه و دیدار با دکتر شعبانی":"ثبت جلسه و بازگشت به تقویم",()=>{
    if(finish.disabled || !canOpen(id,v))return;
    editVisit(st=>{
      if(st.complete || st.cursor!==session.turns.length || selections(session,st).length!==session.turns.length || (recorded.length && !st.note?.trim()))return;
      const agreement=recordedAgreement(session,st);
      st.homework=agreement || {status:status.value,ref:status.value==="none"?"":reference.value,text:status.value==="agreed"?task.value.trim():""};
      st.clinicalEntries=clinicalEntries(session,st);
      if(st.reviewVersion>=267){
        const evidence=childPilotRecord(session.id,st) || couplesPilotRecord(session,st) || coursePilotRecord(session,st);
        if(evidence)st.pilotDisposition267=evidence;
        if(adultAdministrativeVisit(session,st))st.administrativeOnly267=true;
      }
      if(billing){
        const charge=roomBill?credits(cost.value):(credits(st.draftCost) ?? suggestedSessionCost);
        if(charge===null)return;
        st.finance=sessionReceipt(charge);delete st.draftCost;
      }
      st.complete=true;
      if(session.id==="AD-09-S02" && st.kamranRevision===1)st.kamranRecord=kamranRecord(st);
    });
    if(files[id].visits[v].complete){
      if(immediate)go("learn",{id,v});else desk();
    }
  },"primary");
  function update(save){
    const reason=status.value,chosen=recorded.find(r=>r.turn.id===reference.value);
    referenceLabel.hidden=reason==="none";taskLabel.hidden=reason!=="agreed";
    evidence.replaceChildren();
    if(chosen && reason!=="none")evidence.append(...historyOfTurn(chosen.turn,chosen.picked,visit));
    finish.disabled=(noteInput.required && !noteInput.value.trim()) || (reason!=="none" && (!chosen || (reason==="agreed" && !task.value.trim())));
    if(roomBill){
      const charge=credits(cost.value);
      if(charge===null)finish.disabled=true;
      receiptPreview.textContent=charge===null?"هزینه را به صورت عدد صحیح و مثبت یا صفر وارد کن.":"دریافتی ۱۰۰ · سهم مرکز ۵۰ · سهم تو ۵۰ · خالص این دیدار "+fa(50-charge)+" اعتبار";
    }
    if(save)editVisit(st=>{st.homework={status:reason,ref:reason==="none"?"":reference.value,text:reason==="agreed"?task.value:""};});
  }
  noteInput.addEventListener("input",()=>update(false));
  if(roomBill)cost.addEventListener("input",()=>{editVisit(st=>{st.draftCost=cost.value;});update(false);});
  status.addEventListener("change",()=>update(true));reference.addEventListener("change",()=>update(true));task.addEventListener("input",()=>update(true));
  update(false);form.append(statusLabel,referenceLabel,evidence,taskLabel);
  if(finalVisit && spokenAgreement?.status==="none")form.hidden=true;
  result.push(form,finish);return result;
}
function outcomeCard(){
  const out=outcome(active,files[active.id]),panel=box("card",badge("جمع‌بندی همه جلسه‌های ثبت‌شده"),heading(out.title),p(out.text));
  const disposition=rayanDisposition264(active,files[active.id]);
  if(disposition)panel.append(quote("تصمیم مریم و رایان دربارهٔ ادامه",disposition));
  const last=active.sessions.length-1, final=files[active.id].visits[last];
  if(final?.complete && active.id==="AD-02"){
    const ending=arash258Ending(active.sessions[last],final);
    if(ending)panel.append(quote("روایت آرش و تصمیم پایان دوره",ending));
  }
  if(out.rows.length)panel.append(details("شاهد از پرونده",...out.rows.map(({turn,picked})=>{
    const index=active.sessions.findIndex(s=>s.turns.some(src=>src.id===turn.id));
    return box("event",badge(turn.id),...historyOfTurn(turn,picked,files[active.id].visits[index]));
  })));
  return panel;
}
const quality={optimal:"همسو با هدف نوبت",partial:"پاسخ نیازمند تکمیل",pitfall:"دام رایج در این نوبت",harmful:"نیازمند بازبینی جدی"};
function feedbackRow(turn,picked,i,visit){
  const best=turn.options.find(o=>o.quality==="optimal" && !o.pendingClinicalReview),items=[];
  if(turn.client)items.push(quote(turn.cueLabel || sceneSpeaker(turn.client),turn.client));
  items.push(...historyOfTurn(turn,picked,visit));
  if(picked.repairFeedback && visit.repairs?.[turn.id]===picked.id)items.push(p(picked.repairFeedback));
  if(picked.pendingClinicalReview)items.push(p(picked.safetyNotice || "این موقعیت برای ارزیابی بالینی علامت‌گذاری شده است.","hint"));
  else if(quality[picked.quality])items.push(p("ارزیابی این انتخاب در سناریو: "+quality[picked.quality],"subtle"));
  else items.push(p("برای انتخاب تو در این بخش نمرهٔ بالینی تعیین نشده است. پاسخ مراجع را کنار راه‌های دیگر ادامهٔ گفت‌وگو بخوان.","muted"));
  if(picked.feedback)items.push(box("block",heading("دلیل بازخورد این انتخاب",3),p(picked.feedback)));
  if(picked.nextGoal)items.push(quote("در پیگیری بعد چه کاری می‌توانی بکنی؟",picked.nextGoal));
  if(picked.reviewAlternative)items.push(quote("یک راه دیگر برای ادامهٔ گفت‌وگو",picked.reviewAlternative));
  else if(best && picked.id!==best.id)items.push(quote("یک پاسخ جایگزین برای مقایسه",best.text));
  else if(!best){
    const other=turn.options.find(o=>o.id!==picked.id);
    if(other)items.push(details("مقایسه با یک تصمیم دیگر در همین موقعیت",p(other.text),other.reply?p(other.reply,"quote response"):p("واکنشی برای این گزینه ثبت نشده است.")));
  }
  const editorialKey=/گزینه\s*‌?[ٔ‌ی]?\s*(?:[ABCD]\b|الف)|\|[^\n]*\||\b[a-z]+_[a-z_]+\b/iu;
  const showGeneral=turn.feedback && !picked.reviewAlternative &&
    (!(visit.reviewVersion>=265) || (!picked.feedback && !editorialKey.test(turn.feedback)));
  if(showGeneral)items.push(details("توضیح آموزشی این موقعیت",p(turn.feedback,"quote")));
  if(!picked.feedback && !showGeneral)items.push(p("دلیل آموزشی جداگانه‌ای برای این انتخاب ثبت نشده است. پاسخ مراجع و راه جایگزین را با هم مرور کن.","subtle muted"));
  if(turn.source)items.push(el("small",(turn.adapted?"اقتباس برای پیگیری مشروط · ":"ارجاع متن · ")+turn.source,"muted"));
  return box("review-evidence",badge("تصمیم "+fa(i+1)),...items);
}
function learn(){
  const {id,v}=page,visit=files[id].visits[v],s=sessionForVisit(active.sessions[v],visit),week=slotFor(id,v).week;
  const chronological=selections(s,visit).map((row,i)=>({...row,i}));
  const {flagged,rows}=supervisionChoices(chronological,needsReview);
  const required=flagged.length?flagged:rows.slice(0,1);
  const unreadRequired=state=>state.supervisionReviewed?[]:required.filter(row=>state.supervisionRead?.[row.turn.id]!==row.picked.id);
  const unread=unreadRequired(visit);
  const nextUnread=unread.length?rows.indexOf(unread[0]):rows.length-1;
  const weekly=page.weekReview?slots.filter(slot=>slot.week===week && files[slot.caseId].visits[slot.v]?.complete):[slotFor(id,v)];
  const index=weekly.findIndex(slot=>slot.caseId===id && slot.v===v);
  const step=(page.reviewStep==="plan" && !unread.length) || !rows.length?"plan":"decisions";
  const requested=Number.isInteger(page.reviewCursor)?page.reviewCursor:unread.length?nextUnread:0;
  const cursor=Math.max(0,Math.min(requested,rows.length-1));
  const navigate=(reviewStep,reviewCursor=cursor)=>go("learn",{id,v,weekReview:!!page.weekReview,reviewStep,reviewCursor});
  const backToSupervision=()=>go("desk",{tab:"learn"});
  const shell=box("clinic-screen supervision-screen",clinicHeader("دفتر دکتر شعبانی",active.title,
    "سوپرویژن "+weekLabel(week)+" · "+shortSession(s)+(weekly.length>1?" · پرونده "+fa(index+1)+" از "+fa(weekly.length):""),"جلسات سوپرویژن",backToSupervision));
  const review=box("dialogue supervisor-review");
  let guidance;
  if(step==="decisions"){
    const {turn,picked,i}=rows[cursor];
    function acknowledge(reviewStep,reviewCursor){
      if(unread.some(row=>row.turn.id===turn.id))editVisit(st=>{(st.supervisionRead??={})[turn.id]=picked.id;});
      navigate(reviewStep,reviewCursor);
    }
    const alternative=turn.options.find(option=>option.quality==="optimal" && !option.pendingClinicalReview && option.id!==picked.id);
    if(picked.feedback)guidance=picked.feedback;
    else if(needsReview(rows[cursor]) && alternative)
      guidance="به واکنش بعد از انتخابت برگرد. در این موقعیت می‌توانستی این‌طور ادامه بدهی: «"+alternative.text+"»";
    else guidance="برای مرور این تصمیم، از همان چیزی شروع کنیم که در اتاق اتفاق افتاد. کدام بخش از پاسخ تو به دغدغهٔ مطرح‌شده مربوط بود؟";
    const isUndecided=!needsReview(rows[cursor]) && (!picked.quality || picked.pendingClinicalReview);
    review.append(heading(needsReview(rows[cursor])?"تصمیم نیازمند مرور":isUndecided?"بررسی انتخاب بدون نمرهٔ قطعی":"مرور تصمیم ثبت‌شده"),
      meta("انتخاب "+fa(cursor+1)+" از "+fa(rows.length)),feedbackRow(turn,picked,i,visit));
    if(visit.reviewVersion>=258){
      const label=el("label","","block"),select=el("select");
      label.append(el("strong","انتخاب‌های تو در این جلسه"),select);
      for(const [position,row] of rows.entries()){
        const status=needsReview(row)?"نیازمند مرور":(!row.picked.quality || row.picked.pendingClinicalReview)?"بدون نمرهٔ قطعی":"مرور اختیاری";
        const option=el("option","بخش "+fa(row.i+1)+" · "+status+" · "+row.picked.text.slice(0,52));
        option.value=String(position);option.selected=position===cursor;select.append(option);
      }
      select.onchange=()=>navigate("decisions",Number(select.value));review.prepend(label);
    }
    const otherUnread=unread.find(row=>row.turn.id!==turn.id);
    review.append(box("stage-actions",
      button("انتخاب قبلی",()=>navigate("decisions",cursor-1),"",cursor===0),
      button(cursor+1<rows.length?"انتخاب بعدی":otherUnread?"بازگشت به انتخاب مرور‌نشده":"برنامه و یادداشت پرونده",()=>{
        if(cursor+1<rows.length)acknowledge("decisions",cursor+1);
        else if(otherUnread)acknowledge("decisions",rows.indexOf(otherUnread));
        else acknowledge("plan");
      },"primary")));
    if(cursor+1<rows.length && unread.every(row=>row.turn.id===turn.id))
      review.append(button("رفتن به برنامهٔ این پرونده",()=>acknowledge("plan"),"quiet"));
    else if(unread.length>1)review.append(p("پس از مرور "+fa(unread.length)+" تصمیم باقی‌مانده، برنامهٔ این پرونده باز می‌شود.","muted"));
  }else{
    guidance=visit.homework?.text?"برای دیدار بعد، ببینیم قرار «"+visit.homework.text+"» برای مراجع چطور پیش رفته. کدام بخشِ تجربه‌اش را می‌خواهی اول بشنوی؟":
      "در این دیدار چه چیزی از تجربهٔ مراجع روشن شد؟ یک پرسش یا یک نکته بنویس که می‌خواهی در پیگیری این پرونده به آن برگردی.";
    const finalVisit=v===active.sessions.length-1;
    if(s.safetyHandoff261)guidance="گفتهٔ سپیده دربارهٔ سارا و پارسا را جدا مرور کنیم. از هر کودک چه می‌دانیم، کدام اطلاعات هنوز به ما نرسیده و چه کسی پیگیری فوری را تحویل گرفته است؟";
    if(s.safetyHandoff261 && visit.reviewVersion>=267)guidance=couplesPilotSafetyGuidance;
    if(finalVisit)guidance="از شواهد همین پرونده بگو. کدام تغییر را خود مراجع گزارش کرد، چه موضوعی باز ماند و دربارهٔ ادامه یا بازگشت چه قراری ثبت شد؟";
    if(s.id==="AD-09-S02" && visit.kamranRevision===1)guidance=kamranFeedback(visit);
    review.append(heading((finalVisit?"جمع‌بندی پروندهٔ ":"برنامهٔ پیگیری ")+active.title));
    const priorMonth=monthlyEnabled() && officeState().monthlyReviews?.[monthOfWeek(week)-1];
    if(priorMonth?.completed)review.append(details("قرار ماه قبل با دکتر شعبانی",p(priorMonth.plan),p(priorMonth.when),
      p("اگر در همین دیدار فرصتی برای این هدف پیش آمد، نمونه‌اش را در یادداشت رشد خودت بنویس.")));
    if(visit.reviewVersion>=265 && visit.priorities?.length){
      review.append(details("برای این دیدار چه برنامه‌ای داشتی؟",...visit.priorities.map(label=>p(label)),
        p("در یادداشت سوپرویژن بنویس کدام موضوع را با مراجع بررسی کردی و کدام برای پیگیری ماند.")));
    }else if(visit.priorityLinks?.length){
      const checked=visit.priorityLinks.filter(plan=>chronological.some(row=>row.turn.id===plan.turnId));
      if(checked.length)review.append(details("اولویت‌های تو که در جلسه مطرح شدند",...checked.map(plan=>p(planLabel(s,visit,plan.label)))));
    }
    const consultation=visit.supervisionReviewed ? visit.supervisionConsultation : files[id].consultation?.text;
    if(consultation)review.append(quote("درخواست مشورت درمانگر",consultation));
    if(!rows.length)review.append(p("در این نوبت انتخاب درمانگر ثبت نشده است.","hint"));
    const entries=clinicalEntries(s,visit);
    if(entries.length)review.append(chartEvidence(entries));
    if(v>0 && visit.intervalSeen){
      const report=intervalReport(s,visit);
      const parts=[p(report.client)];
      if(visit.intervalAnswered && report.therapist)parts.push(quote("بازتاب ثبت‌شده",report.therapist));
      if(report.source && s.homeworkReview?.feedback)parts.push(p(s.homeworkReview.feedback));
      review.append(details("پیگیری قرار جلسهٔ قبلی",...parts));
    }
    const goals=supervisionGoals264(chronological,visit);
    const suggested=goals.find(g=>chronological.some(row=>row.turn.id===g.turnId && needsReview(row))) || goals[0];
    const focusToShow=Object.hasOwn(visit,"supervisionFocus264")?visit.supervisionFocus264:suggested;
    if(goals.length){
      const label=el("label","","block"), select=el("select");
      label.append(el("strong","کدام تصمیم را در دیدار بعد پیگیری می‌کنی؟"),select);
      const blank=el("option","خودم در یادداشت سوپرویژن می‌نویسم");blank.value="";select.append(blank);
      for(const goal of goals){
        const option=el("option",goal.goal);option.value=goal.turnId;
        if(focusToShow?.turnId===goal.turnId && focusToShow.choiceId===goal.choiceId)option.selected=true;
        select.append(option);
      }
      const chosen=box("block");
      function showFocus(){
        const focus=goals.find(g=>g.turnId===select.value);
        chosen.replaceChildren(...(focus?[quote("انتخاب ثبت‌شدهٔ تو",focus.choice),p(focus.goal)]:[]));
      }
      select.onchange=()=>{editVisit(st=>{st.supervisionFocus264=goals.find(g=>g.turnId===select.value) || null;});showFocus();};
      showFocus();review.append(label,chosen);
    }
    review.append(details("یادداشت بالینی این جلسه",visitNote(id,v,"note","یادداشت جلسه")),
      visitNote(id,v,"supervisionNote","راهنمایی دکتر شعبانی برای این پرونده"),
      visitNote(id,v,"growthNote","در گفت‌وگوی بعدی چه تغییری در کارم می‌دهم؟"));
    if(visit.revisions?.length)review.append(previousVersions(visit));
    if(currentVisit(files[id])===active.sessions.length)review.append(outcomeCard());
    const next=page.weekReview && week===byWeek()
      ? weekly.find(slot=>(slot.caseId!==id || slot.v!==v) && !files[slot.caseId].visits[slot.v].supervisionReviewed)
      : weekly[index+1];
    if(rows.length)review.append(button("بازگشت به مرور تصمیم‌ها",()=>navigate("decisions"),"quiet"));
    review.append(button(next?"ثبت مرور و رفتن به "+caseSummary(next.caseId).title:"ثبت مرور و بازگشت به تقویم",()=>{
      if(!supervisionOpen(slotFor(id,v))){desk();return;}
      if(unreadRequired(files[id].visits[v]).length){navigate("decisions");return;}
      editVisit(st=>{
        if(!st.supervisionReviewed)st.supervisionConsultation=files[id].consultation?.text || "";
        if(suggested && !Object.hasOwn(st,"supervisionFocus264"))st.supervisionFocus264=suggested;
        st.supervisionReviewed=true;
      });
      if(next)go("learn",{id:next.caseId,v:next.v,weekReview:true});
      else{
        const monthly=pendingMonth();
        if(monthly && !visit.supervisionReviewed)openMonth(monthly.month);else desk();
      }
    },"primary"));
  }
  if(s.gaps?.length)review.append(p("بعضی بخش‌های گفت‌وگوی این نوبت هنوز در منبع کامل نشده‌اند.","subtle"));
  shell.append(box("clinical-layout",roomFigure({label:"دکتر شعبانی",text:guidance},true),review));
  return shell;
}
async function render(focus=false){
  const token=++revision;
  if(newVisitEdition>=261 && scheduledSlots){
    const first=files["CP-25"]?.visits?.[0];
    if(first && !first.complete && !first.simulated && !(first.reviewVersion>=261) && !first.safetyHandoff261){
      change("CP-25",file=>resumeSafety261(file.visits[0]));
    }
    slots=pilotSchedule();
  }
  app.setAttribute("aria-busy","true");
  try{
    let output;
    if(page?.screen==="desk" && Number.isInteger(page.monthly) && monthlyEnabled()){
      const open=pendingMonth()?.month===page.monthly || officeState().monthlyReviews?.[page.monthly]?.completed || canBackfillMonthly(slots,files,officeState(),page.monthly);
      if(!open){desk();return;}
      output=await monthEnd(page.monthly);
    }else if(!page || page.screen==="desk")output=dashboard();
    else{
      const c=caseSummary(page.id),v=page.v;
      if(!c || !Number.isInteger(v) || v<0 || v>=c.sessionCount ||
        (page.screen==="file" && !introduced(c,byWeek() || Infinity))){go("desk");return;}
      const data=await load(c);if(token!==revision)return;active=data;
      const visit=files[c.id].visits[v];
      if(page.screen==="learn" && visit?.complete){
        if(!supervisionOpen(slotFor(c.id,v))){go("desk",{tab:"learn"});return;}
        output=learn();
      }
      else if(page.screen==="room" && visit?.started && !visit.complete && canOpen(c.id,v)){
        if(c.id==="AD-09" && visit.reviewVersion>=268 && !visit.kamranRevision){
          editVisit(st=>{
            st.kamranOriginal={...st.picks};
            st.kamranRevision=1;
          });
        }
        // A player may already have opened one of the three previously empty
        // sessions. Resume its new dialogue if no choices were ever recorded.
        if(data.id==="CP-17" && data.sessions[v].previousScript?.turns.length===0 && !(visit.reviewVersion>=245)){
          editVisit(saved=>{
            if(!saved.complete && !saved.cursor && !Object.keys(saved.picks || {}).length)saved.reviewVersion=245;
          });
        }
        output=inRoom();
      }
      else if(page.screen==="dossier" || page.screen==="file")output=dossier();
      else{go("desk");return;}
    }
    if(token!==revision)return;
    app.replaceChildren(output);
    if(casePreview){
      const info=p("بازبینی تک‌پرونده‌ای · سوابق پیش از جلسهٔ "+fa(reviewNumber)+" فرضی‌اند. "+
        (reviewer?"این بازبینی روی همین مرورگر ذخیره می‌شود. ":"تغییرات این بازبینی فقط در همین زبانه ذخیره می‌شوند."),"hint");
      if(reviewer){
        const back=el("a","بازگشت به تقویم اصلی");
        back.href="?track="+track+"&preview=1&edition="+previewEdition+"&panel=calendar";info.append(back);
      }
      app.prepend(info);
    }
    app.setAttribute("aria-busy","false");
    if(focus){app.focus({preventScroll:true});window.scrollTo(0,0);}
  }catch{
    if(token!==revision)return;
    app.replaceChildren(box("card",heading("این بخش باز نشد"),p("پرونده و نوبت ذخیره‌شدهٔ شما محفوظ است."),button("تلاش دوباره",()=>render(true)),button("میز درمانگر",desk)));
    app.setAttribute("aria-busy","false");
  }
}
async function init(){
  try{
    [index,art,curriculum,admissions]=await Promise.all([
      fetchJson(new URL("index.json",base)),
      fetchJson(new URL("../campaign-art/manifest.json",location.href)).catch(()=>({})),
      fetchJson(new URL("./curriculum.json",location.href)),fetchJson(new URL("./admissions.json",location.href))
    ]);
    cases=index.cases.filter(c=>c.trackId===track).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
    if(!cases.length)throw new Error("index");
    if(reviewer && !casePreview && !params.has("panel")){
      let last;
      try{last=JSON.parse(storage.getItem(bookmarkKey));}catch{}
      const target=cases.find(c=>c.id===last?.id);
      if(target && Number.isSafeInteger(last.session) && last.session>0 && last.session<=target.sessionCount){
        const url=new URL(location.href);
        url.searchParams.set("case",target.id);url.searchParams.set("session",String(last.session));url.searchParams.set("resume","1");
        location.replace(url.href);return;
      }
    }
    let scheduleEdition=read("scheduleEdition",null);
    if(scheduleEdition===null){
      scheduleEdition=cases.some(c=>read(c.id,null)!==null)?248:newVisitEdition;
      write("scheduleEdition",scheduleEdition);
    }
    slots=calendar(cases,scheduleEdition);
    if(casePreview){
      const target=cases.find(c=>c.id===reviewCase && reviewNumber<=c.sessionCount);
      if(!target){
        const back=el("a","باز کردن پنل مسیر","button");back.href="?track="+track+"&preview=1";
        app.replaceChildren(box("card",heading("این پرونده یا شمارهٔ جلسه در این مسیر پیدا نشد."),back));
        app.setAttribute("aria-busy","false");return;
      }
      if(newVisitEdition>=261 && target.id==="CP-25" && reviewNumber>1 && !read(target.id,null)?.visits?.[reviewNumber-1]?.complete){
        const first=new URL(location.href);first.searchParams.set("session","1");
        const link=el("a","باز کردن دیدار نخست بهنام و سپیده","button");link.href=first.href;
        app.replaceChildren(box("card",heading("پیگیری ایمنی پیش از ادامهٔ دیدار مشترک"),p(newVisitEdition>=267?"پاسخ مسئول بعدی هنوز ثبت نشده است. در دیدار نخست می‌توانی گفته‌های سپیده و درخواست کمک را مرور کنی.":"برای این پیش‌نمایش مدرکی از نتیجهٔ بررسی ایمنی کودکان ثبت نشده است. می‌توانی دیدار نخست و تحویل گزارش به دکتر شعبانی را مرور کنی."),link));
        app.setAttribute("aria-busy","false");return;
      }
      cases=[target];slots=slots.filter(slot=>slot.caseId===target.id);
      const priorFile=read(target.id,null);
      const held=visitHold(target.id,reviewNumber-1,priorFile);
      if(held && !priorFile?.visits?.[reviewNumber-1]?.complete){
        const back=el("a","بازگشت به میز درمانگر","button");
        back.href="?track="+track+"&preview=1&edition="+newVisitEdition+(reviewer?"&panel=calendar":"");
        app.replaceChildren(box("card",heading("این نوبت در دسترس نیست"),p(held),back));
        app.setAttribute("aria-busy","false");return;
      }
      if(!read(target.id,null)){
        change(target.id,file=>{
          file.letterRead=true;
          for(let v=0;v<reviewNumber-1;v++){
            file.visits[v]={...makeVisit(null,v),complete:true,supervisionReviewed:true,
              simulated:true,note:"سابقهٔ فرضی برای بازبینی. انتخاب‌ها و گزارش بالینی این دیدار وارد نشده‌اند."};
          }
        });
      }
    }
    for(const c of cases)files[c.id]=read(c.id,emptyFile());
    scheduledSlots=slots;
    if(newVisitEdition>=261)slots=pilotSchedule();
    if(monthlyEnabled()){
      const office=officeState();
      if(!Number.isInteger(office.monthlyStart)){office.monthlyStart=firstMonthlyReview(slots,files);write("office",office);}
    }
    const nav=document.querySelector("#tracks");nav.replaceChildren();
    for(const t of index.tracks){
      const a=el("a",labels[t.id] || t.title),url=new URL(location.href);url.searchParams.set("track",t.id);
      if(t.id!==track){url.searchParams.delete("case");url.searchParams.delete("session");}
      a.href=url.href;
      if(t.id===track)a.setAttribute("aria-current","page");nav.append(a);
    }
    document.querySelectorAll(".brand,.return").forEach(a=>{a.href=scope==="standalone-preview"?"../index.html":"../index.html?desk=1";});
    const entry=new URL(location.href),panel=entry.searchParams.get("panel");
    page=read("view",casePreview?{screen:"dossier",id:reviewCase,v:reviewNumber-1}:{screen:"desk"});
    if(panel && deskTabs.some(([id])=>id===panel)){
      page={screen:"desk",tab:panel};write("view",page);
      entry.searchParams.delete("panel");history.replaceState(null,"",entry);
    }
    if(reviewer)reviewBackupPanel();
    await render();
    rememberReviewLocation();
  }catch{app.setAttribute("aria-busy","false");app.replaceChildren(box("card",heading("فهرست پرونده‌ها در دسترس نیست"),button("تلاش دوباره",init)));}
}
window.addEventListener("storage",event=>{
  if(!cases || !event.key?.startsWith(key))return;
  const id=event.key.slice(key.length);
  if(id==="office"){render();return;}
  if(!caseSummary(id))return;
  files[id]=read(id,emptyFile());render();
});
init();
