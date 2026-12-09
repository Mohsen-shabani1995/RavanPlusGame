import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {playableTurn} from "../../public/campaign/model.mjs";
import {continuityTurn258} from "../../public/campaign/continuity-258.mjs";
const base=new URL("../../public/",import.meta.url);
const json=async relative=>JSON.parse(await readFile(new URL(relative,base),"utf8"));
const casesSeen=new Set(), changedCases=new Set(), counts={turns:0,checkpoints:0,restored:0,protectedContexts:0};
const states=["none","unknown","done","partial","barrier","declined"];
const remaining={}, stateChanges=Object.fromEntries(states.map(state=>[state,0]));
let raha;
const untouchedPrompt=/^(?:دوست دارم درباره چیزی که تا اینجا|پیش از پایان این دیدار، دوست دارم|جلسه قبل تمرینی برای فاصله دو دیدار|پیش از رفتن دوست دارم روشن کنیم)/;
for(const track of ["adult","child","couples"]){
  for(const name of await readdir(new URL("campaign-data/"+track+"/",base))){
    if(!name.endsWith(".json") || ["AD-01.json","AD-02.json"].includes(name))continue;
    const data=await prepareCampaignCase(await json("campaign-data/"+track+"/"+name),file=>json("campaign/"+file));
    casesSeen.add(data.id);
    if(data.id==="AD-03")raha=data;
    for(const session of data.sessions){
      for(const source of session.turns){
        counts.turns++;
        for(const state of states){
          const old={reviewVersion:255,picks:{},priorEvidence:null,interval:state}, current={...old,reviewVersion:258};
          const prior=playableTurn(source,old);
          const revised=continuityTurn258(source,prior,current,session);
          assert.equal(revised.id,source.id);
          assert.strictEqual(continuityTurn258(source,prior,old,session),prior);
          if(revised!==prior){
            stateChanges[state]++;
            assert.equal(revised.options.length>=2,true);
            assert.equal(revised.options.every(o=>o.text && o.reply && o.feedback),true);
            if(revised.continuity258==="spoken"){
              assert.deepEqual(revised.options.map(o=>[o.id,o.quality]),prior.options.map(o=>[o.id,o.quality]));
              assert.equal(revised.options.every(o=>o.replyKind==="speech"),true);
              assert.equal(new Set(revised.options.map(o=>o.reply)).size,revised.options.length);
            }
            if(revised.continuity258==="checkpoint"){
              assert.ok(revised.cueLabel && !!revised.direction);
              assert.deepEqual(revised.options.map(o=>[o.id,o.quality]),prior.options.map(o=>[o.id,o.quality]));
              assert.ok(revised.options.every(o=>!o.chartEntry));
              // Suppressed source outcomes and unearned labels cannot re-enter the clinical chart.
              for(const opt of revised.options){
                if(opt.replyKind==="observation")assert.equal(opt.choiceKind,"action");
                if(opt.needsReview)assert.ok(opt.reviewAlternative);
              }
            }
            if(state==="none"){
              changedCases.add(data.id);
              if(revised.continuity258==="checkpoint")counts.checkpoints++;
              else counts.restored++;
            }
          }else if(state==="none" && untouchedPrompt.test(revised.client))remaining[revised.id]=revised.client;
          if(prior.options.some(o=>o.repairLine || o.pendingClinicalReview || o.safetyNotice)){
            assert.equal(revised,prior);
            if(state==="none")counts.protectedContexts++;
          }
        }
      }
    }
  }
}
assert.equal(casesSeen.size,83);
assert.ok(counts.checkpoints>450);
assert.ok(counts.restored>=47);
assert.ok(counts.protectedContexts>0);
function matchScene(s,t,priorTurn,pick,text,interval){
  const session=raha.sessions[s-1],source=session.turns[t-1];
  const visit={reviewVersion:258,picks:{},priorEvidence:priorTurn?{turn:priorTurn,pick,text}:null,interval};
  const previous=playableTurn(source,{...visit,reviewVersion:255});
  return continuityTurn258(source,previous,visit,session);
}
const email="AD-03-S03-T10", diary="AD-03-S01-T15";
for(const [s,t,p,task] of [[4,2,email,"ارسال ایمیل کم‌حساسیت پس از یک وارسی"],[2,3,diary,"یادداشت دربارهٔ دفعات و زمان وارسی"]]){
  const restored=matchScene(s,t,p,"A",task,"done");
  assert.ok(!restored.cueLabel);
  assert.equal(restored.options.length,4);
  for(const wrong of [["AD-04-S03-T10","A",task,"done"],[p,"A","قرار متفاوت","done"],[p,"C",task,"done"],[p,"A",task,"barrier"],[null,null,null,"done"]]){
    const guarded=matchScene(s,t,...wrong);
    assert.ok(guarded.cueLabel);
    assert.notEqual(guarded.client,restored.client);
  }
}
const session=raha.sessions[1],source=session.turns[2];
const visit={reviewVersion:258,picks:{[session.turns[1].id]:"A"},priorEvidence:null,interval:"none",priorChart:["یادداشت قبلی"]};
const prior=playableTurn(source,{...visit,reviewVersion:255});
const withChart=continuityTurn258(source,prior,visit,session);
assert.match(withChart.direction,/یادداشت قبلی/);
const without=continuityTurn258(source,prior,{...visit,priorChart:[]},session);
assert.ok(!without.direction.includes("یادداشت قبلی"));
console.log(JSON.stringify({cases:casesSeen.size,caseFilesWithOriginalBridge:changedCases.size,...counts,stateChanges,unreplacedExactBridgeCount:Object.keys(remaining).length,unreplacedExamples:Object.keys(remaining).slice(0,12)}));
