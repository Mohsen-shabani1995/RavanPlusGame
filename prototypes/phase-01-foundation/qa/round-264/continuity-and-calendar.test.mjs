import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {available,calendar,emptyFile,weekNow,supervisionReady,makeVisit} from "../../public/campaign/model.mjs";
import {scheduledAfterSafety,childDisclosure} from "../../public/campaign/cp25-safety-261.mjs";
import {dueMonthlyReview,monthsIn} from "../../public/campaign/monthly-259.mjs";
import {chartAnchor264,recordedFocus264,supervisionGoals264,speechLines264,agreementCaption} from "../../public/campaign/learning-focus-264.mjs";

const index=JSON.parse(await readFile(new URL("../../public/campaign-data/index.json",import.meta.url)));

test("the calendar can finish all three training paths, with actual holds and monthly supervision gates",()=>{
  let planned=0,completed=0;
  for(const track of ["adult","child","couples"]){
    const cases=index.cases.filter(c=>c.trackId===track);
    const slots=calendar(cases),files=Object.fromEntries(cases.map(c=>[c.id,emptyFile()]));
    const office={monthlyStart:1,monthlyReviews:{}};
    planned+=slots.length;
    const agenda=()=>scheduledAfterSafety(slots,files["CP-25"]);
    for(const week of [...new Set(slots.map(s=>s.week))]){
      const booked=agenda().filter(s=>s.week===week);
      if(!booked.length)continue;
      assert.equal(weekNow(agenda(),files),week);
      for(const slot of booked){
        assert.ok(available(slot,week,files),slot.caseId);
        const file=files[slot.caseId],visit=makeVisit(file.visits[slot.v-1],1);
        visit.complete=true;
        if(slot.caseId==="CP-25" && slot.v===0)visit.picks[childDisclosure]="B";
        file.visits[slot.v]=visit;
        completed++;
      }
      assert.ok(supervisionReady(booked,files));
      assert.equal(dueMonthlyReview(agenda(),files,office),null);
      for(const slot of booked)files[slot.caseId].visits[slot.v].supervisionReviewed=true;
      const due=dueMonthlyReview(agenda(),files,office);
      if(due)office.monthlyReviews[due.month]={completed:true};
    }
    assert.equal(weekNow(agenda(),files),null);
    assert.equal(Object.keys(office.monthlyReviews).length,monthsIn(agenda()).length);
  }
  assert.equal(planned,813);
  const held=index.cases.find(c=>c.id==="CP-25").sessionCount-1;
  assert.equal(completed,planned-held);
});

test("a focus follows the actual decision only after supervision and stays distinct from chart facts",()=>{
  const rows=[{turn:{id:"T1"},picked:{id:"heard",text:"سؤال من",nextGoal:"هدف بعد",chartEntry:"گفتهٔ ثبت‌شده"}}];
  const visit={reviewVersion:264,picks:{T1:"heard"},complete:true};
  [visit.supervisionFocus264]=supervisionGoals264(rows,visit);
  assert.equal(recordedFocus264(visit),null);
  visit.supervisionReviewed=true;
  assert.equal(recordedFocus264(visit).goal,"هدف بعد");
  assert.equal(chartAnchor264(rows,visit).entry,"گفتهٔ ثبت‌شده");
  visit.picks.T1="different";
  assert.equal(recordedFocus264(visit),null);
  assert.equal(chartAnchor264(rows,visit),null);
  assert.equal(chartAnchor264(rows,{...visit,simulated:true}),null);
  assert.match(agreementCaption({status:"declined",text:"تمرین"}),/نپذیرفت/);
});

test("speakers in a shared room retain their own words and an unattributed observation keeps its label",()=>{
  assert.deepEqual(speechLines264("رایان: «خودم موندم.»\nمریم: «من نزدیک بودم.»","حاضران"),
    [{label:"رایان",text:"«خودم موندم.»"},{label:"مریم",text:"«من نزدیک بودم.»"}]);
  assert.deepEqual(speechLines264("مراجع به ساعت نگاه کرد.","مشاهده"),[{label:"مشاهده",text:"مراجع به ساعت نگاه کرد."}]);
});
