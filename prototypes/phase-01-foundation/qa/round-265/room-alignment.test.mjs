import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {clinicalEntries,makeVisit,playableTurn,sessionForVisit} from "../../public/campaign/model.mjs";
import {roomLines265} from "../../public/campaign/dialogue-alignment-265.mjs";

const pub=new URL("../../public/",import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,pub),"utf8"));
const files=new Map();
async function encounter(id,edition=265,values={}){
  const c=id.slice(0,5),track={AD:"adult",CP:"couples",CH:"child"}[c.slice(0,2)];
  if(!files.has(c))files.set(c,await prepareCampaignCase(await read("campaign-data/"+track+"/"+c+".json"),name=>read("campaign/"+name)));
  const raw=files.get(c).sessions.find(s=>id.startsWith(s.id+"-"));
  const visit={...makeVisit(null,9),reviewVersion:edition,...values};
  const session=sessionForVisit(raw,visit),src=session.turns.find(t=>t.id===id);
  return {visit,session,turn:()=>playableTurn(src,visit),src};
}
const order=turn=>turn.options.map(({id,quality})=>[id,quality]);
test("Six adjacent repeated learning cues now have content specific to their own source turns",async()=>{
  for(const [id,match] of [
    ["AD-22-S02-T07",/مهسا.*هفته/u],["AD-23-S04-T08",/امیررضا.*فهمیدم/u],
    ["CP-04-S02-T04",/فرهاد.*بچگیم/u],["CP-04-S03-T04",/بهاره.*تپش/u],
    ["CP-18-S09-T08",/احسان.*ترانه/u],["CP-21-S11-T05",/محمود.*سفره/u]]){
    const current=await encounter(id),old=await encounter(id,264);
    assert.match(current.turn().client,match);
    assert.deepEqual(order(current.turn()),order(old.turn()),id);
    assert.notEqual(current.turn().client,old.turn().client);
    const idx=current.session.turns.findIndex(s=>s.id===id),earlier=current.session.turns[idx-1];
    const prev=playableTurn(earlier,current.visit);
    current.visit.picks[earlier.id]=prev.options.at(-1).id;
    assert.notEqual(current.turn().client,prev.client);
    const weak=current.turn().options.at(-1);
    assert.equal(weak.replyKind,"speech");assert.ok(weak.feedback);
    current.visit.picks[id]=weak.id;
    assert.deepEqual((await encounter(id,265,JSON.parse(JSON.stringify(current.visit)))).turn(),current.turn());
  }
});

test("A plan-specific interval retains its actual status, while unplanned dialogue invites a specific report",async()=>{
  const id="CP-02-S02-T01";
  const blank=await encounter(id);
  assert.match(blank.turn().client,/چی کمه.*ذهن منه/u);
  const priorEvidence={turn:"CP-02-S01-T09",pick:"A",text:"مرور کارهای خانه و فهرست خرید"};
  for(const interval of ["done","partial","barrier","declined","unknown"]){
    const save={interval,priorEvidence};
    const a=await encounter(id,265,save),b=await encounter(id,264,save);
    assert.equal(a.turn().client,b.turn().client);
    assert.deepEqual(order(a.turn()),order(b.turn()));
  }
});

test("Rayan's intake and Artin's play distinguish a caregiver concern, a child's description, and a diagnosis",async()=>{
  const rayan=await encounter("CH-01-S01-T04");
  assert.match(rayan.turn().client,/^مریم:/u);assert.doesNotMatch(rayan.turn().client,/NICE|غربالگری/u);
  assert.match(rayan.turn().options.find(o=>o.id==="A").reply,/خودش چیزی.*نگفته/u);
  const artin=await encounter("CH-02-S03-T07");
  const observed=artin.turn().options.find(o=>o.id==="A");
  assert.doesNotMatch(observed.text+observed.reply,/تایید سلامت|امنیت کامل|NICE/u);
  assert.match(observed.reply,/آرتین:/u);
  assert.ok((await encounter("CH-02-S03-T07",264)).turn().options.some(o=>/تایید سلامت/u.test(o.reply)));
  const review=await encounter("CH-02-S03-T10");
  const a=review.turn().options.find(o=>o.id==="A");
  assert.match(a.reply,/فعلاً.*تشخیص/u);assert.match(a.feedback,/یک مشاهده.*کافی نیست/u);
});

test("The couple keeps the established work setting, and an end of visit is not proof of permanent recovery",async()=>{
  const work=await encounter("CP-01-S03-T05");
  assert.doesNotMatch([work.turn().client,...work.turn().options.flatMap(o=>[o.text,o.reply])].join(" "),/لانچ|نرم‌افزار/u);
  const end=await encounter("CP-02-S04-T10");
  end.visit.picks[end.src.id]="review-2";
  assert.match(end.turn().options.at(-1).reply,/معنیش این نیست/u);
  assert.doesNotMatch(clinicalEntries(end.session,end.visit).join(" "),/برای همیشه حل شده/u);
});

test("Artin's caregiver disclosure persists and each omission requires an immediate safety follow-up",async()=>{
  const id="CH-02-S02-T05";
  for(const key of ["A","B","C","D"]){
    const {visit,session,turn}=await encounter(id);
    visit.picks[id]=key;
    const choice=turn().options.find(o=>o.id===key);
    let notes=clinicalEntries(session,visit);
    assert.match(notes.join(" "),/الناز.*پای او می‌زند.*سعید/u);
    if(key!=="A"){
      assert.ok(choice.repairLine && choice.repairReply && choice.needsReview);
      assert.equal(choice.reviewAlternative,turn().options.find(o=>o.id==="A").text);
      assert.doesNotMatch(notes.join(" "),/درخواست مشورت کرد/u);
      visit.repairs={[id]:key};
      notes=clinicalEntries(session,visit);
    }
    assert.equal(notes.filter(l=>l.includes("درخواست مشورت کرد")).length,1);
    assert.match(notes.join(" "),/نتیجهٔ بررسی.*هنوز ثبت نشده/u);
    assert.doesNotMatch(notes.join(" "),/سوءرفتار سیستماتیک.*وجود ندارد/u);
  }
});

test("The first month's 23 unequal couple choices keep their IDs, supervisory grades and each partner's voice",async()=>{
  const turns={
    "CP-01-S02":[1,4,7],"CP-01-S03":[3,4,6],"CP-02-S01":[5,6,7,9],
    "CP-02-S02":[2,3,4,5,6,7,8,9],"CP-02-S03":[2,3,4,7,9]};
  let count=0;
  const size=text=>text.trim().split(/\s+/u).length;
  for(const [session,numbers] of Object.entries(turns))for(const n of numbers){
    const id=session+"-T"+String(n).padStart(2,"0");
    const now=(await encounter(id)).turn(),old=(await encounter(id,264)).turn();
    assert.deepEqual(order(now),order(old),id);
    const selected=now.options.find(o=>o.quality==="optimal");
    const others=now.options.filter(o=>o!==selected).map(o=>size(o.text)).sort((a,b)=>a-b);
    const median=(others[Math.floor((others.length-1)/2)]+others[Math.floor(others.length/2)])/2;
    assert.ok(size(selected.text)<2*median,id+" "+size(selected.text)+" / "+median);
    assert.equal(selected.replyKind,"speech",id);
    assert.match(selected.reply,/^(?:نگار|آرش|کیان|سارا):/u,id);
    assert.ok(selected.feedback);count++;
  }
  assert.equal(count,23);
});

test("Joined multi-speaker speech and stage directions remain attributable in both the room and history",()=>{
  assert.deepEqual(roomLines265("نگار: شب شد. آرش: من رسیدم.نگار: از ساعت ۹:۳۰ حرف می‌زنم.","حاضران","آرش و نگار"),[
    {label:"نگار",text:"شب شد."},{label:"آرش",text:"من رسیدم."},{label:"نگار",text:"از ساعت ۹:۳۰ حرف می‌زنم."}]);
  assert.deepEqual(roomLines265("آرتین (به لگوها نگاه می‌کند): «می‌تونم بازی کنم؟»\nسعید (پدر): «آره.»","حاضران","آرتین"),[
    {label:"توصیف صحنه",text:"آرتین · به لگوها نگاه می‌کند"},{label:"آرتین",text:"«می‌تونم بازی کنم؟»"},{label:"سعید (پدر)",text:"«آره.»"}]);
  assert.deepEqual(roomLines265("با مریم حرف زدم.","مراجع","آرتین"),[{label:"مراجع",text:"با مریم حرف زدم."}]);
});
