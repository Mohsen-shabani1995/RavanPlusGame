import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit,clinicalEntries} from "../../public/campaign/model.mjs";
import {arashRaha265} from "../../public/campaign/arash-raha-265.mjs";
const base=new URL("../../public/",import.meta.url);
const get=async name=>JSON.parse(await readFile(new URL(name,base),"utf8"));
const cases={};
for(const id of ["AD-02","AD-03"])cases[id]=await prepareCampaignCase(await get("campaign-data/adult/"+id+".json"),name=>get("campaign/"+name));
const state=extra=>({...makeVisit(null,18),reviewVersion:265,...extra});
function pair(src,v){
 const old=playableTurn(src,{...v,reviewVersion:264});
 return [old,arashRaha265(src,old,v)];
}
function read(id,v=state()){
 const s=cases[id.slice(0,5)].sessions[Number(id.slice(7,9))-1];
 return pair(sessionForVisit(s,v).turns.find(t=>t.id===id),v)[1];
}
const lines=(turn)=>[turn.client,...turn.options.flatMap(o=>[o.text,o.reply])].join(" ");
test("every visit retains turn and option identities and grades, and every ending has therapist speech",()=>{
 for(const data of Object.values(cases)){
  for(const session of data.sessions){
   const v=state(), played=sessionForVisit(session,v);
   for(const src of played.turns){
    const [old,edited]=pair(src,v);
    assert.equal(arashRaha265(src,old,{...v,reviewVersion:264}),old);
    assert.deepEqual(edited.options.map(o=>[o.id,o.quality,o.needsReview]),old.options.map(o=>[o.id,o.quality,o.needsReview]),src.id);
    assert.equal(edited.id,old.id);
    assert.ok(edited.options.every(o=>o.text?.trim()&&o.reply?.trim()),src.id);
    if(src===played.turns.at(-1))assert.ok(edited.options.every(o=>o.closingLine265?.length>25),src.id);
   }
  }
 }
});
test("first-person privacy answer is a patient reply and undisclosed family history stays out of intake choices and chart",()=>{
 for(const n of ["01","02"]){
  const t=read("AD-02-S01-T"+n);
  assert.doesNotMatch(lines(t),/فقدان|پدر|بابا|خانم|همسر|سوگ/u);
  assert.doesNotMatch(t.options.map(o=>o.chartEntry).join(" "),/همسر|سوگ/u);
 }
 assert.match(read("AD-02-S01-T03").client,/بابام/u);
 assert.match(read("AD-02-S01-T06").client,/خانمم/u);
 const choice=(id,k)=>read(id).options.find(o=>o.id===k);
 assert.match(choice("AD-02-S01-T01","A").text,/زیر نظر دکتر شعبانی/u);
 assert.match(choice("AD-02-S01-T01","A").reply,/ممنون که گفتید/u);
 assert.match(choice("AD-02-S01-T07","A").text,/آشپزی|غذا پختن/u);
 assert.match(choice("AD-02-S01-T15","A").closingLine265,/همسرتون/u);
 assert.doesNotMatch(read("AD-03-S01-T01").client,/اجاق|قفل|چک|وسواس/u);
 assert.doesNotMatch(read("AD-03-S01-T01").options.map(o=>o.text).join(" "),/اجاق|قفل|چک|وسواس/u);
});
test("Arash's week, meal, work and direct safety question stay in their respective encounters",()=>{
 assert.doesNotMatch(read("AD-02-S02-T01").options.map(o=>o.text).join(" "),/هفته در مجموع چطور/u);
 assert.doesNotMatch(read("AD-02-S02-T04").options.map(o=>o.text).join(" "),/گزارش/u);
 assert.match(read("AD-02-S02-T06").client,/آشپزخونه.*شرکت/u);
 for(const id of ["AD-02-S01-T13","AD-02-S02-T11"]){
  const t=read(id);
  assert.match(t.options.find(o=>o.id==="A").text,/خودکشی/u);
  assert.doesNotMatch(t.options.flatMap(o=>[o.text,o.repairLine]).join(" "),/مردن/u);
  assert.ok(t.options.filter(o=>o.id!=="A").every(o=>o.repairLine?.includes("خودکشی") && o.repairReply),id);
 }
});
test("Raha's incomplete safety inquiries require the spoken repair and only the reported facts are entered",()=>{
 const id="AD-03-S01-T13", t=read(id);
 assert.match(t.client,/بیدار نشم/u);
 for(const key of ["B","C","D"]){
  const o=t.options.find(o=>o.id===key);
  assert.ok(o.repairLine.includes("خودکشی")&&o.repairReply.includes("قصد")&&o.repairChart.includes("پس از پرسش مجدد"));
 }
 assert.doesNotMatch(t.options.find(o=>o.id==="A").chartEntry,/ایمنی تأیید|فاقد خطر/u);
});
test("the live follow-up uses only the previous agreed plan and the actual between-session report",()=>{
 const previous=[14,10,9,9,10,10,10];
 for(let n=2;n<=8;n++){
  const prior="AD-02-S0"+(n-1)+"-T"+String(previous[n-2]).padStart(2,"0");
  const session=cases["AD-02"].sessions[n-1], src=session.turns.find(t=>t.id.endsWith("-T02"));
  const live=(priorEvidence,interval)=>playableTurn(src,state({priorEvidence,interval}));
  const best=(t)=>t.options.find(o=>o.id==="A");
  const observed=new Set();
  for(const interval of ["done","partial","barrier","unknown","declined"]){
   const t=live({turn:prior,pick:"agree-258"},interval);
   observed.add(best(t).text);
   if(n===2&&interval==="barrier")assert.match(best(t).chartEntry,/کارنامه/u);
   if(n===3&&interval==="partial")assert.match(best(t).text,/تلفن/u);
   if(n===3&&interval==="declined")assert.match(best(t).text,/فشار شرکت/u);
  }
  assert.equal(observed.size,5,src.id);
  const absent=live(null,"done");
  assert.equal(best(live({turn:prior,pick:"decline-258"},"done")).text,best(absent).text);
  assert.equal(best(live({turn:prior.slice(0,-2)+"01",pick:"agree-258"},"done")).text,best(absent).text);
 }
});
test("Raha's optional disclosures follow rapport and safety facts enter the chart only when heard",()=>{
 const id="AD-03-S01-T", s=cases["AD-03"].sessions[0];
 const live=(n,picks)=>playableTurn(s.turns.find(t=>t.id===id+n),state({picks}));
 const best=t=>t.options.find(o=>o.id==="A");
 assert.doesNotMatch(best(live("05",{})).reply,/عکس/u);
 assert.match(best(live("05",{[id+"03"]:"A"})).reply,/عکس/u);
 assert.doesNotMatch(lines(live("09",{})),/خواهر/u);
 for(const credible of [{[id+"03"]:"A",[id+"05"]:"A"},{[id+"07"]:"A",[id+"08"]:"A"}])assert.match(live("09",credible).client,/خواهر/u);
 const picks={[id+"13"]:"D"}, repair=live("13",picks).options.find(o=>o.id==="D").repairChart;
 assert.ok(!clinicalEntries(s,state({picks})).includes(repair));
 assert.ok(!clinicalEntries(s,state({picks,repairs:{[id+"13"]:"B"}})).includes(repair));
 assert.ok(clinicalEntries(s,state({picks,repairs:{[id+"13"]:"D"}})).includes(repair));
});
test("early Raha choices conceal the answer-length cue while retaining confidentiality and direct risk questions",()=>{
 const words=s=>s.trim().split(/\s+/u).length;
 for(const draft of [{},{"AD-03-S01-T03":"A","AD-03-S01-T05":"A"}]){
  const v=state({picks:draft});
  for(const raw of cases["AD-03"].sessions.slice(0,2)){
   for(const src of sessionForVisit(raw,v).turns){
    const t=playableTurn(src,v), strong=t.options.filter(o=>o.quality==="optimal");
    if(strong.length!==1)continue;
    const others=t.options.filter(o=>o!==strong[0]).map(o=>words(o.text)).sort((a,b)=>a-b);
    const median=(others[Math.floor((others.length-1)/2)]+others[Math.floor(others.length/2)])/2;
    assert.ok(words(strong[0].text)<2*median,t.id);
   }
  }
  assert.match(read("AD-03-S01-T01",v).options.find(o=>o.id==="A").text,/خصوصی.*دکتر شعبانی.*خطر جدی/u);
  assert.match(read("AD-03-S01-T13",v).options.find(o=>o.id==="A").text,/خودکشی.*قصد.*برنامه/u);
 }
});
