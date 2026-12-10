import assert from "node:assert/strict";
import {campaignBackup,validateCampaignBackup,restoreCampaignBackup} from "../../src/saveSupport.ts";
import {calendar,emptyFile,makeVisit} from "../../public/campaign/model.mjs";
import {monthFinance259,sessionReceipt} from "../../public/campaign/finance-259.mjs";
import {dueMonthlyReview} from "../../public/campaign/monthly-259.mjs";

// Exercise the same export, admission, UUID restore and rollback functions as
// SavePanel. A private in-memory Storage isolates the test from players' saves.
const data=new Map();
let remainingWrites=null;
Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
  get length(){return data.size;},
  key:index=>[...data.keys()][index] ?? null,
  getItem:key=>data.get(key) ?? null,
  setItem(key,value){if(remainingWrites!==null && remainingWrites--===0)throw Error("quota");data.set(key,value);},
  removeItem:key=>data.delete(key)
}});
const prefix="ravanplus-campaign-review-v1:",put=(id,key,obj)=>localStorage.setItem(prefix+id+":"+key,JSON.stringify(obj));
const caseSummary={id:"AD-02",trackId:"adult",chapter:1,arrivalWeekInChapter:2,sessionCount:8};
const slots=calendar([caseSummary],259);
const summaries=[];
const totals=({gross,center,share,expenses,net})=>({gross,center,share,expenses,net});

for(const edition of [248,258,259]){
  const id="source-"+edition,file=emptyFile(),schedule=calendar([caseSummary],edition);
  for(const [index,s] of schedule.entries()){
    const visit=makeVisit(file.visits[index-1],51);
    Object.assign(visit,{complete:true,started:true,supervisionReviewed:true,reviewVersion:edition,cursor:1,note:"یادداشت نمونه",supervisionNote:"قرار سوپرویژن",picks:{["AD-02-S"+String(s.v+1).padStart(2,"0")+"-T01"]:"A"}});
    if(edition===259)visit.finance=sessionReceipt(s.v===7?70:10);
    file.visits[s.v]=visit;
  }
  const files={"AD-02":file},office={expenses:[{week:4,label:"ملزومات",amount:5}]};
  if(edition===259){
    const month1=monthFinance259(schedule,files,office,1);
    office.monthlyStart=1;
    office.monthlyReviews={1:{completed:true,step:3,reflection:"مرور تصمیم ثبت‌شده",priority:"interview",plan:"شنیدن یک نمونه",when:"در دیدار بعد",result:"usual",bill:totals(month1),at:"2026-12-10T00:00:00Z"},2:{step:1,reflection:"پیش‌نویس واقعی",exercisePassed:false}};
  }
  put(id,"adult:AD-02",file);put(id,"adult:office",office);put(id,"adult:scheduleEdition",edition);
  put(id,"adult:view",{screen:"desk",tab:"learn",monthly:2});
  const exported=JSON.parse(JSON.stringify(campaignBackup(id)));
  validateCampaignBackup(exported);
  let restoredId;restoreCampaignBackup(exported,newId=>{restoredId=newId;});
  assert.ok(restoredId && restoredId!==id);
  const restored=campaignBackup(restoredId);
  assert.deepEqual(restored,exported);
  assert.deepEqual(restored["adult:AD-02"],file);
  assert.deepEqual(restored["adult:office"],office);
  assert.equal(restored["adult:scheduleEdition"],edition,"A portable save preserves the calendar assigned to the original game");
  const restoredSlots=calendar([caseSummary],restored["adult:scheduleEdition"]);
  assert.equal(restoredSlots.at(-1).week,schedule.at(-1).week);
  for(const month of [1,2,3]){
    assert.deepEqual(monthFinance259(restoredSlots,{"AD-02":restored["adult:AD-02"]},restored["adult:office"],month),monthFinance259(schedule,files,office,month));
  }
  if(edition===259){
    assert.equal(dueMonthlyReview(restoredSlots,files,restored["adult:office"]).month,2);
    for(const changed of [
      x=>{x["adult:office"].monthlyReviews[1].bill.net++;},
      x=>{x["adult:AD-02"].visits[0].finance.cost=-2;},
      x=>{x["adult:office"].monthlyReviews[1].plan="";},
      x=>{x["adult:office"].expenses[0].amount=-1;}
    ]){const bad=structuredClone(exported);changed(bad);assert.throws(()=>validateCampaignBackup(bad));}
    const before=[...data];remainingWrites=1;
    assert.throws(()=>restoreCampaignBackup(exported,()=>assert.fail("incomplete write was accepted")),/quota/);
    remainingWrites=null;assert.deepEqual([...data],before);
    assert.throws(()=>restoreCampaignBackup(exported,()=>{throw Error("apply failed");}),/apply failed/);
    assert.deepEqual([...data],before);
  }
  summaries.push({edition,restoredWeek:restoredSlots.at(-1).week,balance:monthFinance259(schedule,files,office).net});
}
// Backups exported before the calendar metadata was added are still accepted.
const old=campaignBackup("source-258");
delete old["adult:scheduleEdition"];
validateCampaignBackup(old);
assert.equal(slots.at(-1).week,8);
console.log(JSON.stringify({roundTrips:summaries,oldMissingEditionAccepted:true,inconsistentReceiptRejected:true,monthlyDraftPreserved:true,failedRestoreRolledBack:true}));
