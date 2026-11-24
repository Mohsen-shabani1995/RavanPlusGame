// Generate the decision review inventory from the same calendar and scene transforms as the web review.
// One JSON record per case keeps individual dossiers independently readable by an editor.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";
import {calendar, makeVisit, playableTurn, prepareCase, trackLengths} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {applySceneCopy} from "../../prototypes/phase-01-foundation/public/campaign/session-clock.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const publicDir = path.join(root, "prototypes/phase-01-foundation/public");
const dataDir = path.join(publicDir, "campaign-data");
const output = path.join(root, "docs/content-revision/round-242");
const readJson = p => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
const catalog = readJson(path.join(dataDir, "index.json"));
const coverage = readJson(path.join(dataDir, "coverage.json"));
const admissions = readJson(path.join(publicDir, "campaign/admissions.json"));
const texts = new Map();
function checkSource(ref) {
  const match = /^(F\d+):(\d+)(?:-(\d+))?$/.exec(ref);
  assert.ok(match, ref);
  const [,file,start,last] = match;
  if (!texts.has(file)) {
    const archive = path.join(root, "docs/content-revision/gemini-intake-2026-11-23/text", file + ".txt");
    texts.set(file, fs.readFileSync(archive, "utf8").trimEnd().split(/\r?\n/).length);
  }
  assert.ok(+start >= 1 && +(last || start) >= +start && +(last || start) <= texts.get(file), ref);
}
function measure(stats, key, amount = 1) { stats[key] = (stats[key] || 0) + amount; }
function writeArtifact(filename, contents) {
  const dest = path.join(output, filename);
  if (process.argv.includes("--check")) assert.equal(fs.readFileSync(dest,"utf8"), contents, filename);
  else fs.writeFileSync(dest, contents);
}
function normalized(line) {
  return (line || "").replaceAll("ي","ی").replaceAll("ك","ک").replaceAll("\u200c"," ")
    .replace(/[«»“”"؟?!،,:؛.()\s]+/g," ").trim();
}
function repeatedAcrossVisits(sessions) {
  const matches = new Map();
  function remember(field, text, turn, session) {
    if (text.length < 40) return;
    const key = field+"|"+text;
    if (!matches.has(key)) matches.set(key,{field,visits:new Set(),turns:[]});
    const group = matches.get(key);
    group.visits.add(session.id);
    group.turns.push(turn.id);
  }
  for (const session of sessions) {
    for (const turn of session.turns) {
      remember("client",normalized(turn.client),turn,session);
      const choices = turn.options.map(o=>normalized(o.text)).sort();
      remember("choiceSet",choices.join("|"),turn,session);
    }
  }
  return [...matches.values()].filter(group=>group.visits.size>1).map(({field,turns})=>({field,turns}));
}
function inspectSession(session, live, slot, stats, seen) {
  const details = {id:session.id, week:slot.week, chapter:slot.chapter, turns:[]};
  if (session.title) details.title = session.title;
  if (session.gaps.length) details.gaps = session.gaps;
  if (session.sourceScenes?.length) details.separateScenes = session.sourceScenes.map(r=>r.source);
  if (session.chapter && session.week) {
    details.sourceCalendar = [session.chapter, session.week];
    const expectedWeek = (session.chapter - 1) * 4 + session.week;
    if (expectedWeek !== slot.week) measure(stats,"calendarDifferences");
  }
  if (session.turns.length) measure(stats,"sessionsWithChoices");
  measure(stats,"sessions");
  const visit = makeVisit(null,1);
  for (const [index,turn] of session.turns.entries()) {
    assert.ok(!seen.has(turn.id),turn.id);
    seen.add(turn.id);
    checkSource(turn.source);
    const rendered = playableTurn(live.turns[index], visit);
    const flags = {};
    const mark = (key,code) => { (flags[key] ??= []).push(code); };
    if (rendered.adapted) { flags.bridge = true; measure(stats,"bridgesInSample"); }
    if (!turn.client?.trim()) flags.noOpening = true;
    if (turn.conditional) flags.conditional = true;
    if (turn.kind) flags.kind = turn.kind;
    if (turn.unassignedSourceReactions?.length) flags.unassigned = turn.unassignedSourceReactions.length;
    if (!turn.feedback && !turn.options.some(o=>o.feedback)) flags.noSupervision = true;
    const ids = new Set();
    for (const o of turn.options) {
      assert.ok(!ids.has(o.id) && o.text?.trim(), turn.id + "/" + o.id);
      ids.add(o.id);
      if (!o.reply?.trim()) { mark("noReply",o.id); measure(stats,"noReply"); }
      else if (/^[\s.\-–—…]+$/.test(o.reply)) { mark("punctuationReply",o.id); measure(stats,"punctuationReplies"); }
      if (!o.quality) { mark("noRating",o.id); measure(stats,"noRating"); }
      if (o.feedback) { mark("hasIndividualReason",o.id); measure(stats,"individualReasons"); }
      measure(stats,"options");
    }
    // Identify likely implementation notes in visible text; an English clinical acronym alone does not trigger this check.
    const internal = /\b(?:[a-z]+(?:_[a-z0-9]+)+|alliance\s*[+=]\s*\d+)\b/i;
    const fields = [["client",rendered.client], ...rendered.options.flatMap(o=>[[o.id+".text",o.text],[o.id+".reply",o.reply]])];
    for (const [key,value] of fields) if (value && internal.test(value)) mark("checkVisibleCode",key);
    if (flags.checkVisibleCode) measure(stats,"visibleCodeTurns");
    const entry = [turn.id, turn.source, [...ids].join(""), flags];
    details.turns.push(entry);
    measure(stats,"turns");
  }
  return details;
}
if (!process.argv.includes("--check")) fs.mkdirSync(output,{recursive:true});
const summary = [];
const register = ["# مرور پرونده‌ها و ثبت نظر محسن", "",
  "در هر ردیف یک نقطهٔ مشخص برای مرور آن پرونده آمده است. در نسخهٔ درایو روی همان ردیف کامنت بگذارید. برای اشاره به صحنه‌ای دیگر شمارهٔ جلسه، عبارت روی صفحه و گزینه‌ای که زدید کافی است.",
  "تعداد واکنش خالی مربوط به نسخهٔ منبع است. نبود این کمبود به معنای تأیید علمی یا درست بودن پیوستگی گفت‌وگو نیست.", ""];
for (const track of Object.keys(trackLengths)) {
  const focus = readJson(path.join(output,track+"-focus.json"));
  const entries = catalog.cases.filter(c=>c.trackId === track).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
  assert.deepEqual(Object.keys(focus).sort(),entries.map(c=>c.id).sort());
  register.push("## "+({adult:"فردی بزرگسال",couples:"زوج",child:"کودک و نوجوان"})[track], "");
  const slots = calendar(entries);
  const cases = [];
  for (const c of entries) {
    const source = readJson(path.join(dataDir,c.path));
    const live = prepareCase(applySceneCopy(structuredClone(source)));
    const stats = {};
    const seen = new Set();
    const mySlots = slots.filter(x=>x.caseId === c.id).sort((a,b)=>a.v-b.v);
    assert.equal(source.sessions.length,mySlots.length,c.id);
    const sessions = source.sessions.map((s,i)=>inspectSession(s,live.sessions[i],mySlots[i],stats,seen));
    const item = focus[c.id];
    assert.ok(seen.has(item.turn) && item.focus?.trim(),c.id);
    const anchor = source.sessions.flatMap(s=>s.turns).find(t=>t.id===item.turn);
    const review = {...item,source:anchor.source};
    const repeats = repeatedAcrossVisits(source.sessions);
    stats.crossVisitExactRepeatGroups = repeats.length;
    const totals = coverage.cases[c.id];
    assert.equal(stats.turns,totals.choiceTurns);
    assert.equal(stats.options,totals.choices);
    assert.equal(stats.noReply || 0,totals.choices-totals.choicesWithSourceReaction);
    assert.equal(stats.noRating || 0,totals.choices-totals.choicesWithExplicitQuality);
    const dossier = {case:c.id,title:c.title,track,stats,review,possibleRepetition:repeats,admission:admissions[c.id],sourceFiles:source.sourceDetails,
      alternateSources:source.alternateSources,sourceGaps:source.gaps,unplaced:source.reviewFragments.map(f=>({reason:f.reason,source:f.source,ids:(f.turns || []).map(t=>t.id)})),
      endings:source.endingReferences,sessions};
    cases.push(JSON.stringify(dossier));
    summary.push({case:c.id,title:c.title,track,stats});
    register.push("### "+c.title+" ("+c.id+")", "",
      stats.sessions.toLocaleString("fa-IR")+" جلسه، "+(stats.noReply || 0).toLocaleString("fa-IR")+" انتخاب با واکنش خالی در دادهٔ منبع.",
      "",review.focus,"","صحنهٔ مرجع "+review.turn+"، "+review.source+".","","نظر محسن و شمارهٔ جلسه یا انتخاب: …","");
  }
  const legend = {version:"009",track,chapters:trackLengths[track],clinicalReleaseAllowed:false,
    key:"Each turn = [id, archive file:line range, available choice IDs in source order, flags]. Source text lives under docs/content-revision/gemini-intake-2026-11-23/text/Fxxx.txt. Session order links successive visits of one case. week = absolute week of the review build. sourceCalendar = explicitly authored [chapter,week].",
    flags:"noReply = empty authored reaction, punctuationReply = punctuation only. noRating = no explicit imported quality label, not an error verdict. hasIndividualReason = a reason attached directly to the choice; shared rationale is separate. noSupervision = neither kind. conditional/kind reflect source extraction. bridge = replaced in a runtime probe without prior agreement (other player states may differ). checkVisibleCode = candidate for manual inspection, field names under the rendered turn. unassigned = reactions without option association. possibleRepetition groups normalized client lines or identical choice sets of >=40 characters repeated across sessions of the same case. Repetition may be appropriate. An absent flag means no match for that check, never a clinical signoff."};
  writeArtifact(track+".json",JSON.stringify(legend).slice(0,-1)+',\n"cases":[\n'+cases.join(",\n")+"\n]}\n");
}
writeArtifact("CASE-REGISTER.fa.md",register.join("\n").trimEnd()+"\n");
console.log(JSON.stringify(summary.reduce((total,row)=>{
  const bucket = total[row.track] ??= {};
  for (const [k,v] of Object.entries(row.stats)) measure(bucket,k,v);
  return total;
},{})));
