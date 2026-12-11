import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {calendar,makeVisit,sessionForVisit,playableTurn} from "../../public/campaign/model.mjs";
import {prospectivePlans265,choicePreview265} from "../../public/campaign/preparation-265.mjs";

const read=async path=>JSON.parse(await readFile(new URL("../../public/"+path,import.meta.url)));
const index=await read("campaign-data/index.json");
test("choice previews use the same word count irrespective of grade, even for short graded answers",()=>{
  for(const flagged of [false,true]){
    const choices=[{text:"از کی شروع شد؟",quality:flagged?"harmful":"optimal"},
      {text:"این اتفاق آخرین بار چه زمانی و در چه موقعیتی پیش آمد؟",quality:flagged?"optimal":"harmful"}];
    assert.equal(choicePreview265(choices),4);
    assert.equal(choicePreview265(choices.reverse()),4);
    assert.equal(choicePreview265([{text:"موافقید؟"},{text:"چطور؟"}]),null);
  }
});
test("all 85 preparation screens are independent of future cues, selections and ideal replies",async()=>{
  let first=0,followup=0;
  for(const c of index.cases){
    const data=await prepareCampaignCase(await read("campaign-data/"+c.path),name=>read("campaign/"+name));
    for(const s of data.sessions){
      const visit=makeVisit(null,1);
      const goals=prospectivePlans265(s,visit);
      const redacted={...s,turns:s.turns.map(()=>({}))};
      assert.deepEqual(goals,prospectivePlans265(redacted,visit));
      assert.ok(!goals.some(g=>g.turnId));
      if(!s.turns.length)continue;
      assert.equal(goals.length,4);
      if(s.number===1){first++;assert.ok(goals.some(g=>g.label.includes("ارزیابی اولیه")));}
      else followup++;
    }
  }
  assert.equal(first,85);assert.ok(followup>700);
});

test("first-month calendar, patient disclosure and clinically indicated clarifications",async()=>{
  const admissions=await read("campaign/admissions.json");
  for(const [track,total] of Object.entries({adult:11,child:7,couples:6})){
    const cases=index.cases.filter(c=>c.trackId===track).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
    assert.equal(calendar(cases,265).filter(s=>s.week<=4).length,total);
  }
  const one=async id=>{
    const data=await prepareCampaignCase(await read("campaign-data/adult/"+id+".json"));
    const visit=makeVisit(null,1),session=sessionForVisit(data.sessions[0],visit);
    return Object.fromEntries(session.turns.map(s=>[s.id.split("-").at(-1),playableTurn(s,visit)]));
  };
  const k=await one("AD-04"),m=await one("AD-05");
  assert.match(k.T01.options[0].text,/همین الان/);
  assert.match(k.T10b.options[0].text,/رسیدگی فوری/);
  assert.match(k.T13.options[0].text,/خودکشی/);
  for(const t of ["T03","T10","T14"])assert.ok(m[t].options.filter(o=>o.id!=="A").every(o=>o.repairLine && o.repairReply));
  const plan=m.T14.options.find(o=>o.id==="A");
  assert.doesNotMatch([plan.text,plan.reply,plan.feedback].join(" "),/۱۲۳|۱۴۸۰/);
  assert.match(plan.text,/کمک فوری پزشکی/);
  assert.match(m.T15.options[0].text,/پیگیر/);
  assert.doesNotMatch(m.T15.options[0].reply,/سه‌شنبه/);
});
