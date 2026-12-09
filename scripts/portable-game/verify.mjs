// Run against an extracted delivery, without any service or npm dependency.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
const root = pathToFileURL(resolve(process.argv[2] || "deliverables/RavanPlus-Game/web")+"/");
const load = async path => JSON.parse(await readFile(new URL(path,root)));
const {calendar, available, supervisionReady, weekNow, emptyFile, makeVisit, sessionForVisit, playableTurn, trackLengths} = await import(new URL("campaign/model.mjs",root));
const {prepareCampaignCase} = await import(new URL("campaign/case-loader.mjs",root));
const index = await load("campaign-data/index.json");
const admissions = await load("campaign/admissions.json");
const shared = new Map();
function extra(name) {
  if (!shared.has(name)) shared.set(name,load("campaign/"+name));
  return shared.get(name);
}
let sessions=0, turns=0, options=0, weeks=0;
for (const track of index.tracks) {
  const cases = index.cases.filter(c=>c.trackId===track.id).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
  const files = Object.fromEntries(cases.map(c=>[c.id,emptyFile()]));
  const slots = calendar(cases);
  assert.equal(new Set(slots.map(s=>s.chapter)).size,trackLengths[track.id]);
  for (const c of cases) {
    const data = await prepareCampaignCase(await load("campaign-data/"+c.path),extra);
    assert.equal(data.sessions.length,c.sessionCount);
    for (const [i,source] of data.sessions.entries()) {
      const visit=makeVisit(null,4), s=sessionForVisit(source,visit);
      const prefix=c.id+"-S"+String(i+1).padStart(2,"0")+"-";
      assert.ok(s.turns.length,prefix);
      const ticket=new Set();
      for (const raw of s.turns) {
        const t=playableTurn(raw,visit);
        assert.ok(t.id.startsWith(prefix) && !ticket.has(t.id),t.id);
        ticket.add(t.id);
        assert.ok(t.options.length,t.id);
        for (const o of t.options) {
          assert.match(o.id,/^[A-Za-z0-9_-]+$/);
          assert.ok(typeof o.text==="string" && o.text.trim(),t.id);
          options++;
        }
        turns++;
      }
      sessions++;
    }
  }
  for (const week of new Set(slots.map(s=>s.week))) {
    assert.equal(weekNow(slots,files),week);
    const booked=slots.filter(s=>s.week===week);
    for (const s of booked) {
      assert.ok(available(s,week,files),s.caseId+"/"+s.v);
      files[s.caseId].visits[s.v]={complete:true};
    }
    assert.ok(supervisionReady(booked,files));
    booked.forEach(s=>{files[s.caseId].visits[s.v].supervisionReviewed=true;});
    weeks++;
  }
  assert.equal(weekNow(slots,files),null);
}
console.log(JSON.stringify({cases:index.cases.length,sessions,turns,options,weeks,tracks:index.tracks.length}));
