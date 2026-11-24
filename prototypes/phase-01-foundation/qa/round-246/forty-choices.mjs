import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,clinicalEntries} from "../../public/campaign/model.mjs";

const publicRoot=new URL("../../public/",import.meta.url);
const read=async path=>JSON.parse((await readFile(path,"utf8")).replace(/^\uFEFF/,""));
const raw=await read(new URL("../../../../docs/content-revision/round-246/025-GEMINI-40-CHOICES-RESPONSE.json",import.meta.url));
const originalRequest=await read(new URL("../../../../docs/content-revision/round-245/025-GEMINI-CHOICE-REVIEW.json",import.meta.url));
const cases=new Map();
for(const [id,track] of [["AD-20","adult"],["CP-14","couples"],["CH-16","child"]]){
  const data=await read(new URL("campaign-data/"+track+"/"+id+".json",publicRoot));
  cases.set(id,await prepareCampaignCase(data,name=>read(new URL("campaign/"+name,publicRoot))));
}
let checked=0;
for(const r of raw.items){
  const request=originalRequest.scenes.find(s=>s.turn===r.turn_id);
  const session=cases.get(r.case_id).sessions.find(s=>r.turn_id.startsWith(s.id+"-"));
  const scene=session.turns.find(t=>t.id===r.turn_id);
  assert.equal(scene.source,request.source);
  const original=scene.options.find(o=>o.id===r.choice_id);
  assert.equal(original.text,r.therapist_text);
  for(const lastAnswer of ["A","B","C","D"]){
    const visit=makeVisit(null,1);
    const index=session.turns.indexOf(scene);
    for(const earlier of session.turns.slice(0,index))visit.picks[earlier.id]=lastAnswer;
    const last=playableTurn(scene,{...visit,reviewVersion:245}).options.find(o=>o.id===r.choice_id);
    assert.ok(!last.reply && !last.reviewAlternative,scene.id);
    const live=playableTurn(scene,visit).options.find(o=>o.id===r.choice_id);
    for(const field of ["reply","chartEntry","feedback","reviewAlternative"])assert.ok(live[field]?.trim(),scene.id+"/"+r.choice_id+" "+field);
    assert.equal(live.text,last.text);
    assert.equal(live.quality,last.quality);
    visit.picks[scene.id]=r.choice_id;
    assert.ok(clinicalEntries(session,visit).includes(live.chartEntry));
    assert.deepEqual(clinicalEntries(session,{...visit,clinicalEntries:["یادداشت قبلی"]}),["یادداشت قبلی"]);
    checked++;
  }
}
assert.equal(checked,160);
const taranom=cases.get("CH-16");
const visit=makeVisit(null,2);
const third=taranom.sessions[0].turns[2], eighth=taranom.sessions[0].turns[7];
assert.match(playableTurn(third,visit).client,/دلیل جسمی/);
for(const choice of ["A","B","C","D"]){
  visit.picks[third.id]=choice;
  const closing=playableTurn(eighth,visit).options.find(o=>o.id==="A");
  assert.equal(closing.text.includes("دربارهٔ پیگیری تیروئید حرف زدیم"),choice==="C");
  assert.match(closing.reply,/همون موقع نتونستم بنویسم/);
  assert.doesNotMatch(closing.chartEntry,/نسخه نوشته شد|آزمایش انجام شد/);
}
const next=playableTurn(taranom.sessions[1].turns[0],makeVisit(null,3));
assert.match(next.client,/۲٫۱/);
const note=next.options.find(o=>o.id==="A").chartEntry;
assert.match(note,/به گفتهٔ مادر/);
assert.match(note,/ترنم از دو بار تپش/);
console.log("40 exact choices × 4 preceding-choice histories, old sessions, grades, clinical notes and supervisor evidence verified.");
