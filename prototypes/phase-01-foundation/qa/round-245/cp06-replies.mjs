import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {cp06Reply} from "../../public/campaign/cp06-replies.mjs";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,playableTurn} from "../../public/campaign/model.mjs";

const path=new URL("../../public/campaign-data/couples/CP-06.json",import.meta.url);
const imported=JSON.parse(await readFile(path,"utf8"));
const file=await prepareCampaignCase(imported);
const preserved=structuredClone(file);
const active=[],guarded=[];
for(const source of file.sessions.flatMap(s=>s.turns)){
  const visit=makeVisit(null,3);
  const archived={...visit,reviewVersion:244};
  const previous=playableTurn(source,archived);
  const current=playableTurn(source,visit);
  if(!source.options.some(o=>o.id==="A" && o.reply==="")){
    assert.equal(cp06Reply(previous,visit,source),null);
    continue;
  }
  assert.equal(cp06Reply(previous,archived,source),null);
  if(!previous.options.some(option=>option.id==="A")){
    guarded.push(source.id);
    assert.equal(cp06Reply(previous,visit,source),null);
    assert.ok(current.options.every(option=>option.reply?.trim()));
    continue;
  }
  const fixed=cp06Reply(previous,visit,source);
  const pick=fixed.options.find(o=>o.id==="A");
  assert.deepEqual(fixed.options.map(o=>o.id),previous.options.map(o=>o.id));
  assert.deepEqual(fixed.options.map(o=>o.quality),previous.options.map(o=>o.quality));
  assert.deepEqual(fixed.options.filter(o=>o.id!=="A"),previous.options.filter(o=>o.id!=="A"));
  assert.equal(previous.options.find(o=>o.id==="A").reply,"");
  assert.ok(pick.reply.includes("شهاب:") && pick.reply.includes("غزل:") && pick.chartEntry && pick.feedback);
  assert.doesNotMatch(pick.text+" "+pick.reply,/target|Turning|\w+=|گاتمن/);
  assert.equal(current.options.find(o=>o.id==="A").reply,pick.reply);
  assert.equal(cp06Reply(fixed,visit,source),null);
  assert.equal(cp06Reply(previous,visit,{...source,source:"F-other"}),null);
  active.push([source.id,pick.replyProvenance]);
}
assert.deepEqual(guarded,["CP-06-S02-T01","CP-06-S03-T01"]);
assert.deepEqual(active.map(([id])=>id),["CP-06-S03-T03","CP-06-S03-T04","CP-06-S03-T08","CP-06-S04-T01","CP-06-S04-T03","CP-06-S04-T05","CP-06-S04-T08"]);
assert.deepEqual(active.filter(([,kind])=>kind==="adapted-source-speech").map(([id])=>id),["CP-06-S03-T04","CP-06-S04-T03"]);
assert.deepEqual(file,preserved);
console.log("CP-06 seven active choices, two guarded openings, version 244, source immutability and provenance verified.");
