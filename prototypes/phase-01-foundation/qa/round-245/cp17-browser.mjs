import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";

// Start from the linked dossier with only earlier appointments simulated.
// The three visits below, supervision and their charts are produced by the UI.
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const b=await browser(new URL("./",import.meta.url));
const key="ravanplus-campaign-review-v1:case-preview:CP-17:12:couples:CP-17";
const buttons=()=>b.evaluate("[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&!x.disabled).map(x=>x.textContent.trim())");
try{
  await b.call("Page.navigate",{url:origin+"/campaign/index.html?track=couples&preview=1&case=CP-17&session=12"});
  for(const number of [12,13,14]){
    if(number>12)await b.click("مرور پرونده");
    await b.waitFor("document.querySelectorAll('.checks input').length>=2");
    await b.evaluate("document.querySelectorAll('.checks input')[0].click();document.querySelectorAll('.checks input')[1].click()");
    await b.click("ورود به اتاق جلسه");
    if(number===12){
      await b.waitFor("!!document.querySelector('.choice-list button')");
      await b.evaluate(`(()=>{const key=${JSON.stringify(key)},file=JSON.parse(sessionStorage.getItem(key));file.visits[11].reviewVersion=244;file.visits[11].note='یادداشت پیشین';sessionStorage.setItem(key,JSON.stringify(file));location.reload()})()`);
      await b.waitFor(`JSON.parse(sessionStorage.getItem(${JSON.stringify(key)})).visits[11].reviewVersion===245 && !!document.querySelector('.choice-list button')`);
      assert.equal(await b.evaluate(`JSON.parse(sessionStorage.getItem(${JSON.stringify(key)})).visits[11].note`),"یادداشت پیشین");
    }
    for(let i=1;i<=10;i++){
      const id=i===9 && number===12?"B":i===9 && number===14?"C":i===10 && number===14?"B":"A";
      await b.waitFor("!!document.querySelector('.choice-list button')");
      const client=await b.evaluate("document.querySelector('.scene-speech').textContent");
      assert.doesNotMatch(client,/سپهر|ADHD|Trust=/);
      if(number===12 && i===10)assert.match(client,/تکلیف بدنی ثبت نکنیم/);
      const selector=".choice-list button[data-choice-id='"+id+"']";
      await b.click(await b.evaluate("document.querySelector("+JSON.stringify(selector)+").textContent.trim()"));
      if(i===1 && number===12){
        const reply=await b.evaluate("document.querySelector('.scene-speech').textContent");
        await b.call("Page.reload");
        await b.waitFor("!!document.querySelector('.scene-speech')");
        assert.equal(await b.evaluate("document.querySelector('.scene-speech').textContent"),reply);
      }
      await b.click(i===10?"رفتن به جمع‌بندی جلسه":"خواندم، سؤال بعدی");
    }
    await b.waitFor("!!document.querySelector('.book')");
    await b.input(".dialogue textarea","یادداشت آزمایشی جلسهٔ "+number);
    await b.click("ثبت جلسه و بازگشت به تقویم");
    await b.waitFor("!!document.querySelector('.week-supervision')");
    await b.click("مرور این هفته");
    await b.waitFor("!!document.querySelector('.supervisor-review')");
    let feedback="";
    for(let i=0;i<12;i++){
      const labels=await buttons();
      if(labels.includes("ثبت مرور و بازگشت به تقویم"))break;
      feedback+=await b.evaluate("document.querySelector('.review-evidence')?.textContent || ''");
      const next=labels.find(s=>s==="رفتن به برنامهٔ این پرونده") || labels.find(s=>s==="انتخاب بعدی" || s==="برنامه و یادداشت پرونده");
      assert.ok(next,labels.join(" / ")); await b.click(next);
    }
    if(number===14)assert.match(feedback,/تعداد دیدارها دلیل بهبود/);
    await b.input(".supervisor-review > label textarea","یادداشت سوپرویژن "+number);
    await b.click("ثبت مرور و بازگشت به تقویم");
    await b.waitFor("!!document.querySelector('.therapist-office')");
    const recorded=await b.evaluate("JSON.parse(sessionStorage.getItem("+JSON.stringify(key)+")).visits["+(number-1)+"]");
    assert.equal(recorded.complete,true);
    assert.equal(recorded.supervisionReviewed,true);
    assert.equal(Object.keys(recorded.picks).length,10);
    assert.equal(recorded.supervisionNote,"یادداشت سوپرویژن "+number);
    if(number===14)assert.match(recorded.clinicalEntries.at(-1),/توافق روشنی به دست نیامد/);
  }
  await b.call("Page.navigate",{url:origin+"/campaign/index.html?track=couples&preview=1&case=CP-18&session=6"});
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  await b.evaluate("document.querySelectorAll('.checks input')[0].click();document.querySelectorAll('.checks input')[1].click()");
  await b.click("ورود به اتاق جلسه");
  if((await buttons()).includes("ادامه گفت‌وگو"))await b.click("ادامه گفت‌وگو");
  for(let i=1;i<=10;i++){
    await b.waitFor("!!document.querySelector('.choice-list button')");
    const selector=i===10?".choice-list button[data-choice-id=B]":".choice-list button";
    await b.click(await b.evaluate("document.querySelector("+JSON.stringify(selector)+").textContent.trim()"));
    if(i===10)assert.match(await b.evaluate("document.querySelector('.scene-speech').textContent"),/به‌عنوان قرار ننویسیمش/);
    await b.click(i===10?"رفتن به جمع‌بندی جلسه":"خواندم، سؤال بعدی");
  }
  await b.waitFor("!!document.querySelector('.book')");
  await b.input(".dialogue textarea","ترانه نخواست این پیشنهاد به‌عنوان تمرین ثبت شود.");
  await b.click("ثبت جلسه و بازگشت به تقویم");
  await b.waitFor("!!document.querySelector('.week-supervision')");
  const visit=await b.evaluate("JSON.parse(sessionStorage.getItem('ravanplus-campaign-review-v1:case-preview:CP-18:6:couples:CP-18')).visits[5]");
  assert.equal(visit.picks["CP-18-S06-T10"],"B");
  assert.deepEqual(visit.homework,{status:"declined",ref:"CP-18-S06-T10",text:""});
  assert.ok(visit.clinicalEntries.some(entry=>entry.includes("قرار مشترکی برای تمرین تعیین نشد")));
  assert.deepEqual(b.errors,[]);
  console.log("Three consecutive CP-17 visits passed through dossier, room, notes, weekly supervision and calendar. CP-18's new closing preserved the declined task in the chart.");
} finally {await b.close();}
