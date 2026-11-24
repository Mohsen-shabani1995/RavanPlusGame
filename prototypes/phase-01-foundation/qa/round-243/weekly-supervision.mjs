import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {available,calendar,emptyFile,makeVisit,supervisionReady,weekNow} from "../../public/campaign/model.mjs";
import {browser} from "../round-234/cdp.mjs";

const read=async p=>JSON.parse(await readFile(new URL("../../public/"+p,import.meta.url),"utf8"));
const index=await read("campaign-data/index.json");
const admissions=await read("campaign/admissions.json");
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
for(const track of ["adult","couples","child"]){
  const cases=index.cases.filter(c=>c.trackId===track).map(c=>({...c,...admissions[c.id]}));
  const slots=calendar(cases);
  const files=Object.fromEntries(cases.map(c=>[c.id,emptyFile()]));
  const weeks=[...new Set(slots.map(s=>s.week))];
  for(const week of weeks){
    const bookings=slots.filter(s=>s.week===week);
    for(const s of bookings){
      assert.equal(weekNow(slots,files),week);
      assert.ok(available(s,week,files));
      assert.ok(!supervisionReady(bookings,files));
      files[s.caseId].visits[s.v]={complete:true};
    }
    for(const s of bookings){
      assert.equal(weekNow(slots,files),week);
      assert.ok(supervisionReady(bookings,files));
      files[s.caseId].visits[s.v].supervisionReviewed=true;
    }
  }
  assert.equal(weekNow(slots,files),null);
}

// An older save may already have an encounter in the next week. Catch up its
// outstanding supervision without replaying any appointment or losing notes.
const b=await browser(new URL("./",import.meta.url));
const key="ravanplus-campaign-review-v1:standalone-preview:child:";
const url=origin+"/campaign/index.html?track=child&preview=1";
try{
  await b.call("Page.navigate",{url});
  await b.waitFor("!!document.querySelector('.calendar-day')");
  const done=()=>({...makeVisit(null,2),started:true,complete:true,note:"یادداشت آزمون"});
  const first={visits:{0:done(),1:done()},journal:"یادداشت پرونده"};
  first.visits[0].picks={"CH-01-S01-T01":"D","CH-01-S01-T02":"D","CH-01-S01-T03":"A"};
  first.visits[1].picks={"CH-01-S02-T01":"A","CH-01-S02-T02":"A"};
  await b.evaluate(`localStorage.setItem('${key}CH-01',${JSON.stringify(JSON.stringify(first))});location.reload()`);
  await b.waitFor("document.querySelector('.week-supervision button')?.textContent==='مرور این هفته'");
  assert.ok(await b.evaluate("document.querySelector('.therapist-office .card').textContent.includes('هفته ۱')"));
  await b.click("مرور این هفته");
  await b.waitFor("!!document.querySelector('.supervisor-review')");
  assert.ok(!await b.evaluate("document.body.textContent.includes('رفتن به برنامهٔ این پرونده')"));
  const bypass={screen:"learn",id:"CH-01",v:0,weekReview:true,reviewStep:"plan",reviewCursor:999};
  await b.evaluate(`localStorage.setItem('${key}view',${JSON.stringify(JSON.stringify(bypass))});location.reload()`);
  await b.waitFor("document.querySelector('.supervisor-review .review-evidence')?.textContent.includes('تصمیم ۱')");
  assert.ok(!await b.evaluate("!!document.querySelector('.supervisor-review textarea')"));
  await b.click("انتخاب بعدی");
  // The first actual error has been acknowledged; resuming starts at the second.
  await b.evaluate(`localStorage.setItem('${key}view',${JSON.stringify(JSON.stringify(bypass))});location.reload()`);
  await b.waitFor("document.querySelector('.supervisor-review .review-evidence')?.textContent.includes('تصمیم ۲')");
  await b.click("رفتن به برنامهٔ این پرونده");
  await b.click("ثبت مرور و بازگشت به تقویم");
  await b.waitFor("document.querySelector('.calendar-day') && document.querySelector('.card > h2')?.textContent==='تقویم هفته ۲'");
  assert.ok(await b.evaluate("document.querySelector('.week-supervision button').disabled"));
  assert.ok(await b.evaluate("document.querySelectorAll('.calendar-day').length===2"));
  await b.click("هفتهٔ قبل");
  await b.waitFor("document.querySelector('.week-supervision button')?.textContent==='بازخوانی سوپرویژن'");
  await b.click("برگشت به هفته ۲");
  // A stale link to a completed visit must not grant early supervision.
  const stale={screen:"learn",id:"CH-01",v:1};
  await b.evaluate(`localStorage.setItem('${key}view',${JSON.stringify(JSON.stringify(stale))});location.reload()`);
  await b.waitFor("document.querySelector('.week-supervision button')?.disabled===true");
  assert.ok(!await b.evaluate("!!document.querySelector('.supervisor-review')"));
  assert.equal(await b.evaluate(`JSON.parse(localStorage.getItem('${key}CH-01')).visits[1].note`),first.visits[1].note);
  const other={visits:{0:done()},journal:""};
  await b.evaluate(`localStorage.setItem('${key}CH-02',${JSON.stringify(JSON.stringify(other))});location.reload()`);
  await b.waitFor("document.querySelector('.week-supervision button')?.textContent==='مرور این هفته'");
  await b.click("مرور این هفته");
  await b.waitFor("!!document.querySelector('.supervisor-review')");
  assert.ok(!(await b.evaluate("document.querySelector('.supervisor-review h2').textContent")).includes("نیازمند"));
  await b.click("رفتن به برنامهٔ این پرونده");
  await b.click("ثبت مرور و رفتن به آرتین");
  await b.waitFor("document.querySelector('.clinic-caption')?.textContent.includes('پرونده ۲ از ۲')");
  await b.call("Page.reload");
  await b.waitFor("!!document.querySelector('.supervisor-review')");
  await b.click("ثبت مرور و بازگشت به تقویم");
  await b.waitFor("document.querySelector('.card > h2')?.textContent==='تقویم هفته ۳'");
  assert.deepEqual(b.errors,[]);
  console.log("All scheduled weeks require supervision. Child save catch-up, private browser navigation, archive and next-week transition passed.");
}finally{await b.close();}
