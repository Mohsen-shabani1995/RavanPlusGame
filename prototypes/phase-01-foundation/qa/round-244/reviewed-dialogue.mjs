import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {prepareCase, playableTurn} from "../../public/campaign/model.mjs";
import {applySceneCopy} from "../../public/campaign/session-clock.mjs";
import {reviewedInterval, reviewedTurn} from "../../public/campaign/review-dialogue.mjs";
import {companionChoices, draftReactions, reviewedScenes, rozhanOpeningTurns, rozhanReports} from "../../public/campaign/review-dialogue-data.mjs";

const cache = new Map();
const track = {AD:"adult", CP:"couples", CH:"child"};
function source(id) {
  const key = id.slice(0,5);
  if (!cache.has(key)) {
    const url = new URL("../../public/campaign-data/" + track[key.slice(0,2)] + "/" + key + ".json", import.meta.url);
    const data = prepareCase(applySceneCopy(JSON.parse(readFileSync(url, "utf8"))));
    cache.set(key, new Map(data.sessions.flatMap(s=>s.turns.map(t=>[t.id,t]))));
  }
  const turn = cache.get(key).get(id);
  assert.ok(turn, id);
  return turn;
}
const baseVisit = {reviewVersion:244, picks:{}, interval:"none", priorEvidence:null};
const medicationWalk = {...baseVisit, interval:"done", priorEvidence:{turn:"AD-05-S04-T10", pick:"A"}};
const noLabels = /clinical_release_allowed|alliance_tier|dropout_risk|NICE PH50|Parental_Alliance|safety_index/i;
let drafts = 0;
for (const [id, choices] of Object.entries(draftReactions)) {
  const turn = source(id), changed = playableTurn(turn, medicationWalk);
  for (const [key, proposed] of Object.entries(choices)) {
    const original = turn.options.find(o=>o.id===key);
    const actual = changed.options.find(o=>o.id===key);
    assert.ok(original, id + "/" + key);
    assert.equal(actual.reply, proposed.reply);
    assert.equal(actual.quality, original.quality);
    assert.ok(actual.chartEntry && actual.feedback);
    drafts++;
  }
}
assert.equal(drafts,38);
for (const [id, scene] of Object.entries({...reviewedScenes, ...rozhanOpeningTurns})) {
  const original = source(id), snapshot = JSON.stringify(original);
  const changed = playableTurn(original, baseVisit);
  assert.equal(JSON.stringify(original), snapshot);
  assert.deepEqual(changed.options.map(o=>[o.id,o.quality]), original.options.map(o=>[o.id,o.quality]));
  assert.doesNotMatch(changed.client + changed.feedback, noLabels);
  for (const [key, scoped] of Object.entries(scene.options)) {
    const option = changed.options.find(o=>o.id===key);
    assert.equal(option.reply, scoped.reply);
    assert.ok(option.feedback);
    assert.doesNotMatch([option.text, option.feedback, option.reply, option.chartEntry].join(" "), noLabels);
  }
}
for (const [id, choices] of Object.entries(companionChoices)) {
  const turn = playableTurn(source(id), baseVisit);
  for (const key of Object.keys(choices)) {
    const picked = turn.options.find(o=>o.id===key);
    assert.ok(picked.reply && picked.feedback && picked.chartEntry);
    assert.doesNotMatch(picked.reply, noLabels);
  }
}
const gates = {
  "AD-06-S03-T03":"AD-06-S02-T11",
  "AD-06-S04-T03":"AD-06-S03-T11",
  "AD-06-S07-T03":"AD-06-S06-T09"
};
const states = {done:"completed", partial:"partial", barrier:"not_done", declined:"declined", unknown:"unknown"};
for (const [id, ref] of Object.entries(gates)) {
  const turn = source(id), label = id.slice(0,-4), replies = new Set();
  for (const [interval,state] of Object.entries(states)) {
    const visit = {...baseVisit, interval, priorEvidence:{turn:ref, pick:"A"}};
    const active = playableTurn(turn, visit);
    assert.equal(active.client, reviewedInterval(label, visit).client);
    assert.equal(active.client, rozhanReports[id][state][0]);
    const d = active.options.find(o=>o.id==="D");
    assert.equal(d.reply, rozhanReports[id][state][1]);
    assert.doesNotMatch(JSON.stringify([active.client, ...active.options.map(o=>[o.text,o.reply,o.feedback,o.chartEntry])]), noLabels);
    assert.ok(d.chartEntry && d.feedback);
    replies.add(d.reply);
  }
  assert.equal(replies.size,5);
  for (const priorEvidence of [null, {turn:ref,pick:"B"}, {turn:"AD-19-S01-T02",pick:"A"}]) {
    const visit = {...baseVisit, interval:"done", priorEvidence};
    const active = playableTurn(turn, visit);
    assert.equal(active.options[0].id, "review-0");
    assert.notEqual(reviewedInterval(label, visit).client, rozhanReports[id].completed[0]);
  }
}
assert.equal(reviewedTurn(source("AD-05-S05-T01"), baseVisit),null);
assert.match(reviewedTurn(source("AD-05-S05-T10"),baseVisit).options.find(o=>o.id==="D").reply,/با خواهرم/);
assert.equal(reviewedTurn(source("AD-06-S01-T01"),baseVisit),null);
console.log("38 draft replies, 15 contextual branches, 12 companion replies, source keys, immutable edits and missing-evidence guards verified.");
