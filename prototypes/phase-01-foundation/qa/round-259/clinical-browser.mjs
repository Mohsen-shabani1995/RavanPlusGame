import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const b=await browser(new URL("./",import.meta.url));
const results=[];
try{
  for(const [id,number] of [["AD-02",1],["AD-03",2],["AD-04",1],["CH-01",2]]){
    const track=id.startsWith("AD")?"adult":"child";
    await b.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track+"&preview=1&edition=259&case="+id+"&session="+number});
    await b.waitFor("document.querySelectorAll('.checks input').length>=2");
    const goals=await b.evaluate("[...document.querySelectorAll('.checks label')].map(e=>e.textContent.trim())");
    assert.ok(!goals.some(g=>g.includes("پیگیری این گفته")),id);
    if(id==="CH-01")assert.ok(goals.some(g=>g.includes("بازی")&&g.includes("مادر")));
    await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(x=>x.click())");
    await b.click("ورود به اتاق جلسه");
    const record={id,session:number,goals,counts:[]};
    if(id!=="CH-01"){
      // A returning client's opening may have an interval to read before the first choice.
      if(!await b.evaluate("!!document.querySelector('.choice-list button')")){
        const start=await b.evaluate("[...document.querySelectorAll('.dialogue button')].find(e=>!e.disabled && /ادامه|گفت‌وگو/.test(e.textContent))?.textContent.trim()");
        if(start)await b.click(start);
      }
      const end=id==="AD-03"?3:1;
      for(let i=0;i<end;i++){
        await b.waitFor("!!document.querySelector('.choice-list button')");
        const options=await b.evaluate("[...document.querySelectorAll('.choice-list button')].map(x=>x.textContent.trim())");
        assert.ok(options.length>=3);record.counts.push(options.length);
        const body=await b.evaluate("document.querySelector('.clinical-layout').textContent");
        if(id==="AD-03"){assert.doesNotMatch(body,/رها زمانی/);if(i===2)assert.ok(options.some(t=>t.includes("قفل")));}
        if(i+1<end){
          await b.evaluate("(()=>{const a=[...document.querySelectorAll('.choice-list button')];(a.find(x=>x.dataset.choiceId==='A')||a[0]).click()})()");
          const repair=await b.evaluate("document.querySelector('.dialogue > button.choice')?.textContent");
          if(repair)await b.click(repair);
          await b.click("خواندم، سؤال بعدی");
        }
      }
    }
    results.push(record);
  }
  assert.deepEqual(b.errors,[]);console.log(JSON.stringify(results));
}finally{await b.close();}
