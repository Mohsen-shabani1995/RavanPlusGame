import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";

const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const link=new URL("/campaign/index.html?track=couples&preview=1&case=CP-25&session=1&edition=261",origin);
const prefix="ravanplus-campaign-review-v1:case-preview:CP-25:1:261:couples:";
const next="خواندم، سؤال بعدی";
const toSafety="توقف بحث زوجی و پیگیری ایمنی کودکان";
const actions=[];

async function seedCalendar(){
  const {calendar,emptyFile}=await import("/campaign/model.mjs");
  const index=await (await fetch("/campaign-data/index.json")).json();
  const admissions=await (await fetch("/campaign/admissions.json")).json();
  const cases=index.cases.filter(c=>c.trackId==="couples").map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
  const slots=calendar(cases,261),target=slots.findIndex(s=>s.caseId==="CP-25");
  const scope="cp25-safety-browser-fixture",key="ravanplus-campaign-review-v1:"+scope+":couples:";
  localStorage.setItem("ravanplus-phase-01-prototype",JSON.stringify({state:{campaignProfileId:scope,readinessCompleted:true}}));
  const put=(id,x)=>localStorage.setItem(key+id,JSON.stringify(x));
  const files={};
  for(const s of slots.slice(0,target)){
    const f=files[s.caseId]??=emptyFile();f.letterRead=true;
    f.visits[s.v]={complete:true,simulated:true,reviewVersion:261,supervisionReviewed:true,
      note:"سابقهٔ ساختگی آزمون تقویم",picks:{},priorities:[],homework:{}};
  }
  for(const [id,f] of Object.entries(files))put(id,f);
  put("CP-25",{...emptyFile(),letterRead:true});
  const monthlyReviews={};
  for(let m=1;m<Math.ceil(slots[target].week/4);m++)monthlyReviews[m]={completed:true};
  put("office",{expenses:[],monthlyStart:1,monthlyReviews});
  put("scheduleEdition",261);put("view",{screen:"dossier",id:"CP-25",v:0});
  return {key,next:slots[target+1]};
}
async function run(branch,normal=false){
  // The helper creates and disposes an isolated browser context per route.
  const b=await browser(new URL("./",import.meta.url));
  let key=prefix;
  const file=()=>b.evaluate("JSON.parse("+(normal?"localStorage":"sessionStorage")+".getItem("+JSON.stringify(key+"CP-25")+"))");
  const buttons=()=>b.evaluate("[...document.querySelectorAll('button')].filter(e=>!e.disabled && e.getClientRects().length).map(e=>e.textContent.trim())");
  async function choose(id){
    const selector=id ? ".choice-list [data-choice-id="+JSON.stringify(id)+"]" : ".choice-list [data-choice-id]";
    await b.waitFor("!!document.querySelector("+JSON.stringify(selector)+")");
    await b.evaluate("document.querySelector("+JSON.stringify(selector)+").click()");
    await b.waitFor("!document.querySelector('.choice-list')");
    const repair=await b.evaluate("document.querySelector('.dialogue > button.choice')?.textContent");
    if(repair)await b.click(repair);
  }
  try{
    const fixture=normal?await b.evaluate("("+seedCalendar.toString()+")()"):null;
    if(fixture)key=fixture.key;
    await b.call("Page.navigate",{url:normal?origin+"/campaign/index.html?track=couples":link.href});
    await b.waitFor("document.querySelectorAll('.checks input').length>=2");
    await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
    await b.click("ورود به اتاق جلسه");
    for(let turn=0;turn<2;turn++){await choose();await b.click(next);}
    await b.waitFor("document.querySelectorAll('.choice-list button').length===4");
    assert.deepEqual((await b.evaluate("[...document.querySelectorAll('.choice-list button')].map(b=>b.dataset.choiceId)")).sort(),["A","B","C","D"]);
    await choose(branch);
    await b.waitFor("document.body.textContent.includes("+JSON.stringify(toSafety)+")");
    assert.equal((await file()).visits[0].picks["CP-25-S01-T03"],branch);
    await b.click(toSafety);
    await b.waitFor("!!document.querySelector('[data-choice-id=check-now]')");
    await b.call("Page.reload");
    await b.waitFor("!!document.querySelector('[data-choice-id=check-now]')");
    assert.ok((await file()).visits[0].picks["CP-25-S01-T03"]===branch);
    await choose("check-now");
    await b.click(next);
    await choose("report");
    await b.click("رفتن به جمع‌بندی جلسه");
    await b.waitFor("!!document.querySelector('.dialogue textarea')");
    assert.match(await b.evaluate("document.querySelector('.dialogue').textContent"),/به دکتر شعبانی تحویل شد/u);
    const note="گفتهٔ مادر دربارهٔ هر کودک ثبت شد. نتیجهٔ بررسی تخصصی در دست نیست.";
    await b.input(".dialogue textarea",note);
    await b.click("ثبت جلسه و دیدار با دکتر شعبانی");
    await b.waitFor("!!document.querySelector('.supervisor-review')");
    const visit=(await file()).visits[0];
    assert.equal(visit.complete,true);assert.equal(visit.note,note);
    assert.deepEqual(Object.keys(visit.picks),["T01","T02","T03","SAFETY","HANDOFF"].map(t=>"CP-25-S01-"+t));
    assert.ok(visit.clinicalEntries.some(text=>text.includes("به دکتر شعبانی تحویل شد")));
    // Read every decision just as the player would before going to the plan.
    for(let i=0;i<12;i++){
      const labels=await buttons();
      if(labels.includes("ثبت مرور و بازگشت به تقویم"))break;
      const action=["انتخاب بعدی","بازگشت به انتخاب مرور‌نشده","برنامه و یادداشت پرونده","رفتن به برنامهٔ این پرونده"].find(s=>labels.includes(s));
      assert.ok(action,labels.join(" | "));await b.click(action);
    }
    assert.match(await b.evaluate("document.body.innerText"),/از هر کودک چه می‌دانیم/u);
    const field=".supervisor-review > label.block textarea";
    assert.match(await b.evaluate("document.querySelector("+JSON.stringify(field)+").parentElement.textContent"),/راهنمایی دکتر شعبانی/u);
    const supervision="سارا و پارسا جداگانه پیگیری می‌شوند. هنوز گزارشی از نتیجه نداریم.";
    await b.input(field,supervision);
    await b.click("ثبت مرور و بازگشت به تقویم");
    const saved=(await file()).visits[0];
    assert.equal(saved.supervisionReviewed,true);assert.equal(saved.supervisionNote,supervision);
    if(normal){
      await b.call("Page.navigate",{url:origin+"/campaign/index.html?track=couples&panel=calendar"});
      await b.waitFor("document.body.innerText.includes('تقویم هفته ۴۷')");
      const nextVisit=await b.evaluate("[...document.querySelectorAll('.calendar-day .case-row')].find(row=>row.querySelector('button.primary'))?.querySelector('button')?.textContent");
      assert.equal(nextVisit,"مرور پرونده");
      assert.notEqual(fixture.next.caseId,"CP-25");
      await b.click("مرور پرونده");
      await b.waitFor("document.querySelectorAll('.checks input').length>=2");
      const view=await b.evaluate("JSON.parse(localStorage.getItem("+JSON.stringify(key+"view")+"))");
      assert.equal(view.id,fixture.next.caseId);
    }else{
      await b.call("Page.navigate",{url:link.href.replace("session=1","session=2")});
      await b.waitFor("document.body.textContent.includes('پیگیری ایمنی پیش از ادامهٔ دیدار مشترک')");
      assert.equal(await b.evaluate("document.querySelectorAll('.choice-list button').length"),0);
    }
    assert.deepEqual(b.errors,[]);
    actions.push({choice:branch,heldAfterReload:true,chartSaved:true,supervisionSaved:true,
      ...(normal?{normalCalendarContinued:fixture.next.caseId}:{unverifiedFollowupHeld:true})});
  }finally{await b.close();}
}

for(const branch of ["A","B","C","D"])await run(branch);
await run("D",true);
console.log(JSON.stringify(actions));
