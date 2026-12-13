import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PREFIX, makeVisit, emptyFile} from "../../public/campaign/model.mjs";
import {exportReviewerBackup, importReviewerBackup} from "../../public/campaign/reviewer-backup.mjs";

class Storage {
  data = new Map();
  quota = Infinity;
  get length() { return this.data.size; }
  key(i) { return [...this.data.keys()][i] ?? null; }
  getItem(k) { return this.data.get(k) ?? null; }
  setItem(k, v) {
    const size = [...this.data.values()].reduce((n, s) => n+s.length, 0);
    if (size-(this.getItem(k)?.length || 0)+v.length > this.quota) throw Error("quota");
    this.data.set(k, v);
  }
  removeItem(k) { this.data.delete(k); }
  save(k, v) { this.setItem(k, JSON.stringify(v)); }
}
const desk = PREFIX + ":review-desk:268:adult:";
const direct = PREFIX + ":case-preview:AD-01:2:268:adult:";
const bookmark = PREFIX + ":review-location:268:adult";
const dump = s => Object.fromEntries([...s.data].sort(([a], [b]) => a.localeCompare(b)));
function source() {
  const s = new Storage(), previous = makeVisit(null, 31), file = emptyFile();
  Object.assign(previous,{complete:true, supervisionReviewed:true, note:"یادداشت سوپرویژن", picks:{"AD-01-S01-T02":"B"}});
  const visit = makeVisit(previous, 89);
  Object.assign(visit,{started:true, cursor:1, note:"یادداشت جلسه", plan:"برنامهٔ ارزیاب", picks:{"AD-01-S02-T01":"C"}});
  Object.assign(file.visits, {0:previous, 1:visit});
  s.save(desk+"view",{screen:"desk",tab:"calendar"});
  s.save(desk+"office",{growth:{1:"یادداشت رشد"},expenses:[{label:"تدارکات",amount:10,week:1}]});
  s.save(direct+"AD-01",file);
  s.save(direct+"view",{screen:"room",id:"AD-01",v:1,noteAt:1,reading:{turn:"AD-01-S02-T02",option:"B"}});
  s.save(bookmark,{id:"AD-01",session:2});
  return s;
}

test("desk, separate case, bookmark, editor drafts and unrelated data", () => {
  const active = source(), clean = dump(active);
  const foreign = [PREFIX+":review-desk:267:adult:view", PREFIX+":review-desk:268:child:view", "unrelated", desk+"unexpected"];
  for (const k of foreign) active.setItem(k, "private");
  const serialized = exportReviewerBackup(active, "adult");
  assert.ok(!serialized.includes("private"));
  const other = new Storage();
  for (const k of foreign) other.setItem(k, "keep");
  other.save(desk+"AD-05",emptyFile());
  importReviewerBackup(other,"adult",serialized);
  assert.equal(other.getItem(desk+"AD-05"),null);
  for (const k of foreign) { assert.equal(other.getItem(k),"keep"); other.removeItem(k); }
  assert.deepEqual(dump(other),clean);
});

test("in-memory edits supersede durable data, including explicitly clearing a bookmark", () => {
  const active = source(), updated = JSON.stringify({screen:"desk",tab:"files"});
  const overrides = new Map([[desk+"view",updated],[bookmark,null]]);
  const result = new Storage();
  importReviewerBackup(result,"adult",exportReviewerBackup(active,"adult",overrides));
  assert.equal(result.getItem(desk+"view"),updated);
  assert.equal(result.getItem(bookmark),null);
  assert.ok(result.getItem(direct+"AD-01"));
  assert.ok(active.getItem(bookmark));
  assert.equal(JSON.parse(exportReviewerBackup(null,"adult",overrides)).entries.length,1);
  assert.throws(()=>exportReviewerBackup(null,"adult"));
});

test("malformed, foreign, unsupported and unsafe records never replace prior data", () => {
  const active=source(), snapshot=exportReviewerBackup(active,"adult"), before=dump(active);
  for (const mutate of [
    d=>{d.edition=267;}, d=>{d.track="child";}, d=>{d.entries=[];},
    d=>d.entries.push(d.entries[0]), d=>d.entries.push(["unrelated",{token:true}]),
    d=>d.entries.push([desk+"AD-02",{visits:"bad"}]),
    d=>d.entries.push([desk+"AD-02",{visits:{0:{...makeVisit(null,3),picks:["A"]}}}]),
    d=>d.entries.push([desk+"AD-02",{visits:{},turns:[{}]}]),
    d=>d.entries.push([desk+"AD-02",JSON.parse('{"visits":{},"nested":{"__proto__":{}}}')]),
    d=>d.entries.push([PREFIX+":case-preview:AD-01:2:268:adult:AD-02", emptyFile()]),
    d=>{d.entries.find(([key])=>key===direct+"view")[1].id="AD-02";},
    d=>{d.entries=d.entries.filter(([key])=>key===bookmark);},
    d=>{d.entries=d.entries.filter(([key])=>key!==direct+"AD-01" && key!==bookmark);},
    d=>{const view=d.entries.find(([key])=>key===direct+"view")[1];view.screen="learn";view.v=3;},
    d=>{d.entries.find(([key])=>key===bookmark)[1].session=99;}
  ]) {
    const data=JSON.parse(snapshot);mutate(data);
    assert.throws(()=>importReviewerBackup(active,"adult",JSON.stringify(data)));
    assert.deepEqual(dump(active),before);
  }
  assert.throws(()=>importReviewerBackup(active,"adult","{broken"));
  assert.deepEqual(dump(active),before);
});

test("synthetic prior history, case notes, supervision and unset optional values roundtrip verbatim",()=>{
  const scratch=source();
  const file=JSON.parse(scratch.getItem(direct+"AD-01"));
  file.visits[0]={...makeVisit(null,0),complete:true,supervisionReviewed:true,simulated:true,note:"سابقهٔ فرضی"};
  Object.assign(file.visits[1],{
    supervisionFocus264:null, priorEvidence:null, priorChart:[], priorityLinks:[], supervisionRead:{"AD-01-S02-T01":"A"},
    revisions:[{field:"note",text:"یادداشت قبلی",at:"2026-12-11T11:00:00Z"}],
    clinicalEntries:["مشاهدهٔ تمرینی"], plan:"پیش‌نویس", niloufarPhysicianPlan265:false
  });
  scratch.save(direct+"AD-01",file);
  const restored=new Storage();
  importReviewerBackup(restored,"adult",exportReviewerBackup(scratch,"adult"));
  assert.deepEqual(dump(restored),dump(scratch));
});

test("quota failure restores original raw bytes, including removed and replaced keys", () => {
  const target=source(), desired=source();
  target.setItem(desk+"AD-04",' { "visits": {} } ');
  target.save(desk+"view",{screen:"desk",tab:"messages"});
  target.setItem("other","keep");
  const before=dump(target);
  target.quota=[...target.data.values()].reduce((n,raw)=>n+raw.length,0);
  desired.save(desk+"view",{screen:"desk"});
  desired.save(desk+"office",{expenses:[],growth:{1:"ی".repeat(12000)}});
  assert.throws(()=>importReviewerBackup(target,"adult",exportReviewerBackup(desired,"adult")));
  assert.deepEqual(dump(target),before);
});

test("edition 268 case namespaces match every session count in the source catalogue",async()=>{
  const index=JSON.parse(await readFile(new URL("../../public/campaign-data/index.json",import.meta.url),"utf8"));
  for(const c of index.cases) {
    const key=n=>PREFIX+":case-preview:"+c.id+":"+n+":268:"+c.trackId+":view";
    const value=JSON.stringify({screen:"dossier",id:c.id,v:c.sessionCount-1});
    assert.doesNotThrow(()=>exportReviewerBackup(null,c.trackId,new Map([[key(c.sessionCount),value]])));
    assert.throws(()=>exportReviewerBackup(null,c.trackId,new Map([[key(c.sessionCount+1),value]])));
  }
});
