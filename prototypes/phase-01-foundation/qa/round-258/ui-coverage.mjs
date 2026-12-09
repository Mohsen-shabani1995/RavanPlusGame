import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,needsReview,playableTurn,sessionForVisit} from "../../public/campaign/model.mjs";
import {immediateSupervision,sessionPriorities,supervisionChoices,waitingForSupervisor} from "../../public/campaign/ui-258.mjs";

const root=new URL("../../public/",import.meta.url);
const json=async path=>JSON.parse(await readFile(new URL(path,root),"utf8"));
const index=await json("campaign-data/index.json");
let sessions=0,goals=0;
for(const record of index.cases){
  const data=await prepareCampaignCase(await json("campaign-data/"+record.path),name=>json("campaign/"+name));
  for(const source of data.sessions){
    const visit=makeVisit(null,12);
    const session=sessionForVisit(source,visit);
    const plans=sessionPriorities(session,null,turn=>playableTurn(turn,visit));
    assert.ok(plans.length>=Math.min(2,session.turns.length),session.id+" preparation topics");
    assert.equal(new Set(plans.map(p=>p.turnId)).size,plans.length,session.id);
    assert.equal(new Set(plans.map(p=>p.label)).size,plans.length,session.id);
    for(const plan of plans)assert.ok(session.turns.some(t=>t.id===plan.turnId),plan.turnId);
    const rows=session.turns.flatMap(turn=>playableTurn(turn,visit).options.map(picked=>({turn,picked})));
    // Test every option at every turn, including unknown/pending grades.
    const grouping=supervisionChoices(rows,needsReview);
    assert.deepEqual(grouping.flagged,rows.filter(needsReview),session.id);
    assert.equal(new Set(grouping.rows).size,rows.length,session.id);
    assert.ok(grouping.undecided.every(r=>!needsReview(r)),session.id);
    goals+=plans.length;sessions++;
  }
}
const slot={caseId:"AD-01",v:0,week:1},week5={...slot,week:5};
const file={visits:[{reviewVersion:258,complete:true,supervisionReviewed:false}]};
assert.equal(waitingForSupervisor([slot],{"AD-01":file},1),slot);
assert.equal(waitingForSupervisor([week5],{"AD-01":file},5),undefined);
assert.equal(immediateSupervision(slot,{...file.visits[0],simulated:true}),false);
assert.equal(immediateSupervision(slot,{...file.visits[0],reviewVersion:255}),false);
file.visits[0].supervisionReviewed=true;
assert.equal(waitingForSupervisor([slot],{"AD-01":file},1),undefined);
assert.equal(index.cases.length,85);
console.log(JSON.stringify({cases:index.cases.length,sessions,goals,allTurnIdsReachable:true,allFlaggedOrderedFirst:true}));
