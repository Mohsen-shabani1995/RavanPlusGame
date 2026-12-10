import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const b=await browser(new URL("./",import.meta.url));
try {
  const base=origin+"/campaign/index.html?track=adult&preview=1&edition=259&case=AD-01&session=1";
  await b.call("Page.navigate",{url:base});
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(x=>x.click())");
  await b.click("ورود به اتاق جلسه");
  let n=0;
  while(n++<100){
    await b.waitFor("!!document.querySelector('.choice-list button')");
    await b.evaluate("(()=>{const a=[...document.querySelectorAll('.choice-list button')];(a.find(x=>x.dataset.choiceId==='A')||a[0]).click()})()");
    const repair=await b.evaluate("document.querySelector('.dialogue > button.choice')?.textContent");
    if(repair)await b.click(repair);
    const closing="رفتن به جمع‌بندی جلسه";
    if(await b.evaluate("[...document.querySelectorAll('button')].some(x=>x.textContent.trim()==='"+closing+"')")){await b.click(closing);break;}
    await b.click("خواندم، سؤال بعدی");
  }
  assert.ok(n<100);
  await b.input(".dialogue textarea[required]","بازیابی گفت‌وگو و بررسی ثبت صورت‌حساب همین جلسه.");
  const field=".dialogue input[inputmode=numeric]";
  await b.input(field,"-۱");assert.ok(await b.evaluate("document.querySelector('.dialogue button.primary').disabled"));
  await b.input(field,"۱۲");await b.call("Page.reload");
  await b.waitFor("document.querySelector('.dialogue input[inputmode=numeric]')?.value==='۱۲'");
  await b.click("ثبت جلسه و دیدار با دکتر شعبانی");
  await b.waitFor("!!document.querySelector('.supervisor-review')");
  await b.call("Page.navigate",{url:base+"&panel=money"});
  await b.waitFor("!!document.querySelector('.expense-form')");
  const ledger=()=>b.evaluate("document.querySelector('.expense-form').parentElement.textContent");
  assert.match(await ledger(),/مانده از آغاز همکاری ۳۸/);
  await b.input(".expense-form input","رفت‌وآمد");
  await b.input(".expense-form input[inputmode=numeric]","۳");
  await b.click("ثبت هزینه");assert.match(await ledger(),/مانده از آغاز همکاری ۳۵/);
  await b.call("Page.reload");await b.waitFor("!!document.querySelector('.expense-form')");
  assert.match(await ledger(),/سایر هزینه‌ها ۳/);assert.match(await ledger(),/مانده از آغاز همکاری ۳۵/);
  assert.deepEqual(b.errors,[]);
  console.log(JSON.stringify({reviewed:"AD-01-S01",turns:n,enteredCost:12,otherCost:3,savedNet:35}));
} finally {await b.close();}
