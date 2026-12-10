import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {clinicalEntries, makeVisit, playableTurn, sessionForVisit} from "../../public/campaign/model.mjs";

const root = new URL("../../public/", import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), "utf8"));
const index = await read("campaign-data/index.json");

for (const [id, sessionNumber, turnId, optionId, note] of [
  ["AD-01", 6, "AD-01-S06-T03", "lab-call", /ساعت ۹ صبح/],
  ["AD-02", 1, "AD-02-S01-T12", "sister-worry", /خواهرِ سوگوارش/],
]) {
  test(id+" keeps archived decisions and charts the new disclosure only if heard", async () => {
    const record = index.cases.find(item => item.id === id);
    const data = await prepareCampaignCase(await read("campaign-data/"+record.path), name => read("campaign/"+name));
    const visit = makeVisit(null, 14);
    const old = {...visit, reviewVersion:259};
    const source = data.sessions[sessionNumber-1];
    const session = sessionForVisit(source, visit);
    const turn = session.turns.find(item => item.id === turnId);
    const before = playableTurn(turn, old);
    const after = playableTurn(turn, visit);
    assert.deepEqual(after.options.filter(option => option.id !== optionId), before.options);
    assert.equal(after.options.length, before.options.length+1);
    const picked = after.options.find(option => option.id === optionId);
    assert.ok(picked.reply && picked.feedback && !picked.quality);
    assert.doesNotMatch(clinicalEntries(session, visit).join(" "), note);
    visit.picks[turn.id] = optionId;
    assert.match(clinicalEntries(session, visit).join(" "), note);
    assert.deepEqual(playableTurn(turn, JSON.parse(JSON.stringify(visit))), after);
    if (id === "AD-02") assert.equal(session.turns[session.turns.indexOf(turn)+1].id, "AD-02-S01-T13");
  });
}
