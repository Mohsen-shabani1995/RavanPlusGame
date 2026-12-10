import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {clinicalEntries, makeVisit, noteDraft, playableTurn, sessionForVisit} from "../../public/campaign/model.mjs";
import {rayanDisposition264} from "../../public/campaign/chart-paths-264.mjs";

const load = async path => JSON.parse(await readFile(new URL("../../public/" + path,import.meta.url), "utf8"));
async function encounter(casePath, number, edition = 264) {
  const data = await prepareCampaignCase(await load("campaign-data/" + casePath + ".json"), name=>load("campaign/" + name));
  const visit = {...makeVisit(null,8),reviewVersion:edition};
  const session = sessionForVisit(data.sessions[number-1],visit);
  return {visit,session,turn: id=>playableTurn(session.turns.find(t=>t.id===id),visit)};
}

test("MahTab's chart follows the actual priority response, without creating a medication report",async()=>{
  const {visit,session,turn} = await encounter("adult/AD-05",4);
  const id="AD-05-S04-T06";
  assert.deepEqual(clinicalEntries(session,visit),[]);
  visit.picks[id]="review-0";
  const entries=clinicalEntries(session,visit);
  assert.equal(entries.length,1);
  assert.match(entries[0],/فعالیت‌ها.*مهم/u);
  assert.doesNotMatch(entries[0],/دارو|ساعت خواب|اس‌سیتالوپرام/u);
  assert.equal(turn(id).options[0].text.includes("دارو"),false);
  assert.deepEqual(noteDraft(session,visit),entries);
  const next=makeVisit({...visit,complete:true,clinicalEntries:entries},8);
  assert.deepEqual(next.priorChart,entries);
  visit.picks[id]="review-1";
  assert.deepEqual(clinicalEntries(session,visit),[]);
  assert.deepEqual(noteDraft(session,visit),[]);
  const archived=await encounter("adult/AD-05",4,261);
  archived.visit.picks[id]="review-0";
  assert.deepEqual(clinicalEntries(archived.session,archived.visit),[]);
});

test("An unasked risk result is never attributed to MahTab",async()=>{
  const {visit,session,turn} = await encounter("adult/AD-05",5);
  const id="AD-05-S05-T11";
  visit.picks[id]="review-0";
  assert.equal(turn(id).options.find(o=>o.id==="review-0").replyKind,"observation");
  assert.match(clinicalEntries(session,visit).join(" "),/درمانگر.*پاسخ تازه‌ای.*دریافت نشد/u);
  visit.picks[id]="review-1";
  assert.deepEqual(clinicalEntries(session,visit),[]);
});

test("Rayan's mother, child and spoken agreement have separate evidence before ending a course",async()=>{
  const {visit,session,turn} = await encounter("child/CH-01",4);
  const start="CH-01-S04-T01",plan="CH-01-S04-T09",close="CH-01-S04-T10";
  const choose=(key)=>turn(close).options.find(o=>o.id===key);
  visit.picks[close]="review-0";
  assert.match(choose("review-0").reply,/قبل از تصمیم/u);
  assert.doesNotMatch(clinicalEntries(session,visit).join(" "),/جلسات اصلی پایان یافت/u);
  visit.picks[start]="A";
  visit.picks[plan]="A";
  assert.match(choose("review-0").reply,/مریم:.*یک ماه.*\nرایان:/u);
  assert.match(clinicalEntries(session,visit).join(" "),/جلسات اصلی پایان یافت.*نتیجهٔ پیگیری هنوز معلوم نیست/u);
  assert.match(clinicalEntries(session,visit)[0],/مریم.*دو شب.*رایان گفت.*سه‌شنبه/u);
  visit.picks[close]="review-1";
  assert.doesNotMatch(clinicalEntries(session,visit).join(" "),/جلسات اصلی پایان یافت/u);
  visit.picks[close]="review-2";
  assert.equal(choose("review-2").needsReview,true);
  assert.match(choose("review-2").reply,/این‌طور ثبت نکنید/u);
  assert.match(clinicalEntries(session,visit).join(" "),/برای خاتمه توافقی حاصل نشد/u);
  assert.doesNotMatch(clinicalEntries(session,visit).join(" "),/جلسات اصلی پایان یافت/u);
  visit.picks[plan]="D";
  assert.doesNotMatch(choose("review-0").reply,/موافقم یک ماه/u);
  const old=await encounter("child/CH-01",4,261);
  assert.equal(old.turn(close).options.find(o=>o.id==="review-2").chartEntry,"");
});

test("Niloufar's two nights stay distinct when the next question is opened or replayed",async()=>{
  const {visit,session,turn} = await encounter("adult/AD-01",2);
  const first="AD-01-S02-T01",second="AD-01-S02-T02";
  visit.picks[first]="A";
  const firstPath=turn(second).client;
  assert.match(firstPath,/شبِ سخت.*ایمیل/u);
  assert.match(clinicalEntries(session,visit)[0],/شب خواب خوب و یک شب سخت.*ایمیل/u);
  visit.picks[first]="added259-0";
  assert.notEqual(turn(second).client,firstPath);
  assert.match(turn(second).client,/کار کمتری/u);
  assert.match(clinicalEntries(session,visit)[0],/کار کمتری.*علت این تفاوت روشن نشد/u);
  delete visit.picks[first];
  assert.deepEqual(clinicalEntries(session,visit),[]);
});

test("Kian's absent follow-up stays unknown; Rayan's play observations do not diagnose sleep at home", async()=>{
  const kian=await encounter("adult/AD-04",2);
  kian.visit.picks["AD-04-S02-T03"]="review-1";
  assert.deepEqual(clinicalEntries(kian.session,kian.visit),[]);
  const next=makeVisit({...kian.visit,complete:true,clinicalEntries:[]},11);
  assert.deepEqual(next.priorChart,[]);
  const rayan=await encounter("child/CH-01",2);
  rayan.visit.picks["CH-01-S02-T09"]="review-0";
  const note=clinicalEntries(rayan.session,rayan.visit).join(" ");
  assert.match(note,/مادر دید.*رایان.*وضعیت شب در خانه جداگانه بررسی می‌شود/u);
});

test("Rayan's disposition is a saved family decision and cannot be produced from the appointment count",async()=>{
  const {session,visit}=await encounter("child/CH-01",4);
  const data={id:"CH-01"},file={visits:{3:visit}};
  Object.assign(visit,{complete:true,picks:{"CH-01-S04-T01":"A","CH-01-S04-T09":"A","CH-01-S04-T10":"review-0"}});
  assert.equal(rayanDisposition264(data,file),"");
  visit.clinicalEntries=clinicalEntries(session,visit);
  assert.match(rayanDisposition264(data,JSON.parse(JSON.stringify(file))),/جلسات اصلی پایان یافت.*هنوز معلوم نیست/u);
  visit.picks["CH-01-S04-T10"]="review-2";
  assert.equal(rayanDisposition264(data,file),"");
  delete visit.clinicalEntries;
  visit.clinicalEntries=clinicalEntries(session,visit);
  assert.match(rayanDisposition264(data,file),/برای خاتمه توافقی حاصل نشد/u);
  assert.equal(rayanDisposition264({id:"CH-02"},file),"");
  visit.simulated=true;
  assert.equal(rayanDisposition264(data,file),"");
});

test("Publication, contact with school and routine follow-up never become blanket consent",async()=>{
  const cases=[
    ["couples/CP-20",10,"CP-20-S10-T07","A",/کاوه گفت اجازهٔ انتشار نداده/u],
    ["child/CH-27",9,"CH-27-S09-T04","B",/اجازهٔ تماس یا انتقال پرونده.*داده نشد/u],
    ["child/CH-26",4,"CH-26-S04-T07","A",/نامه‌ای صادر یا فرستاده نشد/u],
    ["child/CH-26",6,"CH-26-S06-T08","A",/ادامهٔ پیگیری/u]
  ];
  for(const [path,n,id,key,evidence] of cases){
    const {session,visit,turn}=await encounter(path,n);
    const old=await encounter(path,n,261);
    assert.deepEqual(turn(id).options.map(o=>[o.id,o.quality]),old.turn(id).options.map(o=>[o.id,o.quality]));
    assert.equal(clinicalEntries(session,visit).length,0);
    visit.picks[id]=key;
    assert.match(clinicalEntries(session,visit).join(" "),evidence);
    assert.equal(old.turn(id).options.find(o=>o.id===key).chartEntry || "","");
  }
  const {session,visit,turn}=await encounter("child/CH-26",6);
  visit.picks["CH-26-S06-T08"]="B";
  assert.match(turn("CH-26-S06-T08").options.find(o=>o.id==="B").reply,/وضعیت پرونده تغییر نکرد/u);
  assert.deepEqual(clinicalEntries(session,visit),[]);
});

test("Numerical self-report, school report and safe farewell are not clinical measurements or safety clearance",async()=>{
  const cases=[
    ["couples/CP-14",12,"CP-14-S12-T08","A",/عدد حسین نمرهٔ آزمون نیست/u],
    ["couples/CP-23",15,"CP-23-S15-T01","B",/پرسش‌نامه‌ای اجرا نشد/u],
    ["child/CH-09",10,"CH-09-S10-T07","A",/بهروز از قول معلم.*۸۰ درصد ستاره/u],
    ["child/CH-22",12,"CH-22-S12-T04","B",/ارزیابی تازهٔ ایمنی.*انجام نشد/u],
    ["couples/CP-20",10,"CP-20-S10-T03","A",/همان موقعیت‌ها.*گزارش هر فرد/u],
    ["child/CH-27",5,"CH-27-S05-T10","A",/وضعیت ایمنی بعد از خروج.*تعیین نشد/u],
    ["couples/CP-23",10,"CP-23-S10-T02","B",/میزان تقصیر یا تغییر نمره‌ای تعیین نشد/u],
    ["couples/CP-14",12,"CP-14-S12-T10","A",/این دیدار با خداحافظی پایان گرفت/u],
    ["couples/CP-23",15,"CP-23-S15-T10","B",/نمرهٔ تازه‌ای.*به دست نیامد/u]
  ];
  for(const [path,n,id,key,evidence] of cases){
    const {session,visit,turn}=await encounter(path,n);
    visit.picks[id]=key;
    const picked=turn(id).options.find(o=>o.id===key);
    assert.doesNotMatch(picked.text+picked.reply,/PTSD_Severity|Attachment_Safety|ایمنی ۱۰۰|موفقیت ۱۰۰|خطر NSSI صفر/u);
    assert.match(clinicalEntries(session,visit).join(" "),evidence);
    assert.match(noteDraft(session,visit).join(" "),evidence);
  }
});
