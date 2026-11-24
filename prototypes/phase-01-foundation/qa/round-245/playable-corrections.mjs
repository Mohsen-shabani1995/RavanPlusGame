import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";

const client=await browser(new URL("./",import.meta.url));
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const labels=()=>client.evaluate("[...document.querySelectorAll('button')].filter(b=>!b.disabled && b.getClientRects().length).map(b=>b.textContent.trim())");
const speech=()=>client.evaluate("[...document.querySelectorAll('.scene-speech p')].map(p=>p.textContent).join(' ')");
async function show(track,id,number){
  await client.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track+"&preview=1&case="+id+"&session="+number});
  await client.waitFor("!!document.querySelector('.checks input')");
}
async function enter(){
  await client.waitFor("!!document.querySelector('.checks input')");
  await client.evaluate("const checks=document.querySelectorAll('.checks input');checks[0].click();checks[1].click()");
  await client.click("ورود به اتاق جلسه");
  await client.waitFor("!!document.querySelector('.dialogue')");
  if((await labels()).includes("پاسخ به گزارش مراجع"))await client.click("پاسخ به گزارش مراجع");
  if((await labels()).includes("ادامه گفت‌وگو"))await client.click("ادامه گفت‌وگو");
}
async function answer(id){
  await client.waitFor("!!document.querySelector('.choice-list button')");
  const choice=await client.evaluate(`(()=>{const items=[...document.querySelectorAll('.choice-list button')];return (items.find(x=>x.dataset.choiceId===${JSON.stringify(id)}) || items[0]).textContent})()`);
  await client.click(choice);
  const reply=await speech();
  assert.ok(reply && !/^[-–—\s]+$/.test(reply));
  const actions=await labels();
  const next=actions.find(t=>["خواندم، سؤال بعدی","رفتن به جمع‌بندی جلسه"].includes(t));
  assert.ok(next,"A decision must lead to its continuation");
  await client.click(next);
  return {choice,reply};
}
async function finish(){
  await client.waitFor("!!document.querySelector('.book')");
  await client.input(".dialogue textarea","مرور آموزشی این جلسه با شواهد خود پرونده");
  await client.click("ثبت جلسه و بازگشت به تقویم");
  await client.waitFor("!!document.querySelector('.week-supervision')");
  await client.click("مرور این هفته");
  await client.waitFor("!!document.querySelector('.supervisor-review')");
  const evidence=[];
  for(let i=0;i<24;i++){
    const buttons=await labels();
    if(buttons.includes("ثبت مرور و بازگشت به تقویم")){
      await client.input(".supervisor-review > label textarea","نکتهٔ همین دیدار برای سوپرویژن");
      await client.click("ثبت مرور و بازگشت به تقویم");
      await client.waitFor("!!document.querySelector('.therapist-office')");
      return evidence;
    }
    evidence.push(await client.evaluate("document.querySelector('.review-evidence')?.textContent || ''"));
    const next=["رفتن به برنامهٔ این پرونده","انتخاب بعدی","برنامه و یادداشت پرونده"].find(x=>buttons.includes(x));
    assert.ok(next,"There must be a path through mandatory supervision");
    await client.click(next);
  }
  assert.fail("Weekly supervision did not finish");
}
try{
  await show("couples","CP-17",12);
  for(let n=12;n<=14;n++){
    if(n>12){await client.click("مرور پرونده");}
    await enter();
    for(let i=0;i<10;i++)await answer(i===2?"B":"A");
    await finish();
    const archived=await client.evaluate(`JSON.parse(sessionStorage.getItem("ravanplus-campaign-review-v1:case-preview:CP-17:12:couples:CP-17")).visits[${n-1}]`);
    assert.ok(archived.complete && archived.supervisionReviewed && archived.supervisionNote);
    assert.equal(Object.keys(archived.picks).length,10);
    assert.ok(archived.clinicalEntries.length);
    if(n<14){
      assert.equal(archived.homework.status,"agreed");
      assert.equal(archived.homework.ref,"CP-17-S"+n+"-T09");
    }
    await client.call("Page.reload");await client.waitFor("!!document.querySelector('.therapist-office')");
  }
  await show("couples","CP-03",3);await enter();
  const flagged=await answer("C");
  for(let i=1;i<10;i++)await answer("A");
  const review=await finish();
  assert.ok(review.some(row=>row.includes(flagged.choice) && row.includes(flagged.reply) && row.includes("دلیل بازخورد")));
  await show("adult","AD-05",4);await enter();
  await answer("A");const repaired=await answer("B");
  assert.doesNotMatch(repaired.choice,/\bpartial\b/);
  assert.doesNotMatch(repaired.reply,/پاسخ این انتخاب در منبع/);
  assert.deepEqual(client.errors,[]);
  console.log("PASS: three consecutive ending visits, mandatory supervision, saved charts, a blaming choice and Mahtab's corrected response.");
}finally{await client.close();}
