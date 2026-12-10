import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {adultAgreement259,adultOpeningContext259} from "../../public/campaign/adult-dialogue-259.mjs";
import {clinicalEntries,makeVisit,playableTurn,selections,sessionForVisit} from "../../public/campaign/model.mjs";

const root=new URL("../../public/",import.meta.url);
const json=async name=>JSON.parse(await readFile(new URL(name,root),"utf8"));
const load=async id=>prepareCampaignCase(await json("campaign-data/adult/"+id+".json"),n=>json("campaign/"+n));
const [raha,kian]=await Promise.all([load("AD-03"),load("AD-04")]);
function first(data,picks){
  const prior={...makeVisit(null,10),reviewVersion:259,complete:true,picks};
  prior.homework=adultAgreement259(data.sessions[0],prior);
  return prior;
}
function second(data,prior,seed,edition=261){
  const visit={...makeVisit(prior,seed),reviewVersion:edition};
  return Object.assign(visit,adultOpeningContext259(data.id,1,prior,visit));
}
function play(data,visit,suffix){
  const session=sessionForVisit(data.sessions[1],visit);
  return playableTurn(session.turns.find(t=>t.id===session.id+"-T"+suffix),visit);
}
const agreed=first(raha,{"AD-03-S01-T15":"A"});

test("Raha's report is heard in the room, survives reloading, and changes the next question, chart and supervision",()=>{
  const reports=new Set(),replies=new Set();
  for(const [seed,status] of ["done","partial","barrier","declined","unknown"].entries()){
    const visit=second(raha,agreed,seed);
    const open=play(raha,visit,"01"),old=play(raha,{...visit,reviewVersion:259},"01");
    const asked=open.options.find(o=>o.id==="raha-ask-about-note");
    assert.deepEqual(open.options.slice(0,-1),old.options);
    assert.equal(visit.interval,"unknown");
    assert.equal(asked.quality,null);
    assert.equal(play(raha,visit,"03").options.some(o=>o.id==="raha-follow-her-account"),false);
    assert.equal(asked.reply.includes("سه‌شنبه"),status==="partial");
    visit.picks[open.id]=asked.id;
    const review=play(raha,visit,"03"),follow=review.options.find(o=>o.id==="raha-follow-her-account");
    assert.deepEqual(play(raha,JSON.parse(JSON.stringify(visit)),"03"),review);
    assert.deepEqual(review.options.slice(0,-1),play(raha,{...visit,reviewVersion:259},"03").options);
    assert.equal(follow.quality,null);
    assert.equal(review.client.includes("سه‌شنبه"),status==="partial");
    visit.picks[review.id]=follow.id;
    assert.deepEqual(clinicalEntries(raha.sessions[1],visit),[asked.chartEntry,follow.chartEntry]);
    const chosen=selections(raha.sessions[1],visit).map(r=>r.picked);
    assert.deepEqual(chosen.map(o=>[o.reply,o.feedback]),[[asked.reply,asked.feedback],[follow.reply,follow.feedback]]);
    reports.add(asked.reply);replies.add(follow.reply);
  }
  assert.equal(reports.size,5);assert.equal(replies.size,5);
});
test("Raha's archived, simulated and unwitnessed histories never gain an invented note or weekday",()=>{
  for(const prior of [null,{...agreed,simulated:true},{...agreed,complete:false},
    first(raha,{"AD-03-S01-T15":"B"}),{...agreed,homework:{...agreed.homework,ref:"other"}}]){
    const visit=second(raha,prior,1);
    visit.interval="partial";visit.picks["AD-03-S02-T01"]="raha-ask-about-note";
    assert.ok(!play(raha,visit,"01").options.some(o=>o.id==="raha-ask-about-note"));
    assert.ok(!play(raha,visit,"03").client.includes("سه‌شنبه"));
  }
  const v=second(raha,agreed,0,259);
  assert.ok(!play(raha,v,"01").options.some(o=>o.id==="raha-ask-about-note"));
  for(const state of ["done","partial","barrier","declined"]){
    const visit=second(raha,agreed,4);visit.interval=state;
    const answer=play(raha,visit,"01").options.at(-1);
    assert.equal(answer.reply.includes("سه‌شنبه"),state==="partial");
    assert.ok(!play(raha,visit,"03").client.includes("سه‌شنبه"));
  }
});
test("Kian reports his appointment status only if a follow-up was previously discussed and he was asked",()=>{
  for(const witnessed of ["AD-04-S01-T09","AD-04-S01-T10"]){
    const prior=first(kian,{[witnessed]:"A"});
    const visit=second(kian,prior,1);
    const open=play(kian,visit,"01"),old=play(kian,{...visit,reviewVersion:259},"01");
    const question=open.options.find(o=>o.id==="kian-ask-about-followup");
    assert.deepEqual(open.options.slice(0,-1),old.options);
    assert.equal(question.quality,null);
    assert.match(question.reply,/هنوز برای پیگیری وقت نگرفتم/u);
    assert.ok(!play(kian,visit,"03").client.includes("هنوز وقت نگرفتم"));
    visit.picks[open.id]=question.id;
    const follow=play(kian,visit,"03");
    assert.match(follow.client,/هنوز وقت نگرفتم/u);
    assert.ok(!follow.options.find(o=>o.id==="review-0").text.includes("چه خبری دارید"));
    assert.equal(follow.options.at(-1).quality,null);
    visit.picks[follow.id]=follow.options.at(-1).id;
    assert.equal(clinicalEntries(kian.sessions[1],visit).length,2);
    assert.deepEqual(selections(kian.sessions[1],visit).map(r=>r.picked.id),
      ["kian-ask-about-followup","kian-explore-visit-worry"]);
  }
  for(const prior of [null,first(kian,{"AD-04-S01-T09":"B"}),
    {...first(kian,{"AD-04-S01-T10":"A"}),simulated:true}]){
    const visit=second(kian,prior,1);
    assert.ok(!play(kian,visit,"01").options.some(o=>o.id==="kian-ask-about-followup"));
    assert.ok(!play(kian,visit,"03").client.includes("هنوز وقت نگرفتم"));
  }
});
