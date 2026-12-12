import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";

const origin=process.env.REVIEW_ORIGIN||"http://127.0.0.1:5187";
process.env.REVIEW_ORIGIN=origin;
const b=await browser(new URL("./",import.meta.url));
const output=new URL("./cp25-locked-results.json",import.meta.url);
const start=Number(process.env.PILOT_LOCK_START||2);
assert.ok(Number.isInteger(start)&&start>=2&&start<=5);
const rows=start===2?[]:JSON.parse(await readFile(output,"utf8")).filter(r=>r.session<start);
assert.deepEqual(rows.map(r=>r.session),Array.from({length:start-2},(_,i)=>i+2));
const settled="document.querySelector('#app')?.getAttribute('aria-busy')==='false'";
const normal=origin+"/campaign/index.html?track=couples&panel=calendar";
const scope="cp25-pilot-rebooking-test";
const prefix="ravanplus-campaign-review-v1:"+scope+":couples:";
const ev=(fn,...args)=>b.evaluate("("+fn.toString()+")("+args.map(s=>JSON.stringify(s)).join(",")+")");
const seed=async(prefix,scope,idx)=>{
  const {calendar,emptyFile}=await import("/campaign/model.mjs");
  const get=async u=>(await fetch(u)).json();
  const data=await get("/campaign-data/index.json"),adm=await get("/campaign/admissions.json");
  const cases=data.cases.filter(c=>c.trackId==="couples").map(c=>({...c,arrivalWeekInChapter:adm[c.id].arrivalWeekInChapter}));
  const slots=calendar(cases,267),week=slots.find(s=>s.caseId==="CP-25" && s.v===idx).week;
  localStorage.setItem("ravanplus-phase-01-prototype",JSON.stringify({state:{campaignProfileId:scope,readinessCompleted:true}}));
  const put=(key,value)=>localStorage.setItem(prefix+key,JSON.stringify(value));
  for(const c of cases){
    const f=emptyFile();f.letterRead=true;
    for(const s of slots.filter(s=>s.caseId===c.id&&s.week<week)){
      if(c.id==="CP-25" && s.v!==0)continue;
      f.visits[s.v]= {complete:true,simulated:c.id!=="CP-25",reviewVersion:267,supervisionReviewed:true,note:"دادهٔ ساختگی تقویم",picks:c.id==="CP-25"?{"CP-25-S01-T03":"C","CP-25-S01-SAFETY":"check-now","CP-25-S01-HANDOFF":"report"}:{},priorities:[],homework:{}};
    }
    put(c.id,f);
  }
  put("office",{expenses:[],monthlyStart:1,monthlyReviews:Object.fromEntries(Array.from({length:Math.floor((week-1)/4)},(_,i)=>[i+1,{completed:true}]))});
  put("scheduleEdition",267);put("view",{screen:"desk",tab:"calendar",calendarWeek:week});
  return week;
};
try{
  for(let n=start;n<=5;n++){
    const route=origin+"/campaign/index.html?track=couples&preview=1&edition=267&case=CP-25&session="+n;
    await b.call("Page.navigate",{url:route});
    for(let i=0;i<2;i++){
      await b.waitFor(settled);
      assert.match(await b.evaluate("document.querySelector('#app').innerText"),/پیگیری ایمنی پیش از ادامهٔ دیدار مشترک/u);
      assert.equal(await b.evaluate("document.querySelectorAll('.choice-list,.confirm-choice,.checks').length"),0);
      if(i===0)await b.call("Page.reload");
    }
    const week=await ev(seed,prefix,scope,n-1);
    await b.call("Page.navigate",{url:normal});await b.waitFor(settled);
    for(let i=0;i<2;i++){
      const obs=await ev((prefix)=>({
        rows:[...document.querySelectorAll(".calendar-day .case-row,.calendar-day .booking-row")].map(x=>x.textContent),
        text:document.querySelector("#app").textContent,
        file:JSON.parse(localStorage.getItem(prefix+"CP-25"))
      }),prefix);
      assert.ok(obs.rows.length,"Expected other visible appointments in the review week");
      assert.ok(obs.rows.every(line=>!line.includes("بهنام")&&!line.includes("سپیده")),"Held visit was shown or rebookable");
      assert.ok(obs.text.includes("پیگیری پروندهٔ بهنام و سپیده"));
      assert.equal(obs.file.visits[n-1],undefined);assert.ok(!obs.file.appointments?.[n-1]);
      if(i===0){await b.call("Page.reload");await b.waitFor(settled)}
    }
    rows.push({session:n,week,directBlocked:true,directReloadBlocked:true,calendarWithoutSlotOrRebookControl:true,calendarReloadBlocked:true,visitOrAppointmentCreated:false});
  }
  assert.deepEqual(b.errors,[]);
}finally{
  await b.close();
  await writeFile(output,JSON.stringify(rows,null,2)+"\n");
}
console.log(JSON.stringify(rows));
