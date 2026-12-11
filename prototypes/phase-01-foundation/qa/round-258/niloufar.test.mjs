import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {
  niloufarAgreement258, niloufarGoals258, niloufarInterval258,
  niloufarOpeningContext258, niloufarOutcome258, niloufarSession258, niloufarTurn258,
} from "../../public/campaign/niloufar-258.mjs";

const file=JSON.parse(await readFile(new URL("../../public/campaign-data/adult/AD-01.json",import.meta.url),"utf8"));
const base=(seed=0)=>({reviewVersion:258,seed,picks:{},interval:"none"});
const sn=(n)=>file.sessions[n-1];
const tid=(n,t)=>sn(n).id+"-T"+t;
const simulate=(session,visit)=>{
  const effective=niloufarSession258(session,visit);
  return effective.turns.map(source=>niloufarTurn258(source,visit));
};
let total=0,choices=0,alt=0;
const missed=(o)=>["partial","pitfall","harmful"].includes(o.quality);
for(let n=1;n<=7;n++){
  const session=sn(n),visit=base();
  assert.equal(niloufarSession258(session,{reviewVersion:257}),session);
  assert.equal(niloufarTurn258(session.turns[0],{reviewVersion:257}),null);
  const turns=simulate(session,visit);
  assert.equal(turns.length,n===1?16:11);
  total+=turns.length;
  const ids=turns.map(t=>t.id);
  assert.deepEqual(ids.filter(id=>session.turns.some(t=>t.id===id)),session.turns.map(t=>t.id));
  assert.equal(new Set(ids).size,ids.length);
  const goals=niloufarGoals258(session,visit);
  assert.equal(goals.length,4);
  assert.ok(goals.every(g=>g.label && ids.includes(g.turnId)));
  for(const t of turns){
    assert.equal(typeof t.client,"string",t.id);
    assert.ok(t.client.trim() && t.title,t.id);
    assert.ok(t.options.length>=2 && t.options.some(o=>o.quality==="optimal"),t.id);
    assert.equal(new Set(t.options.map(o=>o.reply)).size,t.options.length,t.id);
    for(const o of t.options){
      choices++;
      assert.ok(o.text && o.reply && o.feedback,t.id);
      if(missed(o))assert.ok(t.options.some(best=>best.quality==="optimal" && best.text===o.reviewAlternative),t.id);
    }
  }
  const homework=["15","07","08","08","07","07"][n-1];
  if(homework){
    const h=tid(n,homework),decision=turns.find(t=>t.id===h);
    assert.equal(niloufarAgreement258(session,visit).status,"none");
    for(const [id,status] of [["A","agreed"],["B","declined"],["C","none"]]){
      visit.picks[h]=id;
      assert.equal(niloufarAgreement258(session,visit).status,status);
      assert.equal(missed(decision.options.find(o=>o.id===id)),id==="C");
    }
    const previous={...visit,picks:{[h]:"A"},complete:true};
    previous.homework=niloufarAgreement258(session,previous);
    const all=new Set();
    for(let seed=0;seed<5;seed++){
      const next={...base(seed),interval:"unknown",priorEvidence:{turn:h,pick:"A"}};
      Object.assign(next,niloufarOpeningContext258(file.id,n,previous,next));
      const report=niloufarInterval258(sn(n+1),next).client;
      assert.ok(simulate(sn(n+1),next).some(t=>t.client.includes(report)),"missing spoken interval "+n);
      all.add(report);
    }
    assert.equal(all.size,5,"five authored interval reports "+n);
    const untouched={...base(),interval:"done",priorEvidence:{turn:h,pick:"B"}};
    assert.equal(niloufarInterval258(sn(n+1),untouched).client,niloufarInterval258(sn(n+1),base()).client);
    assert.equal(niloufarOpeningContext258(file.id,n,{...previous,simulated:true},base()).niloufarPriorVerified258,false);
    assert.equal(niloufarOpeningContext258(file.id,n,{...previous,reviewVersion:257},base()).niloufarPriorVerified258,false);
  } else assert.equal(niloufarAgreement258(session,visit).status,"none");
}
const key=tid(6,"05");
for(const [option,c,expected] of [["A","closing","reviewed"],["B","continued","followup"],["C","health","supervision"]]){
  const prev={...base(),picks:{[key]:option},complete:true};
  const next=base();Object.assign(next,niloufarOpeningContext258(file.id,6,prev,next));
  assert.equal(next.niloufarCourse258,c);
  const turns=simulate(sn(7),next);
  assert.equal(turns.length,11);
  for(const t of turns){
    assert.ok(t.client && t.options.every(o=>o.reply && o.feedback));
    assert.ok(t.options.some(o=>o.quality==="optimal"));
    next.picks[t.id]="A";
  }
  alt+=turns.length;
  Object.assign(next,{complete:true,supervisionReviewed:true});
  assert.equal(niloufarOutcome258(file,{visits:{6:next}}).key,expected);
  assert.equal(niloufarAgreement258(sn(7),next).text,"");
  if(c==="closing"){
    assert.equal(niloufarOutcome258(file,{visits:{6:{...next,supervisionReviewed:false}}}).key,"followup");
    assert.equal(niloufarOutcome258(file,{visits:{6:{...next,simulated:true}}}).key,"unknown");
    delete next.picks[tid(7,"07")];
    assert.equal(niloufarOutcome258(file,{visits:{6:next}}).key,"followup");
  }
}
assert.equal(niloufarOutcome258(file,{visits:{}}),null);
assert.ok(simulate(sn(3),base())[1].options.find(o=>o.id==="A").chartEntry.includes("پزشک"));
assert.equal(simulate(sn(1),base()).find(t=>t.id===tid(1,"08")).options.find(o=>o.id==="B").chartEntry,undefined);
assert.equal(total,82);
console.log("Niloufar passed:",total,"core turns,",choices,"choices,",alt,"ending-variant turns, 6×5 real interval and agreement/refusal cases.");

// Also use the application's real loader, version dispatch, supervision
// classifier, continuity initializer and chart builder. No mocked turn adapter.
const {prepareCampaignCase}=await import("../../public/campaign/case-loader.mjs");
const {makeVisit,sessionForVisit,playableTurn,needsReview,clinicalEntries,outcome}=await import("../../public/campaign/model.mjs");
const liveFile=await prepareCampaignCase(structuredClone(file));
for(const [path,expected] of [["A","reviewed"],["B","followup"],["C","supervision"]]){
  const record={visits:{}};
  for(const [index,raw] of liveFile.sessions.entries()){
    const prev=record.visits[index-1],visit=makeVisit(prev,index);
    visit.reviewVersion=258;
    Object.assign(visit,niloufarOpeningContext258(liveFile.id,index,prev,visit));
    const s=sessionForVisit(raw,visit);
    assert.equal(s.turns.length,index===0?16:11);
    for(const source of s.turns){
      const heard=playableTurn(source,visit);
      assert.equal(heard.client,niloufarTurn258(source,visit).client,source.id);
      const chosen=source.id===key?path:"A";
      visit.picks[source.id]=chosen;
      const weak=heard.options.find(missed);
      if(weak)assert.ok(needsReview({turn:heard,picked:weak}),source.id);
    }
    visit.homework=niloufarAgreement258(s,visit);
    visit.clinicalEntries=clinicalEntries(s,visit);
    assert.ok(visit.clinicalEntries.length>0,s.id);
    visit.complete=true;visit.supervisionReviewed=true;record.visits[index]=visit;
  }
  assert.equal(outcome(liveFile,record).key,expected);
}
console.log("Application loader, seven successive consultations, actual notes/supervision and all three dispositions passed.");
