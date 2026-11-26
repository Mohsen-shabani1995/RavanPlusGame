import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {prepareCampaignCase} from "../public/campaign/case-loader.mjs";
import {playableTurn,sessionForVisit,clinicalEntries,needsReview} from "../public/campaign/model.mjs";

const read = name => JSON.parse(readFileSync(new URL(name,import.meta.url)));
const scope = read("../../../docs/content-revision/round-254/incoming/030-PACK-03-AD23-CH09-AD20-CH16.json");
const matches = new Map();
for(const group of [scope.ch09_mahan_missing_replies_47,scope.ch09_mahan_supervision_gaps_141,scope.ch16_taranom_84]){
  for(const row of group)matches.set(row.turn_id+"/"+row.choice_id,row);
}
const byCase = {};
for(const id of ["CH-09","CH-16","CH-22","CH-01","CH-04","CH-27"]){
  byCase[id] = await prepareCampaignCase(read("../public/campaign-data/child/"+id+".json"));
}
const visit = (reviewVersion=255) => ({reviewVersion,picks:{},repairs:{}});
function loadTurn(id,state){
  const data=byCase[id.slice(0,5)];
  const session=data.sessions.find(s=>s.id===id.slice(0,9));
  const source=sessionForVisit(session,state).turns.find(t=>t.id===id);
  return playableTurn(source,state);
}
test("all 272 scoped addresses have spoken replies, supervision, and chart evidence; historical grade and choice ID/order are unchanged",()=>{
  const seen=new Set();
  const changed=new Set();
  const direct=new Set();
  for(const key of matches.keys()){
    const [id,letter]=key.split("/");
    const old=loadTurn(id,visit(248)),current=loadTurn(id,visit(255));
    assert.deepEqual(old.options.map(o=>o.id),current.options.map(o=>o.id),id);
    const choice=current.options.find(o=>o.id===letter),prior=old.options.find(o=>o.id===letter);
    assert.equal(prior.quality,choice.quality,key);
    assert.equal(choice.replyKind,"speech",key);
    for(const field of ["text","reply","chartEntry","feedback","reviewAlternative"])assert.ok(choice[field]?.trim(),key+" "+field);
    if(choice.text!==prior.text) changed.add(key);
    assert.ok(!direct.has(choice.reply),key);
    direct.add(choice.reply);seen.add(key);
    assert.equal(new Set(current.options.map(o=>o.text)).size,current.options.length,id+" duplicate choices");
  }
  assert.equal(seen.size,272);
  assert.equal(changed.size>40,true);
});
test("R3 Mahan records the two parents and the mother's report; Taranom repairs are visit- and choice-specific",()=>{
  const s=visit(), p=loadTurn("CH-09-S01-T01",s).options.find(o=>o.id==="B");
  for(const part of ["پدر","مادر","کتک"])assert.ok(p.chartEntry.includes(part));
  assert.ok(p.reply.includes("بهروز"));assert.ok(p.reply.includes("پریناز"));
  const id="CH-16-S02-T01",session=byCase["CH-16"].sessions[1], o=loadTurn(id,s).options.find(o=>o.id==="B");
  s.picks[id]="B";
  assert.ok(o.feedback.includes("سرزنش"));assert.equal(needsReview({picked:o}),true);
  assert.ok(!clinicalEntries(session,s).includes(o.repairChart));
  s.repairs[id]="C";assert.ok(!clinicalEntries(session,s).includes(o.repairChart));
  s.repairs[id]="B";assert.ok(clinicalEntries(session,s).includes(o.repairChart));
  const resumedOld=visit(248);resumedOld.picks[id]="B";
  assert.equal(loadTurn(id,resumedOld).options.find(o=>o.id==="B").reply,"");
});
test("F197 youth risk disclosure only follows direct questioning/repair; no recovered or completed handoff is inferred",()=>{
  const s=visit(), data=byCase["CH-22"], ref="CH-22-S01-T02",next="CH-22-S01-T03";
  for(const letter of ["B","C","D"]){
    s.picks[ref]=letter;delete s.repairs[ref];
    const o=loadTurn(ref,s).options.find(x=>x.id===letter);
    assert.ok(o.repairLine.includes("خودکشی"));assert.ok(o.repairReply.includes("چند هفته"));assert.ok(!o.reply.includes("دسترسی"));
    assert.ok(!clinicalEntries(data.sessions[0],s).includes(o.repairChart));
    s.repairs[ref]=letter;
    assert.ok(clinicalEntries(data.sessions[0],s).includes(o.repairChart));
    assert.ok(!loadTurn(next,s).client.includes("چند هفته"));
  }
  const old=loadTurn(ref,visit(248)).options.find(x=>x.id==="C");
  assert.equal(old.repairLine,undefined);
  assert.equal(old.replyKind,"observation");
  const direct=loadTurn(ref,s).options.find(o=>o.id==="A");
  assert.ok(direct.reply.includes("دسترسی"));assert.ok(direct.chartEntry.includes("گزارش نشده"));
});
test("extra author commentary in the six-year-old's room, parent exercise and teen privacy scene is no longer read aloud",()=>{
  for (const id of ["CH-01-S04-T03","CH-04-S05-T08","CH-27-S01-T02"]){
    const current=loadTurn(id,visit());
    assert.ok(current.options.every(o=>o.replyKind==="speech" && o.reply.includes("«")));
  }
});
test("outstanding legacy observation counts can fall as human review proceeds; reviewed openings cannot regress",()=>{
  const fixture=read("child-final-followup.json");
  for(const [id,counts] of Object.entries(fixture.remainingObservationsByVisit)){
    const data=byCase[id];
    assert.equal(data.sessions.length,counts.length);
    for(const [i,session] of data.sessions.entries()){
      const state=visit();
      const turns=sessionForVisit(session,state).turns;
      const rows=turns.flatMap(source=>playableTurn(source,state).options);
      const remaining=rows.filter(o=>o.replyKind==="observation").length;
      assert.ok(remaining<=counts[i],session.id+" added an unchecked observation");
      assert.ok(rows.every(o=>o.reply?.trim()),session.id+" empty reaction");
    }
  }
});
test("all five restored admission profiles stay linked to their actual case source",()=>{
  const admissions=read("../public/campaign/admissions.json");
  const fixture=read("child-final-followup.json");
  for(const [key,basis] of Object.entries(fixture.coupleProfiles)){
    assert.ok(basis.startsWith(admissions[key].source+":"));
    assert.ok(admissions[key].profile.trim());
  }
  assert.ok(!/پانیک|فرزندآوری/.test(admissions["CP-04"].profile),"private later disclosure in joint admission");
});
