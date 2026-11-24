import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {applySceneCopy} from "../../public/campaign/session-clock.mjs";
import {reviewedTurn} from "../../public/campaign/review-dialogue.mjs";
import {applySupervisionRepairs} from "../../public/campaign/supervision-repairs.mjs";

const loadCase=async path=>applySceneCopy(JSON.parse(await readFile(new URL("../../public/campaign-data/"+path+".json",import.meta.url),"utf8")));
const [couple,child,adult,farhad,nima,finances]=await Promise.all([
  loadCase("couples/CP-03"),loadCase("child/CH-02"),loadCase("adult/AD-03"),
  loadCase("adult/AD-07"),loadCase("adult/AD-11"),loadCase("couples/CP-07")
]);
const visit={reviewVersion:245,seed:0,picks:{},interval:"none",priorEvidence:null};
const target=[...couple.sessions[2].turns,...couple.sessions[3].turns.slice(0,2),
              ...child.sessions[3].turns.slice(0,3),...adult.sessions[0].turns.slice(0,3),
              farhad.sessions[12].turns[11],nima.sessions[6].turns[11],finances.sessions[5].turns[0]];
const apply=(source,v=visit)=>{
  const base=reviewedTurn(source,v) || source;
  const original=JSON.stringify(base);
  const effective=applySupervisionRepairs(base,v,source);
  assert.equal(JSON.stringify(base),original,"Authored case mutated: "+source.id);
  return effective;
};
for(const turn of target){
  const scene=apply(turn);
  assert.ok(scene,turn.id);
  assert.deepEqual(scene.options.map(o=>[o.id,o.quality]),turn.options.map(o=>[o.id,o.quality]));
  assert.equal(new Set(scene.options.map(o=>o.feedback)).size,4,turn.id);
  for(const option of scene.options){
    assert.ok(option.feedback?.trim() && option.reply?.trim(),turn.id+"/"+option.id);
    if(turn.id.startsWith("CP-03-")){
      assert.ok(option.chartEntry?.trim(),turn.id+"/"+option.id);
      assert.doesNotMatch(option.reply,/اتحاد درمانی:|شفافیت مرزها:|[۰-۹]+٪/);
    }
  }
}
const first=couple.sessions[2].turns[0];
const actualB=apply(first).options.find(o=>o.id==="B");
assert.equal(actualB.reply,reviewedTurn(first,visit).options.find(o=>o.id==="B").reply);
assert.match(apply(first).options.find(o=>o.id==="C").feedback,/بی‌اعتمادی/);
assert.match(apply(first).options.find(o=>o.id==="C").reply,/اعتماد ندارم/);
const prove=(turn,pick="A",interval="done")=>({...visit,priorEvidence:{turn,pick},interval});
assert.doesNotMatch(apply(first).client,/نوشتیم|پر کردیم/);
assert.match(apply(first,prove("CP-03-S02-T09")).client,/با هم نوشتیم/);
assert.doesNotMatch(apply(first,prove("CP-03-S02-T09","D")).client,/با هم نوشتیم/);
const eighth=couple.sessions[2].turns[7], ninth=couple.sessions[2].turns[8];
assert.match(apply(ninth,{...visit,picks:{[eighth.id]:"A"}}).client,/جمله‌م رو امتحان کنم/);
for(const pick of ["B","C","D"])assert.doesNotMatch(apply(ninth,{...visit,picks:{[eighth.id]:pick}}).client,/امتحان کنم|تمرینمون/);
const next=couple.sessions[3].turns[0];
const states=["done","partial","barrier","declined","unknown"];
const openings=states.map(state=>apply(next,prove(ninth.id,"A",state)));
assert.equal(new Set(openings.map(s=>s.client)).size,states.length);
assert.match(openings[0].client,/پدرم حرف زدم/);
assert.match(openings[1].client,/هنوز مونده/);
for(const s of [apply(next),...openings.slice(1)]){
  assert.doesNotMatch(s.client,/پدرم حرف زدم|برای ودیعه/);
  for(const option of s.options)assert.doesNotMatch(option.chartEntry,/با پدر صحبت کرد|کمک احتمالی به ودیعه/);
}
assert.doesNotMatch(apply(couple.sessions[3].turns[1]).client,/مسکن حل شده/);
const play=apply(child.sessions[3].turns[0]);
assert.match(play.options[0].text,/ساختن سفینه/);
assert.doesNotMatch(play.options[0].text,/کاملاً سالم|ندارد|تشخیص قطعی/);
assert.match(play.options[2].feedback,/الناز/);
assert.equal(play.options[1].reply,reviewedTurn(child.sessions[3].turns[0],visit).options[1].reply);
assert.equal(applySupervisionRepairs(couple.sessions[0].turns[0],visit),null);
const contact=finances.sessions[5].turns[0], money=apply(contact);
assert.equal(money.options[1].reply,reviewedTurn(contact,visit).options[1].reply);
assert.match(money.options[2].reply,/نگفتم سپیده تهدیدم کرده/);
assert.match(money.options[3].feedback,/توقف/);
assert.match(apply(farhad.sessions[12].turns[11]).options[3].chartEntry,/با لغو مشروطِ جلسه موافقت نکرد/);
assert.match(apply(nima.sessions[6].turns[11]).options[2].chartEntry,/ایمیل شرکت را نپذیرفت/);
for(const turn of target.slice(-3)){
  for(const option of apply(turn).options){
    assert.doesNotMatch(option.text+" "+option.reply, /[A-Za-z]+_[A-Za-z]+|P4-W|اضطراب:|اتحاد درمانی:|شفافیت مرزها:|[۰-۹]+٪/);
    assert.ok(option.chartEntry.trim());
  }
}
console.log("21 authored turns / 84 selected replies and rationales, three preserved 244 replies, two homework handoffs, all three closing/financial repairs and inherited grading verified.");
