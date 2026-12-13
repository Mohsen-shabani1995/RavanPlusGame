import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,sessionForVisit,playableTurn,clinicalEntries,outcome} from "../../public/campaign/model.mjs";
import {choicePreview268} from "../../public/campaign/choice-preview-268.mjs";
import {kamranRecord,kamranStep,transferSummary,advanceKamranRequest,recordKamranRequest,kamranAgreement,priorPractice} from "../../public/campaign/kamran-continuity.mjs";

const json=file=>JSON.parse(readFileSync(new URL(file,import.meta.url),"utf8"));
const data=await prepareCampaignCase(json("../../public/campaign-data/adult/AD-09.json"));
const fresh=prior=>({...makeVisit(prior,20),kamranRevision:1});
const reopen=v=>JSON.parse(JSON.stringify(v));
const [one,two]=data.sessions.map(s=>sessionForVisit(s,fresh()));
const t=(session,id,v)=>playableTurn(session.turns.find(turn=>turn.id.endsWith("-"+id)),v);
const pick=(session,id,v,option)=>t(session,id,v).options.find(o=>o.id===option);
const auth= "AD-09-S02-T06",request="AD-09-S02-T07";
function send(a,b) {
  const v=fresh();
  v.picks={[auth]:a,[request]:b};
  recordKamranRequest(v);
  return reopen(v);
}
test("Consent, dispatch, receipt and acknowledgement are independent for all 16 pairs",()=>{
  for(const a of "ABCD") for(const b of "ABCD") {
    const v=send(a,b), legalPair=a==="A"&&b==="A";
    assert.equal(kamranRecord(v).consent,a==="A");
    assert.equal(kamranRecord(v).sent,legalPair);
    advanceKamranRequest(v,"inform");
    assert.equal(kamranRecord(v).appointment,null);
    assert.equal(kamranStep(v),legalPair?"receipt":null);
    advanceKamranRequest(v,"receipt");
    assert.equal(kamranRecord(reopen(v)).accepted,legalPair);
    assert.equal(kamranRecord(v).appointment,null);
    for (const id of ["T09","T11"]) assert.doesNotMatch(t(two,id,v).client,/هفتهٔ بعد|هفتهٔ آینده/);
    advanceKamranRequest(v,"inform");
    const r=kamranRecord(reopen(v));
    assert.equal(r.confirmed,legalPair);
    assert.equal(!!r.appointment,legalPair);
    assert.equal(r.partnerContactAuthorized,false);
    if(!legalPair)assert.doesNotMatch(transferSummary(v),/همین ساعت/);
  }
});
test("An unanswered request and a conflicting or old save cannot imply a slot",()=>{
  const v=send("A","A");
  advanceKamranRequest(v,"wait");
  advanceKamranRequest(v,"receipt");
  advanceKamranRequest(v,"inform");
  assert.equal(kamranRecord(v).accepted,false);
  const mixed={...v,kamranReceipt:true,kamranInformed:true,kamranAgreed:true};
  assert.equal(kamranRecord(mixed).appointment,null);
  for (const prior of [{kamranRevision:undefined},{kamranOriginal:{[auth]:"A",[request]:"A"}},{simulated:true}]) {
    assert.equal(kamranRecord({...mixed,kamranWaiting:false,...prior}).confirmed,false);
  }
  const historical={...fresh(),kamranOriginal:{[auth]:"B",[request]:"A","AD-09-S02-T09":"A","AD-09-S02-T11":"A"}};
  historical.picks={...historical.kamranOriginal};
  for (const id of ["T07","T09","T11"]) {
    assert.doesNotMatch(pick(two,id,historical,"A").reply,/هفته آینده|همین ساعت/);
    assert.doesNotMatch(t(two,id,historical).client,/هفته آینده|همین ساعت/);
  }
});
test("Agreement to assessment follows the heard response and never authorizes transfer",()=>{
  for (const c of "ABCD") {
    const v=fresh(),id="AD-09-S01-T04";
    v.picks[id]=c;
    const consent=()=>clinicalEntries(one,v).some(x=>x.includes("برای شروع ارزیابی"));
    assert.equal(consent(),c==="A");
    if(c!=="A"){
      assert.ok(pick(one,"T04",v,c).repairReply);
      v.repairs={[id]:c};
      assert.equal(consent(),true);
    }
    assert.equal(kamranRecord(v).consent,false);
  }
});
test("Practice requires an actual agreement. Spoken evidence is separate from written work",()=>{
  for(const c of "ABCD"){
    const prior=fresh();
    prior.picks["AD-09-S01-T12"]=c;
    prior.homework=kamranAgreement(one,prior);
    assert.equal(priorPractice(fresh(prior)),false);
    prior.complete=true;
    const v=fresh(reopen(prior));
    assert.equal(priorPractice(v),c==="A");
    const opening=t(two,"T01",v).client;
    if(c!=="A"){
      assert.doesNotMatch(opening,/متوجه شدم|چیزی ننوشتم|مکث کردم/);
      assert.doesNotMatch(pick(two,"T03",v,"review-0").reply,/صبر کردم|مکث کردم/);
    }else{
      assert.match(opening,/متوجه شدم/);
      assert.doesNotMatch(opening,/صبر کردم|مکث کردم/);
      v.picks["AD-09-S02-T03"]="review-1";
      assert.doesNotMatch(clinicalEntries(two,v).join(" "),/مکث کرد/);
      v.picks["AD-09-S02-T03"]="review-0";
      assert.match(clinicalEntries(two,v).join(" "),/ثبت کتبی انجام نشد/);
      for(const interval of ["barrier","declined"]){
        v.interval=interval;
        assert.doesNotMatch(clinicalEntries(two,v).join(" "),/مکث کرد/);
      }
    }
  }
});
test("An unclear current report is never presented as a negative response",()=>{
  for(const c of "ABCD"){
    const v=fresh();v.picks["AD-09-S02-T04"]=c;
    const chart=clinicalEntries(two,v).join(" ");
    assert.equal(chart.includes("را رد کرد"),c==="A");
    if(c!=="A"){
      assert.match(chart,/پاسخ مشخصی/);
      assert.match(t(two,"T05",v).client,/هنوز مطمئن نیستم/);
    }
  }
});
test("None of the closing options erases a confirmed transfer or marks treatment successful",()=>{
  for(const status of ["wait","confirm"])for(const last of t(two,"T12",fresh()).options){
    const v=send("A","A");
    if(status==="wait")advanceKamranRequest(v,"wait");
    else {advanceKamranRequest(v,"receipt");advanceKamranRequest(v,"inform");}
    v.picks["AD-09-S02-T11"]="D";v.picks["AD-09-S02-T12"]=last.id;
    v.cursor=two.turns.length;v.complete=true;
    const record=kamranRecord(reopen(v));
    assert.equal(record.assessmentEnded,true);
    assert.equal(record.confirmed,status==="confirm");
    assert.equal(record.partnerContactAuthorized,false);
    assert.equal(record.contactPreference,null);
    assert.equal(record.treatmentOutcome,"unknown");
    assert.equal(outcome(data,{visits:{0:{complete:true},1:v}}).key,"unknown");
    assert.ok(clinicalEntries(two,v).includes(transferSummary(v)));
  }
});
test("26 decisions, 99 original IDs, equal initial word counts and unchanged assessment weights",()=>{
  const expected=json("match.json").rows;
  const ids=[];
  for(const [index,s] of [one,two].entries()) for(const source of s.turns){
    const turn=playableTurn(source,fresh()),prior=playableTurn(source,{...fresh(),reviewVersion:267});
    assert.deepEqual(turn.options.map(o=>[o.id,o.quality]),prior.options.map(o=>[o.id,o.quality]));
    const limit=choicePreview268(turn.options,268,"AD-09",index);
    const words=turn.options.map(o=>Math.min(limit??Infinity,o.text.trim().split(/\s+/u).length));
    assert.equal(new Set(words).size,1);
    for(const opt of turn.options)ids.push(turn.id+"/"+opt.id);
  }
  assert.equal(one.turns.length+two.turns.length,26);
  assert.equal(ids.length,99);
  assert.deepEqual(ids.sort(),expected.map(r=>r.id).sort());
  assert.ok(data.gaps.some(g=>g.session===2 && g.turn===8 && g.reason==="conditionalScene"));
});
