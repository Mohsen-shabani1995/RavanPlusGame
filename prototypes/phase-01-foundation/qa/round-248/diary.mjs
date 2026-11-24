import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {chartAgreement027, openingContext027} from "../../public/campaign/choices-027.mjs";
import {diaryTurn} from "../../public/campaign/bahram-diary.mjs";
import {clinicalEntries, makeVisit, playableTurn} from "../../public/campaign/model.mjs";

const data = await readFile(new URL("../../public/campaign-data/adult/AD-20.json", import.meta.url), "utf8");
const {sessions: [first, second]} = await prepareCampaignCase(JSON.parse(data));
const offer = "AD-20-S01-T08";
const teachBack = "AD-20-S01-T11";
const morning = "AD-20-S01-T12";
const secondOffer = "AD-20-S02-T07";
const logFigures = /۹[٫.,]۳|۵[٫.,]۱|۵۴[٫.,]۸|۵۵\s*(?:٪|درصد)|9[.,]3|5[.,]1|54[.,]8|55\s*%/u;
const allIds = [undefined, "A", "B", "C", "D"];
const intervals = ["unknown", "barrier", "partial", "complete", "changedMind"];

function spokenPicks(firstChoice, lastChoice) {
  const picks = {[teachBack]: "B", "AD-20-S01-T07": "B", "AD-20-S01-T10": "B", "AD-20-S01-T14": "B"};
  if (firstChoice) picks[offer] = firstChoice;
  if (lastChoice) picks[morning] = lastChoice;
  return picks;
}

function completedVisit(picks, version = 248) {
  const visit = {...makeVisit(null, 0), reviewVersion: version, picks, started: true, complete: true};
  visit.homework = chartAgreement027(first, visit) || {status: "none", ref: "", text: ""};
  return visit;
}

function openNext(previous, seed) {
  const visit = makeVisit(previous, seed);
  return Object.assign(visit, openingContext027("AD-20", 1, previous, visit));
}

function shownText(turn) {
  return [turn.client, turn.feedback, ...turn.options.flatMap(option =>
    [option.text, option.reply, option.feedback, option.reviewAlternative, option.chartEntry])].join("\n");
}

function sourceRoles(turn) {
  return turn.options.map(option => [option.id, Object.hasOwn(option, "quality"), option.quality]);
}

function historicalAgreement(previous, ref) {
  previous.homework = {status: "agreed", ref, text: "ثبت صبحگاهی خواب شب قبل در دفترچه"};
  return previous;
}

test("only a spoken weekly diary agreement supplies access to an interval report", () => {
  for (const firstChoice of allIds) {
    for (const lastChoice of allIds) {
      const previous = completedVisit(spokenPicks(firstChoice, lastChoice));
      let status = "none";
      if (lastChoice === "A") status = "declined";
      if (lastChoice === "C" || (lastChoice !== "A" && lastChoice !== "B" && firstChoice === "B")) status = "agreed";
      assert.equal(previous.homework.status, status, `offer=${firstChoice}, follow-up=${lastChoice}`);
      if (status === "agreed") {
        assert.equal(previous.homework.ref, lastChoice === "C" ? morning : offer);
        assert.ok(previous.homework.text.trim());
      }
      for (const [seed, interval] of intervals.entries()) {
        const visit = openNext(previous, seed);
        assert.equal(visit.diaryReport248, status === "agreed" ? interval : status);
      }
    }
  }
});

test("archive replay and fresh continuation preserve the evidence available in the old conversation", () => {
  for (const version of [undefined, 246, 247]) {
    for (const originallySilent of ["A", "B"]) {
      const old = completedVisit({[morning]: originallySilent}, 247);
      if (version === undefined) delete old.reviewVersion;
      else old.reviewVersion = version;
      const archive = JSON.stringify(old);
      const oldLastChoice = playableTurn(first.turns.find(turn => turn.id === morning), old)
        .options.find(option => option.id === originallySilent);
      assert.equal(oldLastChoice.reply, "");
      assert.equal(openNext(old, 3).diaryReport248, "unrecorded", "an archived silent reply cannot express a new refusal");
      assert.equal(JSON.stringify(old), archive);
      old.picks[offer] = "B";
      historicalAgreement(old, offer);
      const recorded = JSON.stringify(old);
      assert.equal(openNext(old, 3).diaryReport248, "complete", "the original T08 agreement survives the silent choice");
      assert.equal(JSON.stringify(old), recorded, "continuing must not rewrite completed history");
    }
    for (const ref of [offer, morning]) {
      const confirmed = historicalAgreement(completedVisit({[offer]: "B", [morning]: "C"}, 247), ref);
      if (version === undefined) delete confirmed.reviewVersion;
      else confirmed.reviewVersion = version;
      assert.equal(openNext(confirmed, 3).diaryReport248, "complete", "either original diary witness can support the old chart");
    }
    const otherTask = historicalAgreement(completedVisit({[offer]: "B"}, 247), offer);
    if (version === undefined) delete otherTask.reviewVersion;
    else otherTask.reviewVersion = version;
    otherTask.homework.text = "ساعت را از اتاق خواب دور می‌کنم";
    assert.equal(openNext(otherTask, 3).diaryReport248, "unknown",
      "the archived multi-task offer also covered the clock; that task supplies no diary measurements");
  }
  const archive = {...makeVisit(null, 3), reviewVersion: 247, picks: {[second.turns[0].id]: "A"}, started: true};
  const replay = playableTurn(second.turns[0], archive);
  assert.equal(replay.client, second.turns[0].client, "an in-progress historical S02 replays its own script");
  assert.equal(replay.options[0].text, second.turns[0].options[0].text);
  const savedEntry = ["یادداشت ذخیره‌شدهٔ تاریخی"];
  assert.deepEqual(clinicalEntries(second, {...archive, clinicalEntries: savedEntry}), savedEntry);
});

test("empty, simulated or mismatched history cannot provide a complete seven-day diary", () => {
  const actual = completedVisit({[offer]: "B"});
  const unrecorded = [undefined, {...actual, complete: false}, {...actual, simulated: true}, {...actual, picks: {}}];
  for (const previous of unrecorded) {
    assert.equal(openNext(previous, 3).diaryReport248, "unrecorded");
  }
  for (const version of [247, 248]) {
    const wrong = historicalAgreement(completedVisit({[offer]: "B", [teachBack]: "B"}, version), teachBack);
    assert.equal(openNext(wrong, 3).diaryReport248, "unknown");
  }
  const mismatched = makeVisit(actual, 3);
  mismatched.priorEvidence = {turn: offer, pick: "D"};
  assert.equal(openingContext027("AD-20", 1, actual, mismatched).diaryReport248, "unknown");
  assert.deepEqual(openingContext027("AD-20", 0, actual, makeVisit(actual, 3)), {});
});

test("all eight reports survive save/reload; only the complete diary supplies weekly measurements", () => {
  const agreed = completedVisit({[offer]: "B"});
  const cases = [
    ["unrecorded", openNext(undefined, 3)],
    ["none", openNext(completedVisit({[offer]: "D"}), 3)],
    ["declined", openNext(completedVisit({[offer]: "B", [morning]: "A"}), 3)],
    ...intervals.map((state, seed) => [state, openNext(agreed, seed)])
  ];
  const openings = new Set();
  for (const [state, visit] of cases) {
    assert.equal(visit.diaryReport248, state);
    const persisted = JSON.parse(JSON.stringify(visit));
    const firstTurn = playableTurn(second.turns[0], persisted);
    openings.add(firstTurn.client);
    for (const source of second.turns) {
      const current = playableTurn(source, persisted);
      assert.deepEqual(sourceRoles(current), sourceRoles(source), source.id);
      if (state !== "complete") {
        assert.doesNotMatch(shownText(current), logFigures, `${source.id} leaked complete diary data for ${state}`);
      }
    }
    const selected = {...persisted, picks: {[firstTurn.id]: "A"}};
    const chart = clinicalEntries(second, selected).join("\n");
    assert.ok(chart.length);
    if (state === "complete") {
      assert.match(firstTurn.client, /۹٫۳/u);
      assert.match(firstTurn.client, /۵٫۱/u);
      assert.match(firstTurn.options.find(option => option.id === "A").text, /۵۵/u);
      assert.equal(Math.round(5.1 / 9.3 * 100), 55);
      assert.match(chart, logFigures);
    } else {
      assert.doesNotMatch(chart, logFigures);
    }
  }
  assert.equal(openings.size, cases.length);
  const invalid = playableTurn(second.turns[0], {...makeVisit(null, 3), diaryReport248: "unexpected"});
  assert.equal(invalid.client, playableTurn(second.turns[0], openNext(undefined, 3)).client);
});

test("known or unknown source ratings stay attached to the original option in every report", () => {
  const roles = ["optimal", "partial", "pitfall", "harmful"];
  for (const state of ["complete", "partial", "unrecorded"]) {
    for (const source of second.turns) {
      const graded = {...source, options: source.options.map((option, i) => ({...option, quality: roles[i]}))};
      const result = diaryTurn(graded, {diaryReport248: state, picks: {}});
      assert.deepEqual(sourceRoles(result), sourceRoles(graded));
    }
  }
});

test("new prospective consent at S02/T07 is distinct from prior-week reporting and teach-back", () => {
  const review = second.turns.find(turn => turn.id === "AD-20-S02-T08");
  const previous = completedVisit({[offer]: "B"});
  for (const seed of [2, 3]) {
    for (const pick of allIds) {
      const visit = openNext(previous, seed);
      if (pick) visit.picks[secondOffer] = pick;
      visit.picks[review.id] = "A";
      const actual = chartAgreement027(second, visit);
      assert.equal(actual?.status, pick === "A" ? "agreed" : "none");
      if (pick === "A") assert.equal(actual.ref, secondOffer);
      const answer = playableTurn(review, visit).options.find(option => option.id === "A");
      assert.equal(answer.reply.includes("صبح‌ها"), pick === "A");
    }
  }
});
