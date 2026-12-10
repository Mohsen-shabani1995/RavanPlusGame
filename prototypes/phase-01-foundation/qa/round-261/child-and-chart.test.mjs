import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {clinicalEntries, makeVisit, playableTurn, sessionForVisit} from "../../public/campaign/model.mjs";
import {authoredPlans, preparationGoals259} from "../../public/campaign/preparation-259.mjs";

const read=async path=>JSON.parse(await readFile(new URL("../../public/"+path,import.meta.url),"utf8"));
async function encounter(path, number, edition=261){
  const data=await prepareCampaignCase(await read("campaign-data/"+path+".json"),name=>read("campaign/"+name));
  const visit={...makeVisit(null,8),reviewVersion:edition};
  const session=sessionForVisit(data.sessions[number-1],visit);
  return {visit,session,turns:session.turns.map(turn=>playableTurn(turn,visit))};
}

test("Rayan's ten playable turns show named speakers and maintain saved 259 choices", async ()=>{
  const path="child/CH-01";
  const old=await encounter(path,2,259),current=await encounter(path,2);
  assert.equal(current.turns.length,10);
  assert.equal(current.turns.flatMap(t=>t.options).length,38);
  for(const [i,t] of current.turns.entries()){
    assert.deepEqual(t.options.map(o=>o.id),old.turns[i].options.map(o=>o.id));
    assert.match(t.client,/^(رایان|مریم \(مادر\)):/u);
    for(const o of t.options){
      assert.ok(o.feedback?.trim(),t.id+"/"+o.id);
      assert.match(o.reply,/^(رایان|مریم(?: \(مادر\))?):/u);
    }
  }
  assert.ok(!current.turns[3].client.includes("پدیدارشناختی"));
  assert.ok(old.turns[3].client.includes("پدیدارشناختی"));
  assert.ok(current.turns[0].options.find(o=>o.id==="C").repairReply.includes("مامانم"));
  assert.match(current.turns[1].options.find(o=>o.id==="A").reply,/مریم \(مادر\):.*\nرایان:/u);
  assert.ok(current.turns[8].client.startsWith("مریم (مادر)"));
  assert.match(current.turns[8].options.find(o=>o.id==="review-0").chartEntry,/مادر دید/u);
  const end=current.turns.at(-1).options.find(o=>o.id==="A");
  for(const [i,id] of [[0,"A"],[0,"D"],[7,"A"],[8,"review-0"],[9,"A"]]){
    assert.equal(current.turns[i].options.find(o=>o.id===id).quality,null);
  }
  assert.ok(current.turns[0].options.find(o=>o.id==="D").needsReview);
  assert.equal(current.turns[8].options[1].reviewAlternative,current.turns[8].options[0].text);
  assert.match(end.reply,/مریم \(مادر\):.*\nرایان:/u);
  assert.ok(!end.text.includes("هیچ نشانه"));
  const plans=preparationGoals259(current.session,authoredPlans(current.session,current.visit),t=>playableTurn(t,current.visit));
  assert.deepEqual(plans.map(p=>p.turnId),[1,3,8].map(i=>current.turns[i].id));
  assert.match(plans[2].label,/مادر.*جدا از گفتهٔ رایان/u);
  current.visit.picks[current.turns.at(-1).id]="A";
  assert.deepEqual(clinicalEntries(current.session,current.visit),[end.chartEntry]);
});

test("the two chart decisions distinguish reported intentions from observed outcomes",async ()=>{
  for(const [path,number,index,content] of [
    ["couples/CP-14",11,7,"مونا"],["child/CH-22",12,8,"یک ماه"]
  ]){
    const {turns,visit,session}=await encounter(path,number);
    const t=turns[index],old=(await encounter(path,number,259)).turns[index];
    assert.equal(t.cueLabel,"شاهد پرونده");
    assert.ok(t.client.includes(content));
    assert.deepEqual(t.options.map(o=>o.id),old.options.map(o=>o.id));
    assert.equal(old.continuity258,"checkpoint");
    for(const o of t.options){
      visit.picks[t.id]=o.id;
      assert.equal(o.quality,null);
      assert.equal(o.replyKind,"observation");
      if(o.id==="review-0")assert.deepEqual(clinicalEntries(session,visit),[o.chartEntry]);
      else{
        assert.deepEqual(clinicalEntries(session,visit),[]);
        assert.equal(o.needsReview,true);
        assert.ok(o.reviewAlternative.includes(content));
      }
    }
  }
});
