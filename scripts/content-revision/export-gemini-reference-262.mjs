// Export authored simulation content from the same loader and option resolver as the game.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { prepareCampaignCase } from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {
  makeVisit, sessionForVisit, playableTurn, needsReview, clinicalEntries,
  calendar, workDays, appointmentTimes
} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";

const output = process.argv[2];
assert.ok(output, "Pass the destination for the reference files");
const source = new URL("../../prototypes/phase-01-foundation/public/", import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, source), "utf8"));
const save = (path, content) => writeFile(join(output, path), JSON.stringify(content) + "\n");
const catalog = await read("campaign-data/index.json");
const curriculum = await read("campaign/curriculum.json");
const intake = await read("campaign/admissions.json");
const schedule = new Map();
for (const track of catalog.tracks) {
  const members = catalog.cases.filter(c => c.trackId === track.id)
    .map(c => ({...c, arrivalWeekInChapter: intake[c.id]?.arrivalWeekInChapter}));
  for (const slot of calendar(members, 261)) {
    schedule.set(slot.caseId + "/" + slot.v, {chapter: slot.chapter, week: slot.week,
      day: workDays[slot.day], time: appointmentTimes[slot.time]});
  }
}
const reference = [];
const index = [];
await mkdir(output, {recursive: true});
for (const entry of catalog.cases) {
  const raw = await read("campaign-data/" + entry.path);
  const data = await prepareCampaignCase(raw, name => read("campaign/" + name));
  const file = {case_id: entry.id, name: entry.title, track: entry.trackId,
    entry_chapter: entry.chapter, admission_in_simulation: intake[entry.id] ?? null,
    source_documents: data.sourceFiles, sessions: []};
  let previous = null;
  for (const session of data.sessions) {
    // Reproduce the single-path content inventory. This does not schedule these visits.
    const visit = makeVisit(previous, 8);
    const effective = sessionForVisit(session, visit);
    const row = {session_id: session.id, source_title: session.title, source_chapter: session.chapter ?? null,
      source_week: session.week ?? null, calendar_if_open: schedule.get(entry.id + "/" + file.sessions.length), turns: []};
    assert.ok(row.calendar_if_open, session.id);
    for (const turn of effective.turns) {
      const seen = playableTurn(turn, visit);
      const options = seen.options.map(option => ({
        id: option.id, text: option.text, reply: option.reply, kind: option.choiceKind,
        feedback: option.feedback || option.repairFeedback || undefined, better: option.reviewAlternative,
        repair: option.repairLine, reply_to_repair: option.repairReply,
        chart_if_selected: option.chartEntry, recorded_quality: option.quality ?? null,
        marked_for_review: needsReview({picked: option}), pending_clinical_review: option.pendingClinicalReview
      }));
      const selected = seen.options.find(option => needsReview({picked: option})) ?? seen.options[0];
      assert.ok(selected, turn.id);
      row.turns.push({turn_id: seen.id, source: seen.source ?? turn.source ?? null, title: seen.title,
        cue: seen.client, direction: seen.direction || undefined, feedback_at_turn: seen.feedback || undefined,
        illustrative_selection: selected.id, options});
      if (turn.preEdit243 || turn.closingHomework) (visit.copy243 ??= {})[seen.id] = true;
      visit.picks[seen.id] = selected.id;
    }
    visit.clinicalEntries = clinicalEntries(effective, visit);
    visit.complete = true;
    previous = visit;
    file.sessions.push(row);
  }
  const path = entry.id + ".json";
  await save(path, file);
  index.push({case_id: file.case_id, name: file.name, track: file.track, entry_chapter: file.entry_chapter,
    admission: file.admission_in_simulation, source_documents: file.source_documents, file: path,
    sessions: file.sessions.map(({session_id, source_title, source_chapter, source_week, calendar_if_open, turns}) =>
      ({id:session_id, title:source_title, source_chapter, source_week, calendar_if_open, turn_count:turns.length}))});
  reference.push(...file.sessions.map(s => ({turns:s.turns.length, options:s.turns.reduce((n,t) => n+t.options.length,0)})));
}
const counts = {cases:index.length, sessions:reference.length, turns:reference.reduce((n,s)=>n+s.turns,0),
  options:reference.reduce((n,s)=>n+s.options,0)};
assert.deepEqual(counts, {cases:85,sessions:813,turns:8394,options:32254}, "Unexpected revision or content drift");
await save("catalog.json", {baseline:"review-261", counts, cases:index});
await save("curriculum.json", curriculum);
console.log(JSON.stringify(counts));
