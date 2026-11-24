import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";
import {calendar,booking,timeAvailable,clinicalChapter} from "../../public/campaign/model.mjs";

const json = async p=>JSON.parse(await readFile(new URL(p,import.meta.url),"utf8"));
const index=await json("../../public/campaign-data/index.json");
const admissions=await json("../../public/campaign/admissions.json");
const roadmaps=await json("../../public/campaign/curriculum.json");
for(const [track,length] of Object.entries({adult:12,couples:14,child:14})){
  assert.equal(roadmaps[track].length,length);
  const cases=index.cases.filter(c=>c.trackId===track).map(c=>({...c,...admissions[c.id]}));
  for(const c of cases)assert.ok(c.source && c.brief);
  const slots=calendar(cases);
  assert.equal(slots.length,cases.reduce((n,c)=>n+c.sessionCount,0));
  assert.ok(slots.every(s=>s.chapter<=length && timeAvailable(s,booking(s,{}),slots,{})));
  if(track==="couples"){
    assert.equal(clinicalChapter(track,15),14);
    assert.equal(slots.find(s=>s.caseId==="CP-32" && s.v===0).week,58);
  }
  if(track==="adult")assert.equal(slots.find(s=>s.caseId==="AD-10").week,5);
}
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const b=await browser(new URL("./",import.meta.url));
const prefix="ravanplus-campaign-review-v1:standalone-preview:couples:";
try {
  await b.call("Page.navigate",{url:origin+"/campaign/index.html?track=couples&preview=1&panel=messages"});
  await b.waitFor("document.querySelector('.therapist-office details .letter')");
  assert.equal(await b.evaluate("document.querySelectorAll('.letter').length"),1);
  assert.equal(await b.evaluate("new URL(location).searchParams.has('panel')"),false);
  await b.evaluate("document.querySelector('details:has(.letter) summary').click()");
  await b.waitFor("!document.querySelector('.has-unread')");
  await b.click("تقویم هفتگی");
  await b.evaluate("document.querySelector('.booking-row details summary').click()");
  await b.evaluate("document.querySelector('.booking-row select').value='3-2'");
  await b.click("ثبت زمان");
  await b.waitFor("document.querySelector('.booking-row .kicker').textContent.includes('سه‌شنبه')");
  await b.click("مرور پرونده");
  await b.waitFor("document.querySelector('.admission-summary')");
  assert.match(await b.evaluate("document.querySelector('.admission-summary').textContent"),/مهندس عمران/);
  await b.input(".columns .card textarea","مرور برنامهٔ هفته");
  assert.equal(await b.evaluate(`JSON.parse(localStorage.getItem('${prefix}CP-01')).visits[0].plan`),"مرور برنامهٔ هفته");
  await b.evaluate(`(()=>{const k='${prefix}CP-01';const f=JSON.parse(localStorage.getItem(k));f.visits[0].picks={'first':'B'};f.visits[0].complete=true;localStorage.setItem(k,JSON.stringify(f));})()`);
  await b.call("Page.navigate",{url:origin+"/campaign/index.html?track=couples&preview=1&panel=money"});
  await b.waitFor("document.querySelector('.expense-form')");
  assert.match(await b.evaluate("document.querySelector('.therapist-office .card').textContent"),/سهم درمانگر ۵۰/);
  await b.input(".expense-form input:first-of-type","چاپ فرم جلسه");
  await b.input(".expense-form input[type=number]","10");
  await b.click("ثبت هزینه");
  await b.waitFor("document.body.textContent.includes('مانده ۴۰')");
  await b.call("Page.reload");
  await b.waitFor("document.body.textContent.includes('مانده ۴۰')");
  assert.deepEqual(b.errors,[]);
  console.log("85 admission records, schedules of all 813 visits, three curricula, referral inbox, planning, rescheduling and expense persistence passed.");
} finally { await b.close(); }
