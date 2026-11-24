import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {applyCoupleCompletion,coupleCompletionTurn} from "../../public/campaign/cp17-ending.mjs";
import {sessionForVisit,playableTurn,makeVisit,prepareCase,clinicalEntries} from "../../public/campaign/model.mjs";
import {applySceneCopy} from "../../public/campaign/session-clock.mjs";

const read=async id=>JSON.parse(await readFile(new URL("../../public/campaign-data/couples/"+id+".json",import.meta.url),"utf8"));
const series=prepareCase(applySceneCopy(applyCoupleCompletion(await read("CP-17"))));
const original=prepareCase(applySceneCopy(await read("CP-17")));
const other=applyCoupleCompletion(await read("CP-18"));
assert.equal(series.sessions.length,14);
assert.equal(other.sessions.length,16);
assert.equal(other.sessions[5].turns.length,10);
assert.equal(applyCoupleCompletion(other).sessions[5].turns.length,10);
assert.ok(!other.sessions[5].gaps.length);
assert.match(other.sessions[5].turns[9].options[1].chartEntry,/قرار مشترکی.*تعیین نشد/);
assert.ok(other.sessions[5].turns[9].options.every(o=>o.reply && o.quality && o.feedback && o.chartEntry));
for(const session of series.sessions.slice(11)){
  assert.equal(session.turns.length,10);
  assert.equal(session.gaps.length,0);
  assert.equal(new Set(session.turns.map(t=>t.id)).size,10);
  assert.equal(applyCoupleCompletion(series).sessions[session.number-1].turns.length,10);
  session.previousScript=original.sessions[session.number-1];
  assert.equal(sessionForVisit(session,{reviewVersion:244,complete:true,cursor:0,picks:{}}).turns.length,0);
  assert.equal(sessionForVisit(session,makeVisit(null,1)).turns.length,10);
  for(let seed=0;seed<3;seed++){
    const visit=makeVisit(null,seed);
    for(const t of session.turns){
      const active=playableTurn(t,visit);
      assert.equal(active.id,t.id);
      assert.equal(new Set(active.options.map(o=>o.id)).size,active.options.length);
      assert.ok(active.options.every(o=>o.reply && o.feedback && o.chartEntry && o.quality));
      const prose=JSON.stringify(active);
      assert.doesNotMatch(prose,/سپهر|ADHD|Trust=|clinical_release_allowed/);
      visit.picks[t.id]="A";
    }
    assert.ok(clinicalEntries(session,visit).length>=8);
  }
}
const [s12,s13,s14]=series.sessions.slice(11);
for(const [session,expected] of [[s12,/ثبت نکنیم/],[s13,/توافق نرسیدیم/]]){
  const visit=makeVisit(null,0);
  visit.picks[session.turns[8].id]="B";
  assert.match(playableTurn(session.turns[9],visit).client,expected);
}
for(const [previous,current] of [[s12,s13],[s13,s14]]){
  const previousId=previous.turns[8].id;
  const next=current.turns[0];
  const v=makeVisit(null,0);
  const initial=playableTurn(next,v).client;
  for(const interval of ["done","partial","barrier","declined","unknown"]){
    const matching={...v,interval,priorEvidence:{turn:previousId,pick:"A"}};
    assert.notEqual(playableTurn(next,matching).client,initial);
    assert.equal(playableTurn(next,{...matching,priorEvidence:{turn:previousId,pick:"B"}}).client,initial);
    assert.equal(playableTurn(next,{...matching,priorEvidence:{turn:"unrelated",pick:"A"}}).client,initial);
  }
}
const decision=s14.turns[8],close=s14.turns[9];
const results=[/سه ماه/,/درخواست ادامه/,/ادامهٔ مشترک را فعلاً نخواست/];
for(let seed=0;seed<3;seed++){
  const v=makeVisit(null,seed);
  assert.match(playableTurn(decision,v).options[0].chartEntry,results[seed]);
  v.picks[decision.id]="C";
  const repair=playableTurn(close,v);
  assert.match(repair.options[0].text,/زود نتیجه گرفتم/);
  assert.match(repair.options[1].chartEntry,/توافق روشنی به دست نیامد/);
  assert.match(coupleCompletionTurn(close,{...v,picks:{[decision.id]:"A"}}).options[0].feedback,/در پایان/);
}
console.log("CP-17 30 turns, three distinct dispositions, correction/decline and carry-over from actual agreements; CP-18 closing and old archives verified.");
