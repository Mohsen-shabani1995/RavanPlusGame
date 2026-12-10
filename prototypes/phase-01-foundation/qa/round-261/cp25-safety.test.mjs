import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit,clinicalEntries,selections,weekNow} from "../../public/campaign/model.mjs";
import {childDisclosure,childSafetyPending,resumeSafety261,scheduledAfterSafety} from "../../public/campaign/cp25-safety-261.mjs";
import {immediateSupervision,waitingForSupervisor} from "../../public/campaign/ui-258.mjs";

const raw=JSON.parse(await readFile(new URL("../../public/campaign-data/couples/CP-25.json",import.meta.url),"utf8"));
const data=await prepareCampaignCase(raw);
const first=data.sessions[0];
const fresh=()=>({...makeVisit(null,6),reviewVersion:261,started:true});
const slots=[{caseId:"CP-25",week:40,v:0},{caseId:"CP-25",week:41,v:1},{caseId:"CP-26",week:41,v:0}];
const full=visit=>sessionForVisit(first,visit);

for(const pick of ["A","B","C","D"])test("disclosure "+pick+" routes to separate safety, chart, and supervisor",()=>{
  const visit=fresh(),file={visits:{0:visit}},files={"CP-25":file,"CP-26":{visits:{}}};
  const session=full(visit);
  assert.deepEqual(session.turns.map(t=>t.id),["CP-25-S01-T01","CP-25-S01-T02",childDisclosure,"CP-25-S01-SAFETY","CP-25-S01-HANDOFF"]);
  for(const t of session.turns){
    const played=playableTurn(t,visit),o=t.id===childDisclosure?played.options.find(x=>x.id===pick):played.options[0];
    assert.ok(o);
    if(t.id===childDisclosure){
      assert.ok(o.pendingClinicalReview && o.needsReview && !o.quality);
      assert.ok(o.feedback && o.reply);
    }
    visit.picks[t.id]=o.id;visit.cursor++;
  }
  assert.equal(selections(session,visit).length,5);
  const entries=clinicalEntries(session,visit);
  assert.ok(entries.some(e=>e.includes("متوقف شد")));
  assert.ok(entries.some(e=>e.includes("به دکتر شعبانی تحویل شد")));
  visit.clinicalEntries=entries;visit.complete=true;
  assert.equal(childSafetyPending(file),true);
  assert.equal(immediateSupervision(slots[0],visit),true);
  const effective=scheduledAfterSafety(slots,file);
  assert.deepEqual(effective,[slots[0],slots[2]]);
  assert.equal(waitingForSupervisor(effective,files,40),slots[0]);
  visit.supervisionReviewed=true;
  assert.equal(weekNow(effective,files),41);
  const reloaded=JSON.parse(JSON.stringify(visit));
  assert.deepEqual(clinicalEntries(full(reloaded),reloaded),entries);
});

test("resume old partial room at the safety handoff, preserve completed archives",()=>{
  const old={...fresh(),reviewVersion:259,cursor:6,note:"یادداشت قبلی"};
  for(const t of first.turns.slice(0,6))old.picks[t.id]="A";
  const original=structuredClone(old);
  assert.equal(resumeSafety261(old),true);
  assert.equal(old.cursor,3);
  assert.deepEqual(old.picks,original.picks);
  assert.equal(old.note,original.note);
  assert.equal(full(old).turns[old.cursor].id,"CP-25-S01-SAFETY");
  assert.equal(resumeSafety261(old),false);
  const completed={...original,complete:true};
  assert.equal(resumeSafety261(completed),false);
  assert.equal(full(completed).turns.length,first.turns.length);
  assert.deepEqual(scheduledAfterSafety(slots,{visits:{0:completed,1:{complete:true}}}),slots);
  assert.equal(childSafetyPending({visits:{0:{...completed,simulated:true}}}),false);
});
