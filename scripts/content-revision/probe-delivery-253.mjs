import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {currentReviewVersion, makeVisit, playableTurn, sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";

const web = new URL("../../prototypes/phase-01-foundation/public/", import.meta.url);
const folder = new URL("../../docs/content-revision/round-253/", import.meta.url);
const json = async url => JSON.parse((await readFile(url, "utf8")).replace(/^\uFEFF/, ""));
const data = path => json(new URL(path, web));
const index = await data("campaign-data/index.json");
const incoming = await readFile(new URL("029-R3-GEMINI-OPEN-TRANSITIONS-AND-EDITS.json", folder));
const delivery = JSON.parse(incoming);
assert.equal(incoming.length, 10878);
assert.equal(delivery.clinicalReleaseAllowed, false);
assert.equal(delivery.gameEdition, currentReviewVersion);
const r2 = await json(new URL("../round-252/029-R2-GEMINI-CALIBRATION-REVISED.json", folder));
const submitted = [...delivery.open_transitions_3, ...delivery.short_copy_edits_5].map(t => t.id);
assert.equal(submitted.length, 8);
assert.deepEqual(submitted.toSorted(), [...r2.tasks.map(t => t.id), r2.optionalFlowExample.id]
  .filter(id => id !== "AD-21-S02-T02/A").toSorted());

async function inspect(caseId, visitIndex, turnIndex, interval, earlierPicks = {}, selectedId) {
  const info = index.cases.find(c => c.id === caseId);
  const file = await prepareCampaignCase(await data("campaign-data/" + info.path), name => data("campaign/" + name));
  const visit = makeVisit(null, 4);
  visit.interval = interval;
  visit.picks = {...earlierPicks};
  const session = sessionForVisit(file.sessions[visitIndex - 1], visit);
  const turn = playableTurn(session.turns[turnIndex - 1], visit);
  const pick = turn.options.find(o => o.id === selectedId);
  assert.ok(pick, caseId + "/" + selectedId);
  visit.picks[turn.id] = pick.id;
  const next = playableTurn(session.turns[turnIndex], visit);
  return {caseId, turn:turn.id, interval, earlierPicks, chosen:pick.id, opening:turn.client,
    spokenChoice:pick.text, response:pick.reply || "", grade:pick.quality ?? null,
    chartEntry:pick.chartEntry || "", nextId:next.id, nextOpening:next.client,
    nextChoices:next.options.map(o => ({id:o.id, text:o.text}))};
}

const traces = [];
for (const pick of ["A","B","C","D",null]) {
  traces.push(await inspect("AD-21",2,11,"none",pick ? {"AD-21-S02-T07":pick} : {}, "A"));
}
traces.push(await inspect("CP-19",9,9,"none",{}, "C"));
for (const id of ["review-0","review-1"]) traces.push(await inspect("CP-01",2,1,"none",{},id));
for (const [id,visit,turn] of [["CP-31",2,1],["CH-16",2,1],["AD-20",2,6],["CH-09",1,1],["AD-05",5,3]]) {
  traces.push(await inspect(id,visit,turn,"none",{}, "B"));
}
const result = {gameEdition:currentReviewVersion, fileBytes:incoming.length, sha256:createHash("sha256").update(incoming).digest("hex"),
  revisedIds:submitted, retainedFromR2:"AD-21-S02-T02/A", runtimeTraces:traces};
const output = JSON.stringify(result, null, 2) + "\n";
const dest = new URL("R3-PLAYABLE-TRACES.json", folder);
if (process.argv.includes("--check")) assert.equal(await readFile(dest,"utf8"), output);
else await writeFile(dest, output);
console.log("R3 delivery and " + traces.length + " targeted runtime traces checked.");
