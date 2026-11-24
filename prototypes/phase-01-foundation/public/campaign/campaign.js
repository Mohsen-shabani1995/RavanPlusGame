import {PREFIX,fa,emptyFile,currentVisit,calendar,weekNow,available,ordered,makeVisit,prepareCase,playableTurn,selections,outcome,followups,matchesNiloufarPractice} from "./model.mjs";

const app=document.querySelector("#app");
const requested=new URL(location.href).searchParams.get("track");
const track=["adult","couples","child"].includes(requested)?requested:"adult";
const base=new URL("../campaign-data/",location.href);
const labels={adult:"فردی بزرگسال",couples:"زوج‌درمانی",child:"کودک و نوجوان"};
const mainChapters=12;
function periodLabel(period,withCount=false){
  if(period<=mainChapters)return "فصل "+fa(period)+(withCount?" از "+fa(mainChapters):"");
  if(period<=Math.max(...cases.map(c=>c.chapter || 1)))return "ادامهٔ مسیر · بخش "+fa(period-mainChapters);
  return "پیگیری پرونده‌های باز پس از پایان مسیر";
}
let profile;
try{profile=JSON.parse(localStorage.getItem("ravanplus-phase-01-prototype"))?.state;}catch{}
const scope=profile?.readinessCompleted && profile.campaignProfileId ? profile.campaignProfileId:"standalone-preview";
const key=PREFIX+":"+scope+":"+track+":";
const first=scope!=="standalone-preview" ? profile.resumeDraft?.fullName?.trim().split(/\s+/)[0]:"";
const files={}, memory=new Map(), cache=new Map();
let index,cases,slots,art={}, page,active,revision=0;
function warn(){const alert=document.querySelector("#save-alert");alert.hidden=false;alert.textContent="ذخیره در مرورگر ممکن نشد. این تغییرها فقط تا وقتی این صفحه باز است نگه داشته می‌شوند.";}
function read(id,fallback){
  if(memory.has(id)) return memory.get(id);
  try{return JSON.parse(localStorage.getItem(key+id)) ?? fallback;}catch{warn();return fallback;}
}
function write(id,value){
  try{localStorage.setItem(key+id,JSON.stringify(value));memory.delete(id);}
  catch{memory.set(id,value);warn();}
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
function byWeek(){return weekNow(slots,files);}
function canOpen(id,v){return available(slotFor(id,v),byWeek(),files);}
async function fetchJson(url){const resp=await fetch(url);if(!resp.ok)throw new Error("load "+resp.status);return resp.json();}
async function load(c){
  if(!cache.has(c.id)){
    const promise=fetchJson(new URL(c.path,base)).then(data=>{
      if(data.id!==c.id || data.trackId!==track || !Array.isArray(data.sessions))throw new Error("case");
      return prepareCase(data);
    }).catch(err=>{cache.delete(c.id);throw err;});
    cache.set(c.id,promise);
  }
  return cache.get(c.id);
}
function chartCard(c,v,ready){
  const visit=files[c.id].visits[v],slot=slotFor(c.id,v);
  const title=visit?.complete?"بازخوانی جلسه":visit?.started?"ادامه جلسه":"مرور پرونده";
  return box("case-row",box("block",heading(c.title,3),el("small","جلسه "+fa(v+1)+" · "+weekLabel(slot.week))),
    button(ready || visit?.complete ? title:"نوبت آینده",()=>go("dossier",{id:c.id,v}),ready?"primary":"",!ready&&!visit?.complete));
}
function diaryEntry(c,v){return chartCard(c,v,canOpen(c.id,v));}
function dashboard(){
  const week=byWeek(),wk=week || slots.at(-1)?.week || 1;
  const chapter=Math.ceil(wk/4);
  const lastGroup=Math.max(mainChapters,...cases.map(c=>c.chapter || 1));
  const view=page.tab || "calendar";
  const hero=box("hero",box("hero-copy",badge("مسیر "+labels[track]),heading(first?"میز درمانگر "+first:"میز درمانگر",1),
    p(week?"برنامه نوبت‌ها و پرونده‌های این هفته":"مرور نهایی مسیر و پرونده‌های تکمیل‌شده"),
    meta(weekLabel(wk),periodLabel(chapter,true),fa(countVisits())+" جلسه ثبت‌شده")),
    photo("../visuals/orientation-player-room-v1.png","اتاق کار درمانگر در مرکز روان‌پلاس"));
  const tabs=box("tabs");
  for(const [t,label] of [["calendar","تقویم"],["files","پرونده‌های من"],["messages","پیام‌ها"],["learn","سوپرویژن"],["chapters","فصل‌ها"]]){
    const b=button(label,()=>go("desk",{tab:t}));b.setAttribute("aria-pressed",String(view===t));tabs.append(b);
  }
  const section=box("card");
  const current=slots.filter(s=>s.week===week && canOpen(s.caseId,s.v));
  if(view==="calendar"){
    section.append(heading("نوبت‌های این هفته"));
    if(!current.length)section.append(p("نوبت دیگری در این مسیر باقی نمانده است."));
    current.forEach(s=>section.append(diaryEntry(caseSummary(s.caseId),s.v)));
    const future=slots.filter(s=>s.week>wk).slice(0,3);
    if(future.length)section.append(details("نوبت‌های پیش رو",...future.map(s=>diaryEntry(caseSummary(s.caseId),s.v))));
  }else if(view==="files"){
    section.append(heading("پرونده‌های ارجاع‌شده"));
    const reached=cases.filter(c=>slotFor(c.id,0)?.week<=wk);
    reached.forEach(c=>{const v=Math.min(currentVisit(files[c.id]),c.sessionCount-1);
      section.append(box("case-row",box("block",heading(c.title,3),el("small",fa(currentVisit(files[c.id]))+" جلسه ثبت‌شده")),
        button("باز کردن پرونده",()=>go("file",{id:c.id,v}))));});
  }else if(view==="messages"){
    section.append(heading("پیام‌های پذیرش و سوپروایزر"));
    for(const s of current)section.append(box("event",badge("پذیرش · "+weekLabel(s.week)),p("پرونده "+caseSummary(s.caseId).title+" برای جلسه "+fa(s.v+1)+" در تقویم شماست.")));
    if(countVisits())section.append(box("event",badge("دکتر شعبانی"),p("می‌توانید انتخاب و واکنش هر جلسه ثبت‌شده را در سوپرویژن مرور کنید."),button("ورود به سوپرویژن",()=>go("desk",{tab:"learn"}))));
    if(!current.length&&!countVisits())section.append(p("پیام تازه‌ای ندارید."));
  }else if(view==="learn"){
    section.append(heading("مرور تصمیم‌های درمانگر"));
    const completed=slots.filter(s=>files[s.caseId]?.visits[s.v]?.complete);
    if(!completed.length)section.append(p("پس از ثبت نخستین جلسه، بازخورد همان گفت‌وگو اینجا باز می‌شود."));
    completed.reverse().forEach(s=>section.append(box("case-row",p(caseSummary(s.caseId).title+" · جلسه "+fa(s.v+1)),
      button("مرور با دکتر شعبانی",()=>go("learn",{id:s.caseId,v:s.v})))));
  }else{
    section.append(heading("فصل‌های مسیر"));
    for(let ch=1;ch<=lastGroup;ch++){
      const batch=cases.filter(c=>c.chapter===ch);
      section.append(details(periodLabel(ch)+" · "+(ch===chapter?"در حال انجام":ch<chapter?"گذشته":"پیش رو"),
        ...batch.map(c=>p(c.title,"event")),!batch.length?p("پیگیری پرونده‌های قبلی و مرور مسیر."):p(fa(batch.length)+" پرونده ورودی","muted")));
    }
    if(chapter>lastGroup)section.append(p(periodLabel(chapter),"event"));
  }
  const side=box("side",badge("دفتر کلینیک"),heading("برنامه مسیر"),p(fa(cases.length)+" پرونده · "+fa(mainChapters)+" فصل"+(lastGroup>mainChapters?" · "+fa(lastGroup-mainChapters)+" بخش تکمیلی":"")),
    p("زمان هر جلسه در داستان ۴۵ دقیقه است. پیش از ورود، پرونده و دو اولویت امروز را مرور کنید.","subtle"),
    details("درباره زمان‌بندی",p("تقویم مرور برای بازی، در هر فصل چهار هفته دارد. ارجاع‌ها به‌تدریج باز می‌شوند. شماره هفته یا فصل ذکرشده در عنوان سند، زمان‌بندی نویسنده همان پرونده است.")));
  if(week===null)side.append(p("جلسه‌های در دسترس این مسیر پایان یافت. سابقه هر پرونده و یادداشت‌ها در همین مرورگر برای ادامه محفوظ است.","hint"),button("پرونده‌های من",()=>go("desk",{tab:"files"})));
  return box("stack",hero,tabs,box("columns",section,side));
}
const priorities={
  adult:["شنیدن روایت مراجع","روشن کردن هدف مشترک","مرور کارکرد روزمره","پیگیری ابهام جلسه قبل","توجه به احساس امنیت و اختیار"],
  couples:["شنیدن روایت فرد حاضر","توجه به امنیت و مرزهای گفتگو","روشن کردن خواسته هر نفر","پیگیری الگوی تعامل","مرور توافق قبلی"],
  child:["شناخت دیدگاه مراجع یا مراقب","روشن کردن افراد حاضر و رضایت","توجه به زبان متناسب با سن","مرور تجربه در خانه یا مدرسه","پیگیری ابهام جلسه قبل"]
}[track];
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
    box("event",badge(item.field==="supervisionNote"?"یادداشت سوپرویژن":"یادداشت جلسه"),p(item.text))));
}
function historyCards(){
  const f=files[active.id], history=active.sessions.flatMap((s,v)=>{
    const visit=f.visits[v];if(!visit?.complete)return [];
    return [details(shortSession(s)+" · "+s.title,
      visitNote(active.id,v,"note","یادداشت جلسه"),visitNote(active.id,v,"supervisionNote","یادداشت سوپرویژن برای این جلسه"),
      ...(visit.revisions?.length?[previousVersions(visit)]:[]),
      p("قرار بین دو جلسه: "+(visit.homework.text || "ثبت نشده")),
      button("دیدن گفت‌وگو و بازخورد",()=>go("learn",{id:active.id,v})))];
  });
  return history.length ? history : [p("هنوز جلسه پیشینی ثبت نشده است.","muted")];
}
function dossier(){
  const {id,v}=page,s=active.sessions[v],file=files[id],exists=file.visits[v];
  const shell=box("stack",summaryHead(active.title,"پرونده درمانگر · "+labels[track],button("میز درمانگر",desk)));
  const past=box("card",heading("سابقه و یادداشت‌ها"),...historyCards(),caseJournal());
  if(page.screen==="file" || exists?.complete){
    if(canOpen(id,v))shell.append(button("مرور برای نوبت پیش رو",()=>go("dossier",{id,v}),"primary"));
    else if(exists?.complete)shell.append(button("سوپرویژن این جلسه",()=>go("learn",{id,v}),"primary"));
    if(currentVisit(file)===active.sessions.length)shell.append(outcomeCard());
    shell.append(past);return shell;
  }
  if(!canOpen(id,v))return box("card",p("این نوبت هنوز در تقویم باز نشده است."),button("میز درمانگر",desk));
  if(!exists)change(id,f=>{f.visits[v]=makeVisit(f.visits[v-1],randomSeed());});
  const visit=file.visits[v] || files[id].visits[v];
  const lead=box("card",badge(weekLabel(slotFor(id,v).week)+" · ۴۵ دقیقه"),heading(s.title),
    p("پیش از ورود، دو موضوعی را که امروز می‌خواهید دنبال کنید مشخص کنید."));
  if(v>0){const prev=files[id].visits[v-1];lead.append(box("quote",badge("از جلسه قبل"),p(prev.note || "یادداشتی نوشته نشده است."),p("قرار قبلی: "+(prev.homework?.text || "تمرینی ثبت نشده است."))));}
  const checklist=box("checks"),start=button(visit.started?"ادامه جلسه":"ورود به اتاق جلسه",()=>{
    if(!canOpen(id,v) || files[id].visits[v].priorities.length!==2)return;
    editVisit(stored=>{stored.started=true;});go("room",{id,v});
  },"primary",visit.priorities.length!==2);
  function syncChecks(){
    const chosen=files[id].visits[v].priorities;
    for(const input of checklist.querySelectorAll("input")){input.checked=chosen.includes(input.value);input.disabled=visit.started || (!input.checked && chosen.length>=2);}
    start.disabled=chosen.length!==2;
  }
  priorities.forEach(priority=>{const label=el("label"),input=el("input");input.type="checkbox";input.value=priority;
    input.addEventListener("change",()=>{editVisit(st=>{if(st.started)return;st.priorities=Array.from(checklist.querySelectorAll("input:checked"),e=>e.value).slice(0,2);});syncChecks();});
    label.append(input,el("span",priority));checklist.append(label);});
  syncChecks();lead.append(checklist,start);shell.append(box("columns",lead,past));return shell;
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
function roomFigure(){
  const specific=art.cases?.[active.id],fallback=fallbackRooms[active.id];
  const f=el("figure","","card room-visual");
  const description=specific||fallback?"نمای پرونده "+active.title:"نمای اتاق گفتگو";
  let scene;
  if(active.id==="AD-02" && specific?.includes("arash-session-states")){
    scene=el("div","","arash-scene"+(page.v?" later":""));
    scene.setAttribute("role","img");scene.setAttribute("aria-label",description);
  }else{
    scene=picture(specific || (fallback?null:art.room),"../visuals/"+(fallback || "orientation-player-room-v1.png"),description);
  }
  f.append(scene,
    el("figcaption",description));return f;
}
function quote(label,text,cls=""){
  return box("quote "+cls,badge(label),p(text));
}
function historyOfTurn(turn,picked){
  const parts=[quote(picked.choiceKind==="action"?"اقدام انتخابی شما":"انتخاب شما",picked.text)];
  if(picked.reply)parts.push(quote(picked.replyKind==="observation"?"واکنش یا پیامد مشاهده‌شده":"پاسخ مراجع",picked.reply,"response"));
  else parts.push(p("پاسخ مشخصی برای این انتخاب در متن ثبت نشده است.","hint"));
  return parts;
}
function intervalReport(s,visit){
  const branchKey={done:"completed",barrier:"not_done",partial:"partial",declined:"declined",unknown:"unknown"}[visit.interval];
  if(s.id==="AD-01-S03" && Object.hasOwn(visit,"priorEvidence") && !matchesNiloufarPractice(visit))
    return {client:visit.interval==="declined"?"این فاصله تصمیم گرفتم تمرین توافق‌شده رو انجام ندم.":followups[visit.interval] || followups.unknown};
  const original=branchKey && s.homeworkReview?.branches?.[branchKey];
  if(!original)return {client:visit.interval==="declined" && visit.priorEvidence ? "این فاصله تصمیم گرفتم تمرین توافق‌شده رو انجام ندم." : followups[visit.interval] || followups.unknown};
  return {...original,source:original.source || s.homeworkReview.source};
}
function inRoom(){
  const {id,v}=page,session=active.sessions[v],visit=files[id].visits[v],n=session.turns.length;
  const shell=box("stack",summaryHead(active.title,shortSession(session)+" · اتاق درمان",button("مکث و بازگشت به میز",desk)));
  const cursor=Math.min(visit.cursor,n), minute=n?Math.round(45*cursor/n):0;
  const meter=el("progress");meter.max=45;meter.value=minute;meter.setAttribute("aria-label","دقایق سپری‌شده جلسه");
  const dialogue=box("dialogue",meta("دقیقه "+fa(minute)+" از ۴۵",cursor<n?"نوبت "+fa(cursor+1)+" از "+fa(n):"ثبت پایان جلسه"),meter);
  if(v>0 && !visit.intervalSeen){
    const prev=files[id].visits[v-1], report=intervalReport(session,visit);
    dialogue.append(heading("از دیدار قبلی تا امروز"),
      p("قرار ثبت‌شده در پرونده: "+(prev.homework?.text || (prev.homework?.status==="declined"?"مراجع تمرین را نپذیرفت.":"تمرینی ثبت نشده است."))),
      quote(visit.interval==="none"?"سابقه قرار قبلی":"گزارش مراجع در این صحنه",report.client));
    if(report.therapist){
      dialogue.append(button("پاسخ به گزارش مراجع",()=>{editVisit(st=>{st.intervalAnswered=true;});render();},"",visit.intervalAnswered));
      if(visit.intervalAnswered)dialogue.append(quote("بازتاب درمانگر",report.therapist));
    }
    dialogue.append(button("ادامه گفت‌وگو",()=>{editVisit(st=>{st.intervalSeen=true;});render(true);},"primary",!!report.therapist&&!visit.intervalAnswered));
  }else if(cursor<n){
    const source=session.turns[cursor],turn=playableTurn(source,visit);
    const picked=turn.options.find(o=>o.id===visit.picks[turn.id]);
    dialogue.append(heading(turn.title || "گفت‌وگو",2));
    if(turn.direction)dialogue.append(p(turn.direction,"subtle muted"));
    if(turn.client)dialogue.append(quote("در اتاق گفتگو",turn.client));
    if(!turn.client && !turn.direction)dialogue.append(p("اکنون نوبت تصمیم درمانگر است.","muted"));
    if(picked){
      dialogue.append(...historyOfTurn(turn,picked),button(cursor+1===n?"رفتن به جمع‌بندی جلسه":"نوبت بعد",()=>{
        editVisit(st=>{if(st.cursor===cursor && st.picks[turn.id])st.cursor++;});render(true);
      },"primary"));
    }else{
      const options=box("choice-list");
      for(const opt of ordered(turn.options,visit.seed,turn.id)){
        options.append(button(opt.text,()=>{
          editVisit(st=>{if(st.cursor===cursor && !st.picks[turn.id])st.picks[turn.id]=opt.id;});render(true);
        },"choice"));
      }
      dialogue.append(heading("انتخاب درمانگر",3),options);
    }
  }else{
    dialogue.append(...wrapFields(session,visit));
  }
  if(cursor<n && (visit.intervalSeen || v===0))
    dialogue.append(details("یادداشت این جلسه",visitNote(id,v,"note","مشاهده یا پرسش شخصی")));
  shell.append(box("room",roomFigure(),dialogue));return shell;
}
function wrapFields(session,visit){
  const {id,v}=page,recorded=selections(session,visit);
  const result=[heading("ثبت جلسه"),visitNote(id,v,"note","یادداشت این دیدار")];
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
  const finish=button("ثبت و ورود به سوپرویژن",()=>{
    if(finish.disabled || !canOpen(id,v))return;
    editVisit(st=>{
      if(st.complete || st.cursor!==session.turns.length || selections(session,st).length!==session.turns.length)return;
      st.complete=true;
    });
    if(files[id].visits[v].complete)go("learn",{id,v});
  },"primary");
  function update(save){
    const reason=status.value,chosen=recorded.find(r=>r.turn.id===reference.value);
    referenceLabel.hidden=reason==="none";taskLabel.hidden=reason!=="agreed";
    evidence.replaceChildren();
    if(chosen && reason!=="none")evidence.append(...historyOfTurn(chosen.turn,chosen.picked));
    finish.disabled=reason!=="none" && (!chosen || (reason==="agreed" && !task.value.trim()));
    if(save)editVisit(st=>{st.homework={status:reason,ref:reason==="none"?"":reference.value,text:reason==="agreed"?task.value:""};});
  }
  status.addEventListener("change",()=>update(true));reference.addEventListener("change",()=>update(true));task.addEventListener("input",()=>update(true));
  update(false);form.append(statusLabel,referenceLabel,evidence,taskLabel);
  result.push(form,finish);return result;
}
function outcomeCard(){
  const out=outcome(active,files[active.id]),panel=box("card",badge("جمع‌بندی همه جلسه‌های ثبت‌شده"),heading(out.title),p(out.text));
  if(out.rows.length)panel.append(details("شاهد از پرونده",...out.rows.map(({turn,picked})=>box("event",badge(turn.id),...historyOfTurn(turn,picked)))));
  return panel;
}
const quality={optimal:"همسو با هدف نوبت",partial:"پاسخ نیازمند تکمیل",pitfall:"دام رایج در این نوبت",harmful:"نیازمند بازبینی جدی"};
function feedbackRow(turn,picked,i){
  const best=turn.options.find(o=>o.quality==="optimal"),items=[];
  if(turn.client)items.push(quote("آغاز نوبت",turn.client));
  items.push(...historyOfTurn(turn,picked));
  if(quality[picked.quality])items.push(p("ارزیابی این انتخاب در سناریو: "+quality[picked.quality],"subtle"));
  if(picked.feedback)items.push(box("block",heading("دلیل بازخورد این انتخاب",3),p(picked.feedback)));
  if(best && picked.id!==best.id)items.push(quote("یک پاسخ جایگزین برای مقایسه",best.text));
  if(!best){
    const other=turn.options.find(o=>o.id!==picked.id);
    if(other)items.push(details("مقایسه با یک تصمیم دیگر در همین موقعیت",p(other.text),other.reply?p(other.reply,"quote response"):p("واکنشی برای این گزینه ثبت نشده است.")));
  }
  if(turn.feedback)items.push(details("استدلال و گام اصلاحیِ نمونه نویسنده",p(turn.feedback,"quote")));
  if(!picked.feedback && !turn.feedback)items.push(p("برای دلیل اختصاصی این انتخاب توضیح جداگانه‌ای ثبت نشده است.","subtle muted"));
  if(turn.source)items.push(el("small",(turn.adapted?"اقتباس برای پیگیری مشروط · ":"ارجاع متن · ")+turn.source,"muted"));
  return details("انتخاب "+fa(i+1)+" · "+(turn.title || "مرور گفت‌وگو"),...items);
}
function learn(){
  const {id,v}=page,s=active.sessions[v],visit=files[id].visits[v],rows=selections(s,visit);
  const supervisor=box("person",picture(art.supervisor,"../visuals/dr-mohsen-shabani-canonical.png","دکتر محسن شعبانی"),
    box("block",badge("سوپروایزر"),heading("دکتر محسن شعبانی")));
  const review=box("card",supervisor,heading("تصمیم‌های این دیدار"));
  if(v>0 && visit.intervalSeen){
    const report=intervalReport(s,visit),parts=[p(report.client)];
    if(visit.intervalAnswered && report.therapist)parts.push(quote("پاسخ ثبت‌شده درمانگر",report.therapist));
    if(report.source)parts.push(el("small",report.source));
    if(report.source && s.homeworkReview.feedback)parts.push(p(s.homeworkReview.feedback));
    review.append(details("پیگیری قرار بین دو جلسه",...parts));
  }
  rows.forEach(({turn,picked},i)=>review.append(feedbackRow(turn,picked,i)));
  if(!rows.length)review.append(p("انتخاب ثبت‌شده‌ای برای بررسی این دیدار وجود ندارد."));
  if(s.gaps?.length)review.append(p("بعضی نوبت‌های منبع در این نسخه گفت‌وگوی قابل اجرا ندارند.","hint"));
  const side=box("side",heading("دفتر سوپرویژن"),
    visitNote(id,v,"supervisionNote","یادداشت راهنمایی دکتر شعبانی برای این جلسه"),
    details("یادداشت بالینی این جلسه",visitNote(id,v,"note","یادداشت جلسه")),previousVersions(visit),caseJournal(),
    button("بازگشت به تقویم",desk,"primary"));
  const shell=box("stack",summaryHead(active.title,"سوپرویژن · "+shortSession(s),button("میز درمانگر",desk)));
  if(currentVisit(files[id])===active.sessions.length)shell.append(outcomeCard());
  shell.append(box("columns",review,side));return shell;
}
async function render(focus=false){
  const token=++revision;
  app.setAttribute("aria-busy","true");
  try{
    let output;
    if(!page || page.screen==="desk")output=dashboard();
    else{
      const c=caseSummary(page.id),v=page.v;
      if(!c || !Number.isInteger(v) || v<0 || v>=c.sessionCount ||
        (page.screen==="file" && slotFor(c.id,0)?.week>(byWeek() || Infinity))){go("desk");return;}
      const data=await load(c);if(token!==revision)return;active=data;
      const visit=files[c.id].visits[v];
      if(page.screen==="learn" && visit?.complete)output=learn();
      else if(page.screen==="room" && visit?.started && !visit.complete && canOpen(c.id,v))output=inRoom();
      else if(page.screen==="dossier" || page.screen==="file")output=dossier();
      else{go("desk");return;}
    }
    if(token!==revision)return;
    app.replaceChildren(output);app.setAttribute("aria-busy","false");
    if(focus){app.focus({preventScroll:true});window.scrollTo(0,0);}
  }catch{
    if(token!==revision)return;
    app.replaceChildren(box("card",heading("این بخش باز نشد"),p("پرونده و نوبت ذخیره‌شدهٔ شما محفوظ است."),button("تلاش دوباره",()=>render(true)),button("میز درمانگر",desk)));
    app.setAttribute("aria-busy","false");
  }
}
async function init(){
  try{
    [index,art]=await Promise.all([fetchJson(new URL("index.json",base)),fetchJson(new URL("../campaign-art/manifest.json",location.href)).catch(()=>({}))]);
    cases=index.cases.filter(c=>c.trackId===track);
    if(!cases.length)throw new Error("index");
    for(const c of cases)files[c.id]=read(c.id,emptyFile());
    slots=calendar(cases);
    const nav=document.querySelector("#tracks");nav.replaceChildren();
    for(const t of index.tracks){
      const a=el("a",labels[t.id] || t.title),url=new URL(location.href);url.searchParams.set("track",t.id);a.href=url.href;
      if(t.id===track)a.setAttribute("aria-current","page");nav.append(a);
    }
    document.querySelectorAll(".brand,.return").forEach(a=>{a.href=scope==="standalone-preview"?"../index.html":"../index.html?desk=1";});
    page=read("view",{screen:"desk"});await render();
  }catch{app.setAttribute("aria-busy","false");app.replaceChildren(box("card",heading("فهرست پرونده‌ها در دسترس نیست"),button("تلاش دوباره",init)));}
}
window.addEventListener("storage",event=>{
  if(!cases || !event.key?.startsWith(key))return;
  const id=event.key.slice(key.length);if(!caseSummary(id))return;
  files[id]=read(id,emptyFile());render();
});
init();
