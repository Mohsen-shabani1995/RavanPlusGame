import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,clinicalEntries} from "../../public/campaign/model.mjs";
import {chartAgreement027,openingContext027} from "../../public/campaign/choices-027.mjs";

const publicRoot=new URL("../../public/",import.meta.url);
const read=async path=>JSON.parse((await readFile(path,"utf8")).replace(/^\uFEFF/,""));
const docs=new URL("../../../../docs/content-revision/",import.meta.url);
const cases=new Map();
for(const [id,track] of [["AD-20","adult"],["CP-14","couples"],["CH-16","child"]]){
  const data=await read(new URL("campaign-data/"+track+"/"+id+".json",publicRoot));
  cases.set(id,await prepareCampaignCase(data,name=>read(new URL("campaign/"+name,publicRoot))));
}
async function verify(round,id,count){
  const raw=await read(new URL(`round-${round}/${id}-GEMINI-${count}-CHOICES-RESPONSE.json`,docs));
  const originalRequest=await read(new URL(`round-${round-1}/${id}-GEMINI-CHOICE-REVIEW.json`,docs));
  let checked=0;
  for(const r of raw.items){
    const request=originalRequest.scenes.find(s=>s.turn===r.turn_id);
    const session=cases.get(r.case_id).sessions.find(s=>r.turn_id.startsWith(s.id+"-"));
    const scene=session.turns.find(t=>t.id===r.turn_id);
    assert.equal(scene.source,request.source);
    const original=scene.options.find(o=>o.id===r.choice_id);
    assert.equal(original.text,r.therapist_text);
    for(const lastAnswer of ["A","B","C","D"]){
      const visit={...makeVisit(null,1),reviewVersion:round};
      const index=session.turns.indexOf(scene);
      for(const earlier of session.turns.slice(0,index))visit.picks[earlier.id]=lastAnswer;
      const last=playableTurn(scene,{...visit,reviewVersion:round-1}).options.find(o=>o.id===r.choice_id);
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
  assert.equal(checked,count*4);
}
await verify(246,"025",40);
await verify(247,"026",30);
await verify(248,"027",45);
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
const child=(n,v)=>playableTurn(taranom.sessions[0].turns[n-1],v);
assert.match(child(4,visit).options.find(o=>o.id==="A").chartEntry,/پاسخ و ارزیابی نهایی ایمنی هنوز/);
const meeting=child(6,visit);
assert.match(meeting.feedback,/۴۵ دقیقه/);
assert.doesNotMatch(meeting.feedback,/۱۰.۴۰.۱۰/);
assert.match(meeting.options.find(o=>o.id==="C").reply,/ترنم:.*\nمادر:/);
const priorChild=id=>({...visit,picks:{"CH-16-S01-T04":id}});
const school=id=>child(5,priorChild(id)).options.find(o=>o.id==="A").feedback;
assert.notEqual(school("A"),school("C"));
assert.match(school("A"),/پاسخی از ترنم ثبت نشده/);
assert.match(school("C"),/نپرسیدی/);
const couple=cases.get("CP-14").sessions[6].turns[5];
const coupleOpening=answer=>playableTurn(couple,{...visit,picks:{"CP-14-S07-T05":answer}}).client;
assert.notEqual(coupleOpening("A"),coupleOpening("D"));
assert.equal(coupleOpening("D"),playableTurn(couple,makeVisit(null,2)).client);
const sleep=cases.get("AD-20").sessions[0].turns;
const explanation=answer=>playableTurn(sleep[5],{...visit,picks:{"AD-20-S01-T01":answer}}).options.find(o=>o.id==="B").text;
assert.match(explanation("A"),/فشار مالی/);
assert.doesNotMatch(explanation("D"),/فشار مالی/);
const workplace=playableTurn(sleep[6],visit).options.find(o=>o.id==="B");
assert.match(workplace.text,/خواب‌آلود/);
assert.doesNotMatch(workplace.text,/[\d۰-۹]/);
const coupleCase=cases.get("CP-14");
const seventh=coupleCase.sessions[6],nextOpening=coupleCase.sessions[7].turns[0];
const letters=["A","B","C","D"];
const endings=new Set();
for(const eighth of letters)for(const ninth of letters)for(const tenth of letters){
  const done={...makeVisit(null,1),reviewVersion:248,complete:true,picks:{
    "CP-14-S07-T08":eighth,"CP-14-S07-T09":ninth,"CP-14-S07-T10":tenth
  }};
  assert.equal(playableTurn(seventh.turns[8],done).client.includes("قبل از اینکه بریم"),eighth==="D");
  const close=playableTurn(seventh.turns[9],done);
  assert.match(close.client,/همین الان که ازم عذر خواستی/);
  const selected=close.options.find(o=>o.id===tenth);
  assert.doesNotMatch(selected.reply+selected.reviewAlternative,/[؟?]/);
  done.homework=chartAgreement027(seventh,done);
  assert.equal(done.homework.status,"none");
  const follow=makeVisit(done,2);
  Object.assign(follow,openingContext027("CP-14",7,done,follow));
  const next=playableTurn(nextOpening,follow);
  assert.match(next.client,/دستش رو گرفتم/);
  assert.match(next.client,/شک داشتم/);
  assert.equal(next.client.includes("تمرین‌های کتاب"),tenth==="B");
  assert.equal(next.client.includes("هنوزم می‌خوام"),tenth==="D");
  endings.add(next.client);
}
assert.equal(endings.size,4);
const oldClosing={complete:true,reviewVersion:247,picks:{"CP-14-S07-T10":"D"}};
const noCarry=makeVisit(oldClosing,0);
assert.deepEqual(openingContext027("CP-14",7,oldClosing,noCarry),{});
assert.doesNotMatch(playableTurn(nextOpening,noCarry).client,/هنوزم می‌خوام|تمرین‌های کتاب/);

const bahram=cases.get("AD-20");
const second=bahram.sessions[1];
for(const [choice,status,seed,state] of [
  ["A","declined",0,"declined"],["B","none",0,"none"],["C","agreed",0,"unknown"],
  ["C","agreed",1,"barrier"],["C","agreed",2,"partial"],["C","agreed",3,"complete"],["C","agreed",4,"changedMind"]
]){
  const done={...makeVisit(null,2),reviewVersion:248,complete:true,picks:{"AD-20-S01-T12":choice}};
  done.homework=chartAgreement027(bahram.sessions[0],done);
  assert.equal(done.homework.status,status);
  const next=makeVisit(done,seed);
  Object.assign(next,openingContext027("AD-20",1,done,next));
  assert.equal(next.diaryReport248,state);
  const report=playableTurn(second.turns[0],next);
  assert.equal(report.client.includes("۹٫۳"),state==="complete");
  for(const id of ["B","C","D"]){
    const response=report.options.find(o=>o.id===id);
    assert.ok(response.reply && response.chartEntry && response.feedback && response.reviewAlternative);
  }
}
const appointment=playableTurn(second.turns.at(-1),makeVisit(null,2)).options.find(o=>o.id==="A");
assert.match(appointment.chartEntry,/زمان پیشنهادی دیدار بعد/);
console.log("115 exact requested choices × four preceding-choice histories, preserved grades, notes and supervision. Verified 64 couple endings, diary evidence and the four additional authored rows.");
