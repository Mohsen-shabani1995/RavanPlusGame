// Build the Persian handoff from saved browser observations; a source assertion alone never passes a row.
import {readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import assert from "node:assert/strict";
import {isDeepStrictEqual as equal} from "node:util";
import {clinicalEntries,makeVisit,playableTurn,sessionForVisit} from "../../public/campaign/model.mjs";
const qa=new URL("./",import.meta.url),adult=new URL("../../../../qa/pilot-267/",qa);
const docs=new URL("../../../../docs/content-revision/round-265/",qa);
const pub=new URL("../../public/",qa);
const get=async url=>JSON.parse(await readFile(url,"utf8"));
const optional=async url=>{try{return await get(url)}catch(e){if(e.code==="ENOENT")return [];throw e}};
const md=(s,max=130)=>{const v=String(s||"").replaceAll("|","／").replace(/\s+/gu," ").trim();return v.length>max?v.slice(0,max-1)+"…":v};
const fa=n=>n.toLocaleString("fa-IR");
const sets=[
  ["فردی بزرگسال",adult,["adult-browser-specs.json"],"adult-live.json"],
  ["کودک و نوجوان",qa,["child-spec.json","child-extra-spec.json","child-stop-spec.json"],"child-live.json"],
  ["زوج",qa,["couples-spec.json"],"couples-live.json"],
  ["ادامه و پایان دیدار",qa,["course-spec.json"],"course-live.json"]
];
const seen=new Map();
const labels={
  text:"گفته یا اقدام درمانگر",reply:"واکنش اتاق",repairLine:"گفتهٔ ترمیم",repairReply:"پاسخ به ترمیم",
  chartEntry:"شاهد پرونده",repairChart:"شاهد ترمیم",next:"مقصد بعدی",client:"گشایش گفت‌وگو",
  feedback:"بازخورد سوپروایزر",reviewAlternative:"پیشنهاد جایگزین",agreement:"توافق",quality:"ارزیابی انتخاب",
  nextGoal:"هدف بعدی",safetyNotice:"یادآوری ایمنی",needsReview:"نیاز به مرور",choiceKind:"نوع انتخاب",
  replyKind:"نوع واکنش",closingLine265:"گفتهٔ پایانی",chartAdded:"اثر این انتخاب بر ثبت پرونده"
};
const printable=value=>{
  if(value==null || value==="")return "ندارد";
  if(Array.isArray(value))return value.length?value.join(" / "):"ندارد";
  if(typeof value==="boolean")return value?"بله":"خیر";
  return typeof value==="object"?JSON.stringify(value):String(value);
};
// Quote around the first actual difference, including when two long speeches share their opening.
function fragments(before,after){
  const a=printable(before),b=printable(after);
  let i=0;
  while(i<Math.min(a.length,b.length) && a[i]===b[i])i++;
  const start=Math.max(0,i-21);
  return [a,b].map(value=>(start?"…":"")+md(value.slice(start),92));
}
async function sessionSource(spec){
  const id=spec.turn.slice(0,5),track={AD:"adult",CH:"child",CP:"couples"}[id.slice(0,2)];
  if(!seen.has(id)){
    seen.set(id,await prepareCampaignCase(await get(new URL("campaign-data/"+track+"/"+id+".json",pub)),name=>get(new URL("campaign/"+name,pub))));
  }
  return seen.get(id).sessions[Number(spec.turn.slice(7,9))-1];
}
// Walk each edition from the start of the visit using the same selection policy as branch-browser.
// Some 267 choices remove intervening turns, so the 265 cursor cannot simply be copied.
function snapshot(session,s,edition){
  const index=Number(s.turn.slice(7,9))-1;
  const v={...makeVisit(s.history?.[index-1],s.seed??11),started:true,priorities:["مرور پرونده","گفت‌وگو"],intervalSeen:true,
    repairs:{},copy243:{},...s.context,reviewVersion:edition};
  for(let i=0;i<100;i++){
    const route=sessionForVisit(session,v),source=route.turns[i];
    if(!source)return null;
    v.cursor=i;
    const t=playableTurn(source,v),target=source.id===s.turn;
    const o=target?t.options.find(o=>o.id===s.option):
      t.options.find(o=>o.id===s.previousPicks?.[source.id])||t.options.find(o=>o.quality==="optimal")||t.options[0];
    if(!o)return null;
    const earlier=target?clinicalEntries(route,v):[];
    v.picks[source.id]=o.id;
    if(o.repairLine)v.repairs[source.id]=o.id;
    if(source.preEdit243||source.closingHomework)v.copy243[source.id]=true;
    if(target){
      const after=sessionForVisit(session,v),position=after.turns.findIndex(item=>item.id===s.turn);
      assert.ok(position>=0,s.turn+" removed the selected turn");
      const chartAdded=clinicalEntries(after,v).filter(line=>!earlier.includes(line));
      return {o,client:t.client,next:after.turns[position+1]?.id??"note",chartAdded};
    }
  }
  throw Error("Visit exceeded its turn limit "+s.turn);
}
function compare(before,after){
  assert.ok(after,"267 option missing");
  if(!before)return {witness:"این شناسه با مسیر و انتخاب‌های قبلیِ این آزمون در ۲۶۵ در دسترس نبود.",
    change:"گزینه در این وضعیت در دسترس است. «"+md(after.o.text,110)+"»؛ مقصد "+after.next,changed:true};
  const diffs=[];
  for(const field of Object.keys(labels)){
    const a=Object.hasOwn(before,field)?before[field]:before.o[field],b=Object.hasOwn(after,field)?after[field]:after.o[field];
    if(!equal(a??null,b??null))diffs.push({field,a,b});
  }
  if(!diffs.length)return {witness:md(before.o.text,100),change:"گفته، واکنش، ترمیم، ثبت، بازخورد و مقصد این انتخاب در مقایسه یکسان‌اند.",changed:false};
  const [lead]=diffs,[a,b]=fragments(lead.a,lead.b);
  const witness=labels[lead.field]+" «"+a+"»",details=[labels[lead.field]+" «"+b+"»"];
  if(diffs.some(x=>x.field==="next")&&lead.field!=="next")details.push("مقصد "+before.next+" ← "+after.next);
  const other=diffs.filter(x=>x!==lead && x.field!=="next" && !(x.field==="chartAdded" && diffs.some(y=>y.field==="chartEntry" || y.field==="repairChart")));
  if(other.length)details.push("تغییر هم‌زمان در "+other.map(x=>labels[x.field]).join("، "));
  return {witness,change:details.join("؛ "),changed:true};
}
function validReceipt(row){
  if(!row?.sameStartExceptSeed)return false;
  const {first:a,second:b}=row;
  return !!(a?.inputHash && a.inputHash===b?.inputHash && a.seed!==b.seed && a.reloaded && b.reloaded &&
    a.chartVisible && b.chartVisible && a.supervision && a.supervision===b.supervision && a.reaction && a.reaction===b.reaction &&
    a.option===row.option && b.option===row.option && a.order.includes(row.option) && b.order.includes(row.option) &&
    (row.twoOrders?!equal(a.order,b.order):a.order.length===1 && equal(a.order,b.order)) &&
    a.nextId===b.nextId && equal(a.chartEntries,b.chartEntries));
}
const key=(t,o,n,expected)=>JSON.stringify([t,o,n||"",expected||""]);
const result=["# جدول ریز تحویل پایلوت ۲۶۷","",
  "هر ردیف یک انتخاب در یک وضعیت مشخص از ذخیره است. ستون‌های دوم و سوم از مقایسهٔ مسیر و گزینهٔ مؤثر در مدل ۲۶۵ و ۲۶۷ به دست می‌آیند. نقل‌قول‌ها پیرامون نخستین تفاوت کوتاه شده‌اند. ستون چهارم فقط مشاهدات ذخیره‌شدهٔ مرورگرِ ۲۶۷ را گزارش می‌کند. «تست‌نشده» یعنی شاهد زندهٔ کامل در دست نیست.",""];
const counts=[];
const primaryIds=new Set(),primaryTurns=new Set(),primaryCases=new Set();
const allIds=new Set(),allTurns=new Set(),allCases=new Set(),changedIds=new Set(),preservedIds=new Set();
const preservedSet=["وارسی جداگانهٔ انتخاب‌های حفظ‌شدهٔ کودک",qa,["child-preserve-spec.json","child-sepehr-spec.json"],"preserved-live.json"];
for(const [title,dir,names,liveFile] of [...sets,preservedSet]){
  const raw=(await Promise.all(names.map(f=>get(new URL(f,dir))))).flat();
  const specs=[...new Map(raw.map(s=>[JSON.stringify(s),s])).values()];
  const live=await optional(new URL(liveFile,dir));
  const obs=new Map(live.map(r=>[key(r.turn,r.option,r.fixture,r.first?.required??r.expected),r]));
  let passed=0,single=0,changed=0;
  const link=(dir===adult?"../../../qa/pilot-267/":"../../../prototypes/phase-01-foundation/qa/pilot-267/")+liveFile;
  result.push("## "+title,"","[رسیدهای ذخیره‌شدهٔ مرورگر]("+link+")","","| شناسه و زمینه | شاهد مؤثر در ۲۶۵ | تفاوت در ۲۶۷ | نتیجهٔ آزمون زندهٔ ۲۶۷ | وضعیت |","|---|---|---|---|---|");
  for(const s of specs){
    const label=s.name||"",id=s.turn+"/"+s.option;
    const r=obs.get(key(s.turn,s.option,label,s.expected));
    const source=await sessionSource(s);
    const edited=snapshot(source,s,267),diff=compare(snapshot(source,s,265),edited);
    const valid=validReceipt(r);
    if(valid)assert.equal(edited.next,r.first.nextId,id+" source/browser destination");
    if(diff.changed)changed++;
    const one=valid && !r.twoOrders;
    if(valid){passed++;if(one)single++}
    const test=valid?((one?"تک‌اقدامی، دو اجرا":"دو چیدمان")+"؛ "+(r.first.repairReply?"پاسخ ترمیم «"+md(r.first.repairReply,85):"واکنش «"+md(r.first.reaction,85))+
      "»؛ مقصد "+md(r.first.nextId,40)+"؛ پرونده و سوپرویژن پس از بازگشت دیده شد."):(r?.error?"آزمون کامل نشد. "+md(r.error,90):"تست زنده انجام نشد.");
    let context=label;
    if(!context && s.context?.pouyanCallAllowed267!=null)context=s.context.pouyanCallAllowed267?"اجازهٔ قبلیِ تماس ثبت شده":"اجازهٔ قبلیِ تماس ثبت نشده";
    if(!context && s.context?.priorEvidence)context="با شاهد توافق پیشین";
    if(!context && s.turn==="AD-20-S04-T01" && s.option==="D")context="بدون شاهد توافق پیشین";
    result.push("| `"+id+"` "+md(context,80)+" | "+diff.witness+" | "+diff.change+" | "+test+" | "+(valid?(diff.changed?"اعمال شد":"در این زمینه حفظ شد"):"تست‌نشده")+" |");
    if(title!==preservedSet[0]){primaryIds.add(id);primaryTurns.add(s.turn);primaryCases.add(s.turn.slice(0,5))}
    allIds.add(id);allTurns.add(s.turn);allCases.add(s.turn.slice(0,5));
    (diff.changed?changedIds:preservedIds).add(id);
  }
  result.push("");counts.push({track:title,expected:specs.length,changed,passed,single,missing:specs.length-passed});
}
const locks=await optional(new URL("cp25-locked-results.json",qa)),next=await optional(new URL("course-next-live.json",qa));
result.push("## دسترسی بعد از خروج و بارگذاری مجدد","","| شناسه | ایراد و شاهد | تغییر اعمال‌شده | نتیجهٔ تست | وضعیت |","|---|---|---|---|---|");
for(const row of locks){
  const ok=row.directBlocked&&row.directReloadBlocked&&row.calendarWithoutSlotOrRebookControl&&row.calendarReloadBlocked&&row.visitOrAppointmentCreated===false;
  result.push("| CP-25/S0"+row.session+" | نتیجهٔ ارزیابی دو کودک و دریافت مسئولیت تأیید نشده است. | قفل نوبت مشترک و رزرو مجدد | "+(ok?"لینک مستقیم و تقویم هفتهٔ "+fa(row.week)+"، قبل و بعد از بارگذاری بسته ماندند.":"شاهد کامل موجود نیست.")+" | "+(ok?"اعمال شد":"تست‌نشده")+" |");
}
for(const id of ["CP-29","CP-30"]){
  const ok=next.find(r=>r.case===id&&r.pendingExplanationVisible&&r.noSlotOrBooking&&r.deepLinkWithPriorVisitBlocked&&r.afterReload);
  result.push("| "+id+" | ارزیابی لازم برای نوبت بعدی ثبت نشده است. | تقویم و ورودی مستقیم، ذخیرهٔ دیدار پیشین را می‌خوانند. | "+(ok?"توضیح پیگیری دیده شد و پس از بارگذاری نوبتی ساخته نشد.":"تست زنده تکمیل نشد.")+" | "+(ok?"اعمال شد":"تست‌نشده")+" |");
}
const childHolds=await get(new URL("child-held-next-results.json",qa));
for(const r of childHolds){
  const ok=r.directBlockedBeforeAndAfterReload && r.calendarHiddenBeforeAndAfterReload && r.newVisitCreated===false;
  result.push("| "+r.caseId+" / "+fa(r.completedVisit)+" ← "+fa(r.attemptedVisit)+" | پیگیری در دیدار قبلی باز است. | ادامه از تقویم و ورودی مستقیم به وضعیت پرونده وابسته است. | "+
    (ok?"در هفتهٔ "+fa(r.week)+" نوبتی پیش و پس از بارگذاری مجدد باز یا ایجاد نشد.":"شاهد کامل موجود نیست.")+" | "+(ok?"اعمال شد":"تست‌نشده")+" |");
}
const privacyReceipts=await get(new URL("couples-record-results.json",qa));
for(const source of new Set(privacyReceipts.receipts.map(r=>r.source))){
  const receipts=privacyReceipts.receipts.filter(r=>r.source===source);
  const ok=new Set(receipts.map(r=>r.seed)).size===2 && receipts.every(r=>r.roomHeld && r.reloadHeld && r.noNewBooking &&
    r.actualSaveRecord?.safeContact===null && r.actualSaveRecord?.appointmentConfirmed===null);
  result.push("| "+source+" ← S02 | توافقی دربارهٔ تماس و نوبت بعدی ثبت نشده است. | دسترسی مستقیم به جلسهٔ دوم به وضعیت پرونده وابسته است. | "+
    (ok?"هر دو ذخیره پیش و پس از بارگذاری پشت قفل ماندند؛ نوبت تازه ساخته نشد.":"شاهد کامل موجود نیست.")+" | "+(ok?"اعمال شد":"تست‌نشده")+" |");
}
result.push("","[رسیدهای قفل نوبت‌های کودک](../../../prototypes/phase-01-foundation/qa/pilot-267/child-held-next-results.json)، [زوج ۲۵](../../../prototypes/phase-01-foundation/qa/pilot-267/cp25-locked-results.json)، [زوج ۲۸ و ۳۲](../../../prototypes/phase-01-foundation/qa/pilot-267/couples-record-results.json) و [زوج ۲۹ و ۳۰](../../../prototypes/phase-01-foundation/qa/pilot-267/course-next-live.json).",
  "در AD-24، [آزمون مدل](../../../qa/pilot-267/adult-matrix.mjs) شرط مجوز تماس، بی‌اعتباری سابقهٔ شبیه‌سازی‌شده و شرط تأیید زمان برای هفتهٔ بعد را بررسی می‌کند. ردیف‌های انتخاب AD-24 در بالا شاهد زندهٔ همان وضعیتِ ورودی‌اند. این آزمون مدل جدا از آزمون رابط تقویم است.");
result.push("","دو ورودی کاملاً یکسان برای A و B در CP-32-S01-T01 دوبار اجرا شدند. در آمار جدول هر کدام یک بار شمرده شده است.");
const primary=counts.slice(0,sets.length);
const total=counts.reduce((sum,r)=>sum+r.expected,0),totalChanged=counts.reduce((sum,r)=>sum+r.changed,0);
result.push("","## شمارش بر اساس شاهد","",
  "چهار جدول اصلی "+fa(primaryCases.size)+" پرونده، "+fa(primaryTurns.size)+" نوبت گفت‌وگو، "+fa(primaryIds.size)+" شناسهٔ متمایزِ نوبت/انتخاب و "+fa(primary.reduce((sum,r)=>sum+r.expected,0))+" وضعیت متمایزِ انتخاب و سابقه را پوشش می‌دهند. وارسیِ جداگانهٔ کودک و قفل‌های تقویم در این اعداد نیامده‌اند.","",
  "با احتساب وارسی جداگانهٔ کودک، "+fa(allCases.size)+" پرونده، "+fa(allTurns.size)+" نوبت گفت‌وگو و "+fa(allIds.size)+" شناسه در "+fa(total)+" وضعیت بررسی شدند. در "+fa(totalChanged)+" وضعیت ("+fa(changedIds.size)+" شناسه) تفاوت مؤثر دیده شد. در "+fa(total-totalChanged)+" وضعیت ("+fa(preservedIds.size)+" شناسه) مقایسهٔ این انتخاب و مقصدش یکسان بود. در چهار ردیف تکمیلی CH-22-S01-T03 گفت‌وگو و ترمیم حفظ شدند و مقصد از T04 به T10 تغییر کرد. قفل‌های جدول جداگانه به شمار انتخاب‌ها اضافه نمی‌شوند.","",
  "| مسیر | انتخاب و زمینه | تفاوت در گزینه یا مسیر | حفظ در این زمینه | آزمون زنده تکمیل شد | از آن، تک‌اقدامی | آزمون ناقص یا ثبت‌نشده |","|---|---|---|---|---|---|---|",...counts.map(x=>"| "+x.track+" | "+[x.expected,x.changed,x.expected-x.changed,x.passed,x.single,x.missing].map(fa).join(" | ")+" |"),"",
  "شاخه‌های نیازمند نظر متخصص، ردیف‌های حفظ‌شدهٔ مبنا و اختلاف‌های ۲۶۶ در [گزارش تحویل و اسناد هر مسیر](BUILDER-267-FA.md) آمده‌اند.");
await writeFile(new URL("PILOT-267-RESULTS-FA.md",docs),result.join("\n")+"\n");
console.log(JSON.stringify(counts));
