import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeVisit,playableTurn,prepareCase} from "../../public/campaign/model.mjs";
import {applySceneCopy} from "../../public/campaign/session-clock.mjs";
import {reactionScenes} from "../../public/campaign/reaction-repairs-data.mjs";
import {applyReactionRepairs} from "../../public/campaign/reaction-repairs.mjs";

const tracks={AD:"adult",CP:"couples",CH:"child"};
const cases=new Map();
function getTurn(id) {
  const [prefix,number,session]=id.split("-");
  const caseId=prefix+"-"+number;
  if (!cases.has(caseId)) {
    const path=new URL("../../public/campaign-data/"+tracks[prefix]+"/"+caseId+".json",import.meta.url);
    cases.set(caseId,prepareCase(applySceneCopy(JSON.parse(readFileSync(path,"utf8")))));
  }
  return cases.get(caseId).sessions[Number(session.slice(1))-1].turns.find(turn=>turn.id===id);
}
const visit=makeVisit(null,1);
const previous={...visit,reviewVersion:244};
const recovered={};
let optionCount=0;
for (const [id,scene] of Object.entries(reactionScenes)) {
  const raw=getTurn(id);
  const before=playableTurn(raw,previous);
  const encoded=JSON.stringify(before);
  const after=playableTurn(raw,visit);
  assert.equal(raw.source,scene.source);
  for (const [key,edit] of Object.entries(scene.options)) {
    const old=before.options.find(option=>option.id===key);
    const next=after.options.find(option=>option.id===key);
    assert.ok(old && next,id+"/"+key);
    assert.equal(old.text,edit.expected,id+"/"+key);
    assert.equal(next.quality,old.quality || edit.quality,id+"/"+key);
    if (edit.text) assert.equal(next.text,edit.text,id+"/"+key);
    if (edit.feedback) assert.equal(next.feedback,edit.feedback,id+"/"+key);
    if (edit.chartEntry) assert.equal(next.chartEntry,edit.chartEntry,id+"/"+key);
    if (edit.reply) {
      assert.equal(next.reply,edit.reply,id+"/"+key);
      assert.equal(next.replyKind,edit.replyKind || "speech",id+"/"+key);
    }
    if (!old.reply && next.reply) {
      const caseId=id.slice(0,5);
      recovered[caseId]=(recovered[caseId] || 0)+1;
    }
    optionCount++;
  }
  assert.equal(JSON.stringify(playableTurn(raw,previous)),encoded,"legacy replay "+id);
  assert.equal(applyReactionRepairs({...before,client:"بازگشت مشروط"},visit,raw),null);
  assert.equal(applyReactionRepairs({...before,options:before.options.map(o=>({...o,text:"بازنویسی دیگری"}))},visit,raw),null);
  assert.equal(applyReactionRepairs(before,visit,{...raw,source:"unrelated"}),null);
}
assert.equal(optionCount,91);
assert.deepEqual(recovered,{"AD-05":21,"CP-31":30,"CP-18":1,"CP-02":1,"CH-09":3,"CH-03":10,"CH-05":1,"CH-07":1});
const afterPicks=(id,picks)=>playableTurn(getTurn(id),{...visit,picks});
const option=(turn,id)=>turn.options.find(option=>option.id===id);
const baran=(index)=>afterPicks("CH-03-S03-T"+String(index).padStart(2,"0"),{});
for (let index=1;index<=10;index++) {
  assert.equal(option(baran(index),"A").quality,"optimal");
  assert.ok(option(baran(index),"A").reply.trim());
  assert.doesNotMatch(option(baran(index),"A").reply,/زولپیدم|فشار کاری|فشار خون/);
}
for (const index of [1,3,4,7]) assert.equal(option(baran(index),"A").replyKind,"observation");
assert.doesNotMatch(baran(2).client,/درمانگر:/);
assert.match(option(baran(2),"A").reply,/شیما.+باران/);
assert.doesNotMatch(baran(3).client,/درمانگر:/);
assert.match(option(baran(9),"A").text,/اگه دلت خواست/);
assert.doesNotMatch(option(baran(10),"A").text,/بازسازی|معجزه|کاملاً|آمادگی کامل/);
assert.match(option(afterPicks("CH-05-S05-T01",{}),"B").reply,/^سپیده:/);
assert.match(option(afterPicks("CH-07-S06-T01",{}),"B").reply,/^بهرام:/);
const mahtab=afterPicks("AD-05-S04-T02",{});
assert.doesNotMatch(option(mahtab,"A").text,/completed/);
assert.doesNotMatch(option(mahtab,"B").text,/partial/);
const protectedTurn=getTurn("AD-05-S04-T06");
assert.deepEqual(playableTurn(protectedTurn,visit).options.map(o=>o.id),playableTurn(protectedTurn,previous).options.map(o=>o.id));
assert.ok(!reactionScenes[protectedTurn.id]);
const mehshid=(letter)=>afterPicks("CP-31-S01-T03",{"CP-31-S01-T02":letter});
assert.doesNotMatch(option(mehshid("A"),"A").text,/برخورد فیزیکی/);
for (const key of ["B","C","D"]) {
  assert.match(option(mehshid(key),"A").text,/برخورد فیزیکی/);
  assert.match(option(mehshid(key),"A").chartEntry,/مهشید/);
}
const notebook=(letter)=>afterPicks("CP-31-S01-T09",{"CP-31-S01-T08":letter});
assert.notEqual(notebook("A").client,notebook("D").client);
assert.doesNotMatch(notebook("D").client,/دفتر/);
const cp02=getTurn("CP-02-S03-T01");
const preserved={...cp02,options:cp02.options.map(o=>o.id==="B"?{...o,reply:"پاسخ محلی دیگری"}:o)};
assert.equal(option(applyReactionRepairs(preserved,visit,cp02),"B").reply,"پاسخ محلی دیگری");
const mahan=getTurn("CH-09-S10-T10");
assert.deepEqual(option(playableTurn(mahan,visit),"A"),option(playableTurn(mahan,previous),"A"));
console.log("PASS: 32 source turns, 91 reviewed choices, 68 newly available reactions, silent and spoken child responses, conditional entrances and legacy replay.");
