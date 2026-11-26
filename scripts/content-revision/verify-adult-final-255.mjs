import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {adultFinalAgreement,adultFinalOpeningContext} from "../../prototypes/phase-01-foundation/public/campaign/adult-final-review.mjs";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {clinicalEntries,makeVisit,playableTurn} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {chartAgreement027} from "../../prototypes/phase-01-foundation/public/campaign/choices-027.mjs";

const root=new URL("../../",import.meta.url);
const json=async path=>JSON.parse(await readFile(new URL(path,root),"utf8"));
const cases=new Map();
async function gameCase(id){
  if(!cases.has(id))cases.set(id,await prepareCampaignCase(await json("prototypes/phase-01-foundation/public/campaign-data/adult/"+id+".json")));
  return cases.get(id);
}
async function source(id){
  const session=(await gameCase(id.slice(0,5))).sessions.find(s=>s.id===id.slice(0,9));
  return session.turns.find(t=>t.id===id);
}
const ctx=extra=>({...makeVisit(null,101),reviewVersion:255,...extra});
const visit=ctx({});
let repaired=0,reasons=0;
for(const row of (await json("docs/content-revision/round-249/MISSING-REPLIES.json")).scenes.filter(s=>s.case.startsWith("AD-"))){
  const question=await source(row.turn);
  for(const [key] of row.missing){
    const recorded=playableTurn(question,ctx({reviewVersion:248})).options.find(o=>o.id===key);
    const current=playableTurn(question,visit).options.find(o=>o.id===key);
    assert.ok(!recorded.reply?.trim(),row.turn+"/"+key+" fixture is not missing in edition 248");
    assert.ok(current?.reply?.trim() && current.feedback?.trim(),row.turn+"/"+key+" still missing");
    assert.equal(current.quality,recorded.quality,row.turn+"/"+key+" grade changed");
    repaired++;
  }
}
for(const row of (await json("docs/content-revision/round-249/SUPERVISION-GAPS.json")).scenes.filter(s=>s.case.startsWith("AD-"))){
  for(const [key] of row.choices){
    assert.ok(playableTurn(await source(row.turn),visit).options.find(o=>o.id===key)?.feedback?.trim(),row.turn+"/"+key);
    reasons++;
  }
}
assert.equal(repaired,394);
assert.equal(reasons,7);

let intervals=0;
for(const id of ["AD-20","AD-21"]){
  for(const index of [2,3]){
    const previousSession=(await gameCase(id)).sessions[index-1];
    const opening=(await gameCase(id)).sessions[index].turns[0];
    const ref=previousSession.id+"-T07";
    const previous=ctx({complete:true,picks:{[ref]:"A"}});
    previous.homework=adultFinalAgreement(previousSession,previous) || chartAgreement027(previousSession,previous);
    for(const interval of ["done","partial","barrier","declined","unknown"]){
      const next={...makeVisit(previous,102),interval};
      Object.assign(next,adultFinalOpeningContext(id,index,previous,next));
      assert.equal(next.adultExerciseReport,interval);
      const turn=playableTurn(opening,next);
      const answer=turn.options.find(o=>o.id==="A" || o.id==="review-0");
      assert.ok(answer?.reply && answer.feedback,opening.id+" "+interval);
      if(id==="AD-20"){
        assert.equal(/[۵۶۸]٫[۶۷۱۵]/u.test(turn.client),interval==="done",opening.id+" numbers without full diary");
      }else if(interval!=="done"){
        assert.doesNotMatch(turn.client,/مدیرم تشکر|۵ روز از ۷|هیچ اتفاق فاجعه‌باری/);
      }
      intervals++;
    }
    for(const [past,state] of [[{...previous,simulated:true},"unrecorded"],[{...previous,complete:false},"unrecorded"],
      [{...previous,picks:{[ref]:"B"}},"none"],[{...previous,homework:{...previous.homework,ref:"wrong"}},"unknown"]]){
      const next={...makeVisit(past,103),interval:"done"};
      assert.equal(adultFinalOpeningContext(id,index,past,next).adultExerciseReport,state);
    }
  }
}
const preview=await source("AD-21-S02-T11");
const previewA=prior=>playableTurn(preview,ctx({picks:{"AD-21-S02-T07":prior}})).options.find(o=>o.id==="A");
assert.notEqual(previewA("A").reply,previewA("B").reply);
assert.match(previewA("B").text,/توافقی/);
for(const id of ["AD-21-S02","AD-21-S03","AD-21-S04"]){
  const s=(await gameCase("AD-21")).sessions.find(s=>s.id===id);
  for(const turn of s.turns.slice(1,-1)){
    for(const o of playableTurn(turn,visit).options)assert.doesNotMatch(o.reply,/خدا(?:حافظ|نگه?دار)/u,turn.id+"/"+o.id);
  }
}
const risk=await source("AD-13-S01-T07");
assert.ok(playableTurn(risk,visit).options.filter(o=>o.id!=="A").every(o=>o.repairLine && o.repairReply));
assert.ok(!playableTurn(risk,ctx({reviewVersion:248})).options.some(o=>o.repairLine));
const riskSession=(await gameCase("AD-13")).sessions[0];
for(const key of ["B","C","D"]){
  const notYet=ctx({picks:{[risk.id]:key}});
  const heard={...notYet,repairs:{[risk.id]:key}};
  const chosen=playableTurn(risk,heard).options.find(o=>o.id===key);
  assert.ok(!clinicalEntries(riskSession,notYet).includes(chosen.repairChart));
  assert.ok(clinicalEntries(riskSession,heard).includes(chosen.repairChart));
  assert.ok(!clinicalEntries(riskSession,{...notYet,repairs:{[risk.id]:"A"}}).includes(chosen.repairChart));
}
console.log(JSON.stringify({adultRepairs:repaired,adultMissingReasonsRepaired:reasons,diaryAndWorryIntervals:intervals,stableGrades:true}));
