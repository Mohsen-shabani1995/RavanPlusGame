import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,sessionForVisit,playableTurn,clinicalEntries,selections} from "../../public/campaign/model.mjs";
import {niloufarAgreement258,niloufarOutcome258,niloufarOpeningContext258} from "../../public/campaign/niloufar-258.mjs";
import {niloufarDialogue265,niloufarOpeningContext265} from "../../public/campaign/niloufar-265.mjs";

const dir=new URL("../../public/",import.meta.url),read=async path=>JSON.parse(await readFile(new URL(path,dir),"utf8"));
const data=await prepareCampaignCase(await read("campaign-data/adult/AD-01.json"),n=>read("campaign/"+n));
const id=(s,t)=>"AD-01-S"+String(s).padStart(2,"0")+"-T"+t;
const start=(s=1,previous=null,seed=0)=>{
  const v={...makeVisit(previous,seed),reviewVersion:265};
  return Object.assign(v,niloufarOpeningContext258("AD-01",s-1,previous,v),niloufarOpeningContext265("AD-01",s-1,previous,v));
};
const session=(s,v)=>sessionForVisit(data.sessions[s-1],v);
const turn=(s,t,v)=>playableTurn(session(s,v).turns.find(x=>x.id===id(s,t)),v);
const opt=(s,t,k,v)=>turn(s,t,v).options.find(o=>o.id===k);
function choose(s,t,k,v){assert.ok(opt(s,t,k,v));v.picks[id(s,t)]=k;}
function finish(s,v){v.complete=true;v.homework=niloufarAgreement258(data.sessions[s-1],v);return v;}
const note=(s,v)=>clinicalEntries(session(s,v),v).join("\n");
const spoken=t=>[t.client,...t.options.flatMap(o=>[o.text,o.reply,o.repairLine,o.repairReply])].join(" ");

test("all seven 45-minute scripts preserve their 82 turn IDs, restored alternatives, grades and mandatory safety flags",()=>{
  let total=0;
  for(let s=1;s<=7;s++) {
    const v=start(s),old={...v,reviewVersion:264};
    const played=session(s,v),previous=session(s,old);
    assert.deepEqual(played.turns.map(t=>t.id),previous.turns.map(t=>t.id));
    assert.equal(played.turns.length,s===1?16:11);
    for(const source of played.turns){
      total++;
      const t=playableTurn(source,v),o=playableTurn(source,old);
      assert.deepEqual(t.options.map(x=>[x.id,x.quality,x.pendingClinicalReview,!!x.repairLine]),o.options.map(x=>[x.id,x.quality,x.pendingClinicalReview,!!x.repairLine]));
      assert.ok(t.options.length>=2);
      assert.ok(t.options.every(x=>x.text.trim() && x.reply?.trim()),t.id);
      assert.deepEqual(niloufarDialogue265(o,old),o);
    }
    assert.match(turn(s,"01",v).cueLabel,/مشاهده/);
    assert.ok(!turn(s,"01",old).cueLabel?.includes("مشاهده"));
    const close=playableTurn(played.turns.at(-1),v);
    assert.ok(close.options.every(o=>/خداحافظ|خدانگهدار|تا دفعه بعد|تا جلسهٔ بعد|دیدار بعد/.test(o.text+" "+o.reply)),close.id);
  }
  assert.equal(total,82);
});
test("first interview follows disclosure, targeted sleep history, direct safety, patient-defined goal and consent to homework",()=>{
  const v=start();
  assert.match(opt(1,"01","A",v).text,/چی شد/);
  assert.doesNotMatch(spoken(turn(1,"02",v)),/شعبانی|زیر نظر/);
  assert.match(opt(1,"02","A",v).text,/خطر جدی/);
  assert.match(turn(1,"03",v).client,/سرپرست.*مامان/);
  for(const o of turn(1,"03",v).options) {
    choose(1,"03",o.id,v);assert.match(note(1,v),/سرپرست.*مادر/);
  }
  assert.doesNotMatch(spoken(turn(1,"05",v)),/دیشب/);
  assert.doesNotMatch(spoken(turn(1,"08",v)),/مردن/);
  assert.match(opt(1,"08","A",v).text,/همین الان.*خودکشی/);
  choose(1,"08","archive255-B",v);
  assert.doesNotMatch(note(1,v),/سابقهٔ اقدام/);
  v.repairs={[id(1,"08")]:"archive255-B"};
  assert.match(note(1,v),/افکار خودکشی.*گزارش نکرد/);
  assert.match(opt(1,"11","A",v).reply,/مامان.*عددها/);
  assert.doesNotMatch(turn(1,"14",v).client,/پزشک|طبیب|علت جسمی/);
  assert.match(opt(1,"14","A",v).text,/پیشنهاد می‌کنم.*پزشک/);
  assert.doesNotMatch(turn(1,"15",v).client,/دفترچه|یادداشت/);
  for(const [answer,expected,end] of [["A","agreed",/یک خط/],["B","declined",/شفاهی بگید/],["C","none",/نوشتن چیزی لازم نیست/]]){
    choose(1,"15",answer,v);assert.equal(niloufarAgreement258(data.sessions[0],v).status,expected);
    assert.match(opt(1,"16","A",v).text,end);
  }
});
test("second and third encounters respect a spoken medical history across real, absent, declined and simulated prior visits",()=>{
  const one=start();choose(1,"14","A",one);finish(1,one);
  const two=start(2,one);
  assert.equal(two.niloufarPhysicianPlan265,true);
  assert.match(opt(2,"03","A",two).reply,/هنوز.*ویزیت نشدم/);
  assert.doesNotMatch(opt(2,"03","A",two).reply,/خبری از نتیجه|وقت دارم برم/);
  choose(2,"03","A",two);finish(2,two);
  const result="بررسی همان زمان";
  for(const [prior,offered] of [[two,true],[{...two,simulated:true},false],[{...two,complete:false},false],[{...two,picks:{}},false],[null,false]]){
    const v=start(3,prior);
    assert.doesNotMatch(spoken(turn(3,"01",v)),/جواب آزمایش رو همراهم آوردم/);
    assert.ok(!note(3,v).includes(result));
    choose(3,"02","B",v);
    assert.ok(!note(3,v).includes(result));
    let four=start(4,finish(3,v));assert.equal(four.niloufarMedicalAccount265,false);
    choose(3,"02","A",v);
    assert.equal(note(3,v).includes(result),offered);
    assert.doesNotMatch(opt(3,"09","A",v).text,/نتیجهٔ پزشکی رو.*شنیدم/);
    four=start(4,finish(3,v));assert.equal(four.niloufarMedicalAccount265,offered);
    const five=start(5,finish(4,four)),six=start(6,finish(5,five)),seven=start(7,finish(6,six));
    assert.equal(seven.niloufarMedicalAccount265,offered);
    assert.equal(turn(7,"04",seven).client.includes("جواب‌ها رو بردم"),offered);
  }
});
test("third encounter follows the actual coffee/sleep report, then bridges family and after-work checking",()=>{
  const two=start(2);
  choose(2,"07","A",two);finish(2,two);
  const qs=new Set();
  for(let seed=0;seed<5;seed++){
    const v=start(3,two,seed);
    qs.add(opt(3,"03","A",v).text);
    assert.match(turn(3,"04",v).client,/تمرکز.*گزارشی.*مالی/);
    assert.match(turn(3,"06",v).client,/مامان/);
    assert.match(turn(3,"07",v).client,/دکتر مامان.*گزارشی/);
    assert.match(opt(3,"07","A",v).reply,/پیام یا سند تازه/);
  }
  assert.equal(qs.size,5);
  choose(2,"07","B",two);finish(2,two);
  const v=start(3,two);assert.doesNotMatch(opt(3,"03","A",v).text,/نوشتید|ثبت کردید/);
  for(const [k,end] of [["A",/کنترل‌های شرکت/],["B",/روی گزارش واقعی تمرین نکنید/],["C",/قراری نذاشتیم/]]){
    choose(3,"08",k,v);assert.match(opt(3,"09","A",v).text,end);
  }
});
test("archive-grade dispositions still need supervision, patient choice and appropriate evidence; the medical path stays open",()=>{
  for(const [path,want] of [["closing","reviewed"],["continued","followup"],["health","supervision"]]){
    const v={...start(7),niloufarCourse258:path};
    for(const source of session(7,v).turns)choose(7,source.id.split("-T")[1],"A",v);
    const source=session(7,v),rows=selections(source,v);
    assert.ok(rows.every(r=>r.picked.reply));
    const file={visits:{6:{...v,complete:true,supervisionReviewed:true}}};
    assert.equal(niloufarOutcome258(data,file).key,want);
    assert.doesNotMatch(turn(7,"04",v).client,/جواب‌ها رو بردم/);
    assert.deepEqual(turn(7,"08",v),turn(7,"08",JSON.parse(JSON.stringify(v))));
    if(path==="closing") {file.visits[6].supervisionReviewed=false;assert.notEqual(niloufarOutcome258(data,file).key,"reviewed");}
  }
});
