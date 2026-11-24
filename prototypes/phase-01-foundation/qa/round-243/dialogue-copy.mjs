import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {applySceneCopy} from "../../public/campaign/session-clock.mjs";
import {makeVisit, playableTurn, prepareCase, selections} from "../../public/campaign/model.mjs";

const dataDir=new URL("../../public/campaign-data/",import.meta.url);
const catalog=JSON.parse(readFileSync(new URL("index.json",dataDir),"utf8"));
function read(c){return JSON.parse(readFileSync(new URL(c.path,dataDir),"utf8"));}
const finalHomework=new Set();
for(const c of catalog.cases){
  const caseData=prepareCase(applySceneCopy(read(c)));
  for(const session of caseData.sessions){
    const source=session.turns.at(-1);
    if(source?.kind!=="homeworkReview")continue;
    finalHomework.add(source.id);
    // Old choices keep their original words through a resumed visit and supervision.
    const visit=makeVisit(null,1);
    const closing=playableTurn(source,visit);
    assert.equal(closing.title,"جمع‌بندی و قرار بعدی",source.id);
    for(const option of closing.options){
      assert.ok(option.reply && option.feedback && option.replyKind==="speech",source.id);
      assert.ok(!option.text.includes("از موضوعی شروع"),source.id);
      const saved={...visit,picks:{[source.id]:option.id},copy243:{[source.id]:true}};
      assert.deepEqual(selections(session,saved).at(-1).picked,option);
    }
    const legacy={...visit,picks:{[source.id]:"review-1"}};
    assert.equal(selections(session,legacy).at(-1).picked.text,"پس امروز از موضوعی شروع کنیم که برای من مهم‌تره.");
    if(source.id==="CH-03-S04-T10"){
      assert.match(closing.client,/مهرداد.*باران/);
      assert.match(closing.options[0].reply,/ملحفه|صدام/);
    }
  }
}
assert.deepEqual([...finalHomework].sort(),[
  "CH-03-S04-T10","CH-10-S05-T10","CH-20-S05-T10","CP-10-S05-T10",
  "CP-10-S07-T10","CP-22-S04-T10","CP-23-S01-T10","CP-27-S06-T10"
]);
const kianEntry=catalog.cases.find(c=>c.id==="CH-04");
const original=read(kianEntry);
const updated=prepareCase(applySceneCopy(read(kianEntry)));
for(const [sessionIndex,turnIndex] of [[0,3],[2,4]]){
  const source=original.sessions[sessionIndex].turns[turnIndex];
  const turn=updated.sessions[sessionIndex].turns[turnIndex];
  const visit=makeVisit(null,1);
  const active=playableTurn(turn,visit);
  assert.equal(active.source,source.source);
  assert.deepEqual(active.options.map(o=>[o.id,o.quality]),source.options.map(o=>[o.id,o.quality]));
  assert.ok(!active.options.some(o=>o.text.includes("NICE")));
  for(const opt of active.options){
    assert.equal(opt.replyKind,"speech");
    assert.match(opt.reply,/^فرهاد:/);
    assert.ok(opt.feedback);
    const current={...visit,picks:{[source.id]:opt.id},copy243:{[source.id]:true}};
    assert.deepEqual(selections(updated.sessions[sessionIndex],current)[0].picked,opt);
  }
  const legacy={...visit,picks:{[turn.id]:"A"}};
  assert.equal(playableTurn(turn,legacy).options[0].text,source.options[0].text);
}
const rayanEntry=catalog.cases.find(c=>c.id==="CH-01");
const rayan=prepareCase(applySceneCopy(read(rayanEntry))).sessions[0].turns;
assert.match(rayan[1].client,/^مریم/);
assert.doesNotMatch(rayan[1].client,/سنجش تخصصی/);
assert.ok(rayan[1].options.every(o=>o.feedback));
assert.doesNotMatch(rayan[2].client,/شما فرمودید/);
assert.match(playableTurn(rayan[1],{picks:{[rayan[1].id]:"A"}}).client,/سنجش تخصصی/);
console.log("All eight terminal bridges, current and prior decisions, both Kian scenes and Rayan's speech and supervision verified.");
