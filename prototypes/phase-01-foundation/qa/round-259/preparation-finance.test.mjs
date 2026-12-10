import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit,selections} from "../../public/campaign/model.mjs";
import {authoredPlans,preparationGoals259,refreshDraftGoals} from "../../public/campaign/preparation-259.mjs";
import {credits,monthFinance259,sessionReceipt} from "../../public/campaign/finance-259.mjs";

const json=async path=>JSON.parse(await readFile(new URL("../../public/"+path,import.meta.url),"utf8"));
const index=await json("campaign-data/index.json");
let sessions=0, goals=0, longest=0, shortest=Infinity;
for(const c of index.cases){
  const data=await prepareCampaignCase(await json("campaign-data/"+c.path),f=>json("campaign/"+f));
  for(const raw of data.sessions){
    const v=makeVisit(null,9), s=sessionForVisit(raw,v);
    const custom=authoredPlans(s,v);
    const plan=preparationGoals259(s,custom,t=>playableTurn(t,v));
    assert.ok(plan.length>=Math.min(s.turns.length,2),s.id+" goals");
    assert.equal(new Set(plan.map(p=>p.label)).size,plan.length,s.id);
    assert.equal(new Set(plan.map(p=>p.turnId)).size,plan.length,s.id);
    for(const p of plan){
      assert.ok(s.turns.some(t=>t.id===p.turnId),p.turnId);
      assert.doesNotMatch(p.label,/پیگیری این گفته|سلام وقتتون|سلام آقای دکتر|اسباب‌بازی‌ها رفته/u,p.label);
    }
    for(const t of s.turns){
      const line=playableTurn(t,v);
      if(line.options.length)v.picks[t.id]=line.options[0].id;
    }
    assert.equal(selections(s,v).length,s.turns.length,s.id+" final turn reachable");
    if(s.turns.length)shortest=Math.min(shortest,s.turns.length);
    longest=Math.max(longest,s.turns.length);goals+=plan.length;sessions++;
  }
}
assert.ok(longest>15,"long consultations must retain their final turns");
const old="پیگیری این گفته در بخش ۱ · «سلام…»";
const plans=[{label:"مرور خواب",turnId:"x"}];
assert.deepEqual(refreshDraftGoals({priorities:[old],priorityLinks:[{label:old,turnId:"x"}]},plans),{priorities:["مرور خواب"],priorityLinks:plans});
assert.deepEqual(refreshDraftGoals({priorities:[old]},plans),{priorities:[],priorityLinks:[]});

const visits=[{complete:true,picks:{z:"A"},finance:sessionReceipt("۱۰")},
  {complete:true,picks:{z:"B"}},{complete:true,simulated:true,picks:{z:"A"}},
  {complete:false,picks:{x:"B"}},{complete:true,picks:{x:"D"},finance:sessionReceipt("٠")},
  {complete:true,picks:{}}];
const slots=visits.map((_,v)=>({caseId:"A",v,week:v<2?4:5}));
const office={expenses:[{label:"ملزومات",amount:7,week:4},{label:"ثبت‌شده",amount:2,week:5}]};
function bill(month){return monthFinance259([...slots,slots[0]],{A:{visits}},office,month);}
assert.equal(bill(1).gross,200);assert.equal(bill(1).center,100);assert.equal(bill(1).expenses,17);assert.equal(bill(1).net,83);
assert.equal(bill(2).net,48);assert.equal(bill().net,131);assert.equal(bill().receipts.length,3);
for(const value of ["","-5","1.4","۱۲تومان","1e3",null])assert.equal(credits(value),null);
assert.equal(credits(" ۱٢3 "),123);
console.log(JSON.stringify({cases:index.cases.length,sessions,goals,shortest,longest,financialChecks:"passed"}));
