// Screen option replies after the same transformations as a fresh therapy-room visit.
import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {currentReviewVersion, makeVisit, playableTurn, sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";

const base = new URL("../../prototypes/phase-01-foundation/public/", import.meta.url);
const output = new URL("../../docs/content-revision/round-253/COUNTER-SCREEN.json", import.meta.url);
const read = async relative => JSON.parse(await readFile(new URL(relative, base), "utf8"));
// Require a parenthetical numeric field followed by a second field after a vertical bar.
// It is a review signal; a quoted, actually administered clinical measure could be legitimate.
const parentheticLabels = /\([^()\n]{1,60}[:：]\s*[-+−]?[\d۰-۹٠-٩][^()\n|]{0,14}\s*\|\s*[^()\n|]{1,42}[:：]\s*[-+−]?[\d۰-۹٠-٩]/u;
const summary = {edition: currentReviewVersion, selection: "Fresh visit with no past picks; option replies only. Numeric parenthesized fields separated by |. A match is a candidate, not a finding of clinical inaccuracy.", tracks: {}};
const index = await read("campaign-data/index.json");
for (const entry of index.cases) {
  const raw = await read("campaign-data/" + entry.path);
  const data = await prepareCampaignCase(raw, name => read("campaign/" + name));
  const group = summary.tracks[entry.trackId] ??= {checked: 0, candidates: 0, cases: {}};
  for (const rawSession of data.sessions) {
    const visit = makeVisit(null,4);
    for (const sourceTurn of sessionForVisit(rawSession,visit).turns) {
      const turn = playableTurn(sourceTurn,visit);
      for (const choice of turn.options) {
        group.checked++;
        if (!parentheticLabels.test(choice.reply || "")) continue;
        group.candidates++;
        (group.cases[entry.id] ??= []).push(turn.id + "/" + choice.id);
      }
    }
  }
}
const text = JSON.stringify(summary, null, 2) + "\n";
if (process.argv.includes("--check")) assert.equal(await readFile(output,"utf8"), text);
else await writeFile(output,text);
console.log(Object.entries(summary.tracks).map(([key,track]) => [key,track.checked,track.candidates,Object.keys(track.cases).length]));
