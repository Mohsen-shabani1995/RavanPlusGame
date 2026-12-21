// Review mode. No player identity, clinical notes or dialogue in exported feedback.
export const priorityIds=["AD-10","AD-07","AD-12"];
const release="265-mokhtari-1", root="rp:review:"+release+":";
export const deskEnabled=document.documentElement.dataset.desk==="priority";
const params=new URL(location.href).searchParams;
export const target=deskEnabled && priorityIds.includes(params.get("case"))?params.get("case"):null;
const session=Number(params.get("single"));
export const standalone=!!target && Number.isInteger(session) && session>0;
const run=params.get("run");
export const sequence=!!target && !standalone && /^[0-9a-f-]{36}$/.test(run);
export const home=deskEnabled && !sequence && !standalone;
const series=id=>root+"runs:"+id;
const storage=(id,token)=>root+id+":"+token+":";
export const reviewKey=storage(target,standalone?"single-"+session:run);
const fa=n=>n.toLocaleString("fa-IR");
function tag(name,txt,cls){
  const e=document.createElement(name);
  if(txt)e.textContent=txt;
  if(cls)e.className=cls;
  return e;
}
function action(text,fn,cls=""){
  const b=tag("button",text,cls); b.type="button";b.onclick=fn;return b;
}
function get(key,fallback){
  return JSON.parse(localStorage.getItem(key))??fallback;
}
export function runs(id){return get(series(id),[])}
export function back(){location.assign("./review.html")}
export function entry(file,count){
  for(let v=0;v<count;v++){
    const visit=file.visits[v];
    if(!visit?.complete)return {screen:visit?.started?"room":"dossier",v};
    if(!visit.supervisionReviewed)return {screen:"learn",v};
  }
  return {screen:"file",v:count-1,finished:true};
}
export function priorityDesk(cases,photo){
  const panel=tag("section","","priority-desk");
  panel.append(tag("p","میز درمانگر  /  بازبینی  ·  نسخهٔ ۲۶۵","kicker"),
    tag("h1","پرونده‌های اولویت‌دار برای بازبینی"),
    tag("p","هر پرونده مسیر جداگانه‌ای دارد. برای ادامه با همان مرورگر و روی همین دستگاه برگردید."));
  const grid=tag("div","","priority-grid");
  for(const id of priorityIds){
    const c=cases.find(c=>c.id===id);
    const card=tag("article","","priority-case card");card.dataset.case=id;
    const pic=photo(c,0);
    const title=tag("h2",c.title);
    const text=tag("div");
    text.append(tag("bdi",id,"kicker"),title,tag("span",fa(c.sessionCount)+" جلسه"));
    const header=tag("div","","priority-heading");header.append(pic,text);card.append(header);
    const history=runs(id);
    const open=token=>location.assign("./review.html?case="+id+"&run="+token);
    const info=token=>{
      const file=get(storage(id,token)+id,{visits:{}});
      const step=entry(file,c.sessionCount);
      return step.finished?"مرور همهٔ جلسات ثبت شد":(step.screen==="learn"?"سوپرویژن جلسهٔ ":"جلسهٔ ")+fa(step.v+1);
    };
    const error=tag("p");error.role="alert";
    card.append(tag("p",history.length?info(history[0]):"هنوز شروع نشده","priority-status"));
    if(history.length)card.append(action("ادامهٔ بازبینی",()=>open(history[0]),"primary"));
    card.append(action("شروع از جلسهٔ اول",()=>{
      try{
        const token=crypto.randomUUID();
        localStorage.setItem(series(id),JSON.stringify([token,...runs(id)]));open(token);
      }catch{error.textContent="مرورگر نتوانست مسیر تازه‌ای ذخیره کند. دسترسی به ذخیره‌سازی را بررسی کنید."}
    },history.length?"":"primary"),error);
    if(history.length)card.append(tag("small","شروع دوباره، بازبینی قبلی را حفظ می‌کند."));
    if(history.length>1){
      const old=tag("details");old.append(tag("summary","بازبینی‌های قبلی"));
      history.slice(1).forEach((token,i)=>old.append(action("دور "+fa(history.length-1-i)+" · "+info(token),()=>open(token))));
      card.append(old);
    }
    const single=tag("details");single.append(tag("summary","مرور مستقل؛ سابقهٔ فرضی"));
    const select=tag("select");select.setAttribute("aria-label","جلسهٔ مستقل "+c.title);
    for(let n=1;n<=c.sessionCount;n++)select.add(new Option("جلسهٔ "+fa(n),n));
    single.append(tag("p","فقط همین جلسه در این زبانه باز می‌شود. این مرور در مسیر پیوسته اثری ندارد."),select,
      action("باز کردن جلسهٔ مستقل",()=>location.assign("./review.html?case="+id+"&single="+select.value)));
    card.append(single);grid.append(card);
  }
  panel.append(grid,feedbackSummary());return panel;
}

// Only controlled phrases can leave the desk. Never serialize game state or free text.
const phrases=[
  "توالی پرسش و پاسخ را بررسی کنید.","واکنش مراجع با انتخاب هم‌خوان نیست.",
  "این گزینه نیاز به بیان روشن‌تر دارد.","اطلاعات پیش از بیان مراجع مطرح می‌شود.",
  "بازخورد سوپرویژن با انتخاب هم‌خوان نیست.","ثبت پرونده یا انتقال سابقه را بررسی کنید.",
  "نیاز به بررسی تخصصی دارد.","نمایش یا ناوبری را بررسی کنید.","موردی برای اصلاح ندیدم."
];
const notesKey=root+"feedback";
const safeId=value=>typeof value==="string" && /^[a-zA-Z0-9._:-]{1,96}$/.test(value);
export function feedbackRows(){
  return get(notesKey,[]).filter(n=>priorityIds.includes(n.case_id) && safeId(n.session_id)
    && n.session_id.startsWith(n.case_id+"-S") && safeId(n.turn_id) && safeId(n.choice_id)
    && Number.isInteger(n.phrase) && !!phrases[n.phrase]).map(n=>({
    version:release,case_id:n.case_id,session_id:n.session_id,turn_id:n.turn_id,choice_id:n.choice_id,
    mode:n.single?"independent":"continuous",note:phrases[n.phrase]
  }));
}
function feedbackSummary(){
  const panel=tag("section","","card priority-report");
  const rows=feedbackRows();
  panel.append(tag("h2","یادداشت‌های بازبینی · "+fa(rows.length)),
    tag("p","خروجی فقط شامل شناسه‌ها، نسخه، نوع مرور و یادداشت‌های انتخابی است. متن پرونده، توضیحات شخصی و نمره‌ها وارد فایل نمی‌شوند."));
  const download=action("دریافت بازخوردها (JSON)",()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(feedbackRows(),null,2)],{type:"application/json"}));
    const a=tag("a");a.href=url;a.download="review-feedback-265.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
  download.disabled=!rows.length;panel.append(download);
  if(rows.length){
    const list=tag("details");list.append(tag("summary","مشاهدهٔ یادداشت‌های ثبت‌شده"));
    for(const row of rows)list.append(tag("p",row.turn_id+" / "+row.choice_id+" · "+row.note));
    panel.append(list);
  }
  return panel;
}
export function feedbackPanel(session,visit,turn){
  const options=session.turns.filter(t=>visit.picks[t.id]);
  if(!options.length)return null;
  const wrap=tag("details","","priority-note");wrap.append(tag("summary","یادداشت بازبین برای یک انتخاب"));
  const ref=tag("select"),note=tag("select"),message=tag("p");message.role="status";
  ref.setAttribute("aria-label","نوبت و انتخاب ثبت‌شده");note.setAttribute("aria-label","یادداشت بازبین");
  for(const t of options)ref.add(new Option(t.id+" / "+visit.picks[t.id],t.id));
  ref.value=options.includes(turn)?turn.id:options.at(-1).id;
  note.add(new Option("موضوع را انتخاب کنید",""));
  phrases.forEach((value,i)=>note.add(new Option(value,i)));
  const memo=tag("textarea");
  memo.rows=2;memo.maxLength=1800;
  memo.placeholder="توضیح اختیاری فقط برای خودتان، بدون اطلاعات هویتی";
  memo.setAttribute("aria-label","توضیح خصوصی روی همین دستگاه");
  const memoKey=()=>reviewKey+"memo:"+session.id+":"+ref.value+":"+visit.picks[ref.value];
  const store=standalone?sessionStorage:localStorage;
  function restoreMemo(){
    memo.value=store.getItem(memoKey())||"";
    message.textContent="";
  }
  ref.onchange=restoreMemo;
  restoreMemo();
  memo.oninput=()=>{
    try{store.setItem(memoKey(),memo.value);}
    catch{message.textContent="فضای مرورگر برای ذخیرهٔ توضیح کافی نیست.";}
  };
  const save=action("ثبت بازخورد",()=>{
    const t=options.find(t=>t.id===ref.value);
    if(!t || !safeId(t.id) || !safeId(visit.picks[t.id]) || !note.value){message.textContent="یک نوبت و یک یادداشت را انتخاب کنید.";return;}
    try{
      const row={case_id:target,session_id:session.id,turn_id:t.id,choice_id:visit.picks[t.id],single:standalone,phrase:Number(note.value)};
      const all=get(notesKey,[]);
      if(!all.some(n=>JSON.stringify(n)===JSON.stringify(row)))localStorage.setItem(notesKey,JSON.stringify([...all,row]));
      message.textContent="بازخورد ثبت شد. خروجی از میز درمانگر در دسترس است.";
    }catch{message.textContent="بازخورد ذخیره نشد. فضای مرورگر را بررسی کنید."}
  });
  wrap.append(tag("p","از یادداشت‌های آماده استفاده کنید. این بازخورد روی امتیاز یا پرونده اثری ندارد."),ref,note,save,message,tag("small","توضیح شخصی خودکار ذخیره می‌شود و به فایل خروجی نمی‌رود."),memo);
  return wrap;
}
