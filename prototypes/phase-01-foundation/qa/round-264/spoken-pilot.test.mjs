import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit, playableTurn, needsReview} from "../../public/campaign/model.mjs";
import {pilotSpoken264} from "../../public/campaign/pilot-spoken-264.mjs";

const publicDir = new URL("../../public/", import.meta.url);
const json = async file => JSON.parse(await readFile(new URL(file, publicDir), "utf8"));
const cases = new Map();
for (const [id, track] of [["AD-05","adult"],["CH-05","child"],["CP-01","couples"]]) {
  cases.set(id, await prepareCampaignCase(await json("campaign-data/"+track+"/"+id+".json"), f=>json("campaign/"+f)));
}
const make = () => ({...makeVisit(null,14), reviewVersion:264});
function turn(id, visit) {
  const source=cases.get(id.slice(0,5)).sessions.find(s=>s.id===id.slice(0,9)).turns.find(t=>t.id===id);
  // The frozen base is supplied explicitly to isolate this authoring module.
  const base=playableTurn(source, {...visit, reviewVersion:261});
  return pilotSpoken264(source,base,visit);
}
function option(played, id) {
  return played.options.find(o=>o.id===id);
}
const openings = {
  "AD-05-S05-T01":["mahtab-listen","mahtab-start-with-scale","mahtab-assume-medication","mahtab-push-work"],
  "CH-05-S06-T01":["helia-defer-sleep","helia-explore-bedtime","helia-force-separation","helia-switch-parent"],
  "CP-01-S03-T01":["couple-compare-experiences","couple-focus-missed","couple-assume-done","couple-perfect-score"]
};
test("retain archived states and both legacy decisions; every new source option is heard, distinct, ungraded, and reviewable by intent",()=>{
  for (const [id,keys] of Object.entries(openings)) {
    const v=make(), old=turn(id,{...v,reviewVersion:261}), now=turn(id,v);
    assert.deepEqual(old.options.map(o=>o.id).sort(),["review-0","review-1"]);
    assert.deepEqual(now.options.map(o=>o.id).sort(),["review-0","review-1",...keys].sort());
    for (const original of old.options) assert.equal(option(now,original.id).quality,original.quality);
    for (const key of keys) {
      const o=option(now,key);
      assert.equal(o.quality,null);
      assert.equal(o.replyKind,"speech");
      assert.ok(o.reply.includes(": «") && o.feedback && o.nextGoal);
      assert.ok(!o.text.includes("…") && !o.reply.includes("…"));
    }
    assert.equal(new Set(keys.map(key=>option(now,key).feedback)).size,4);
    assert.equal(new Set(keys.map(key=>option(now,key).reply)).size,4);
    assert.equal(new Set(now.options.map(o=>o.nextGoal)).size,6);
    assert.equal(option(now,"review-1").chartEntry,"");
    assert.deepEqual(turn(id, JSON.parse(JSON.stringify(v))),now);
  }
});
test("Mahtab can ask to speak before a questionnaire; a better week supplies no current safety or medication outcome",()=>{
  const room=turn("AD-05-S05-T01",make());
  const testFirst=option(room,"mahtab-start-with-scale");
  assert.ok(needsReview({picked:testFirst}));
  assert.match(testFirst.reply,/اول بگم/u);
  assert.match(testFirst.feedback,/ایمنی فعلی/u);
  assert.ok(!room.options.some(o=>/خطر منتفی|ایمن است|درمان موفق|موفقیت درمان/u.test(o.chartEntry||"")));
  assert.match(option(room,"mahtab-assume-medication").reply,/نمی‌دونم/u);
  assert.ok(!needsReview({picked:option(room,"mahtab-listen")}));
});
test("both parents have individual voices, deflecting the sleep issue is reviewed, and the next cue is from the mother",()=>{
  const id="CH-05-S06-T01", v=make(), opening=turn(id,v);
  assert.ok(needsReview({picked:option(opening,"helia-defer-sleep")}));
  assert.ok(!needsReview({picked:option(opening,"helia-explore-bedtime")}));
  assert.match(option(opening,"helia-explore-bedtime").chartEntry,/گفتهٔ فرزاد/u);
  assert.match(option(opening,"helia-force-separation").reply,/نمی‌ذارم/u);
  const nextCues=new Set();
  for (const key of openings[id]) {
    v.picks[id]=key;
    const next=turn("CH-05-S06-T02",v);
    assert.match(next.client,/سپیده \(مادر\)/u);
    assert.doesNotMatch(next.client,/options|پاسخ درمانگر/u);
    nextCues.add(next.client);
  }
  assert.equal(nextCues.size,4);
});
test("the couple can discuss a busy evening without a previous agreement; counts appear only after a verified previous appointment and source decision",()=>{
  const id="CP-01-S03-T01", ref="CP-01-S02-T09";
  const prior={...make(),complete:true,picks:{[ref]:"A"},homework:{status:"agreed",ref,text:"وقت بیست‌دقیقه‌ای دونفره"}};
  const positive={...makeVisit(prior,14),reviewVersion:264};
  for (const previous of [null, {...prior,simulated:true},{...prior,complete:false},
    {...prior,picks:{[ref]:"C"}},{...prior,homework:{...prior.homework,status:"declined"}},
    {...prior,homework:{...prior.homework,ref:"CP-01-S02-T01"}}]) {
    const v={...makeVisit(previous,14),reviewVersion:264};
    const opening=turn(id,v);
    assert.doesNotMatch(JSON.stringify([opening.client,opening.options.map(o=>[o.text,o.reply,o.chartEntry])]),/یازده|چهارده|اون سه شب|نه‌ونیم/u);
    assert.match(opening.client,/نگار: .*\nآرش:/u);
  }
  const opening=turn(id,positive);
  assert.match(opening.client,/یازده شب/u);
  for(const [interval,reported] of [["barrier","نتونستیم"],["partial","چند بار"],["declined","نمی‌خواست"]]){
    const saved=turn(id,{...positive,interval});
    assert.ok(saved.client.includes(reported));
    assert.doesNotMatch(JSON.stringify(saved),/یازده شب|نه‌ونیم/u);
  }
  assert.ok(option(opening,"couple-compare-experiences").reply.includes("\nآرش:"));
  const cues=new Set();
  for (const key of openings[id]) {
    positive.picks[id]=key;
    const next=turn("CP-01-S03-T02",positive);
    assert.match(next.client,/آرش: .*\nنگار:/u);
    cues.add(next.client);
  }
  assert.equal(cues.size,4);
});
