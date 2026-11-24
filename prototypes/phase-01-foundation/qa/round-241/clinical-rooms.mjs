import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const route=origin+"/campaign/index.html?track=couples&preview=1";
const out=new URL("./",import.meta.url);
const b=await browser(out);
const text=label=>`[...document.querySelectorAll("button")].find(x=>x.textContent===${JSON.stringify(label)})`;
const storePrefix="ravanplus-campaign-review-v1:standalone-preview:couples:";
async function photo(name){
  if(process.env.REVIEW_SKIP_CAPTURES==="1")return;
  await b.evaluate("document.fonts.ready");
  const r=await b.call("Page.captureScreenshot",{format:"jpeg",quality:79,captureBeyondViewport:false});
  await fs.writeFile(new URL(name+".jpg",out),Buffer.from(r.data,"base64"));
}
async function reachPlan(){
  for(let i=0;i<30;i++){
    if(await b.evaluate("!!document.querySelector('.supervisor-review textarea')"))return;
    const label=await b.evaluate(`(${text("رفتن به برنامهٔ این پرونده")} || ${text("برنامه و یادداشت پرونده")} || ${text("انتخاب بعدی")})?.textContent`);
    assert.ok(label);await b.click(label);
  }
  assert.fail("Supervision plan was unreachable");
}
try {
  await b.call("Page.navigate",{url:route});
  await b.waitFor("document.querySelectorAll('#app button').length>0");
  await b.evaluate(`localStorage.setItem('${storePrefix}view', JSON.stringify({screen:'dossier',id:'CP-01',v:0}));location.reload()`);
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(i=>i.click())");
  await b.click("ورود به اتاق جلسه");
  await b.waitFor("document.querySelector('.scene-speech p') && document.querySelector('.session-frame img')?.naturalWidth>0");
  assert.ok((await b.evaluate("document.querySelector('.scene-speech').textContent")).includes("نگار"));
  assert.ok(await b.evaluate("document.querySelector('.dialogue').getBoundingClientRect().left >= document.querySelector('.session-stage').getBoundingClientRect().right - 1"));
  await photo("couples-session");
  await b.call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:false});
  assert.ok(await b.evaluate("document.documentElement.scrollWidth<=innerWidth && document.querySelector('.scene-speech').getBoundingClientRect().top > document.querySelector('.session-frame img').getBoundingClientRect().top + document.querySelector('.session-frame img').getBoundingClientRect().height*.7"));
  await b.call("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  for(let turn=0;turn<70;turn++){
    if(await b.evaluate("Boolean(document.querySelector('.book'))"))break;
    await b.waitFor("document.querySelector('.choice-list button')");
    await b.evaluate("document.querySelector('.choice-list button').click()");
    await b.waitFor("!document.querySelector('.choice-list') && !!document.querySelector('.scene-speech')");
    const next=await b.evaluate(`(${text("خواندم، سؤال بعدی")} || ${text("رفتن به جمع‌بندی جلسه")})?.textContent`);
    assert.ok(next);
    await b.click(next);
  }
  await b.waitFor("document.querySelector('.book')");
  await b.input(".dialogue textarea","یادداشت آزمایشی پروندهٔ زوج");
  await b.click("ثبت جلسه و بازگشت به تقویم");
  await b.waitFor("!document.querySelector('.clinic-screen')");
  await b.evaluate(`localStorage.setItem('${storePrefix}view',JSON.stringify({screen:'learn',id:'CP-01',v:0,weekReview:true}));location.reload()`);
  await b.waitFor("document.querySelector('.supervisor-review') && document.querySelector('.session-frame img')?.naturalWidth>0");
  assert.match(await b.evaluate("document.querySelector('.session-frame img').src"),/interview-dr-shabani-player/);
  assert.equal(await b.evaluate("document.querySelectorAll('.review-evidence').length"),1);
  await photo("supervision");
  await reachPlan();
  await b.waitFor("document.querySelectorAll('.supervisor-review textarea').length>=3");
  await b.input(".supervisor-review > label textarea","راهنماییِ این پرونده در سوپرویژن");
  await b.click("ثبت مرور و بازگشت به تقویم");
  await b.waitFor("!document.querySelector('.clinic-screen')");
  const saved=await b.evaluate(`JSON.parse(localStorage.getItem('${storePrefix}CP-01')).visits[0]`);
  assert.equal(saved.supervisionNote,"راهنماییِ این پرونده در سوپرویژن");
  assert.equal(saved.note,"یادداشت آزمایشی پروندهٔ زوج");
  assert.equal(saved.supervisionReviewed,true);
  // Enter two authored completed encounters in week two to inspect the weekly walkthrough.
  await b.evaluate(`(async()=>{
    const model=await import("/campaign/model.mjs");
    for(const [id,v] of [["CP-01",1],["CP-02",0]]){
      const data=model.prepareCase(await (await fetch("/campaign-data/couples/"+id+".json")).json());
      const key="${storePrefix}"+id;
      const file=JSON.parse(localStorage.getItem(key)) || model.emptyFile();
      const visit=model.makeVisit(file.visits[v-1],123);
      const session=data.sessions[v];
      visit.priorities=["گفت‌وگو","پیگیری"];visit.started=true;visit.complete=true;visit.intervalSeen=true;
      visit.cursor=session.turns.length;visit.note="مرور هفتگی";
      for(const raw of session.turns){
        const turn=model.playableTurn(raw,visit);
        visit.picks[turn.id]=(turn.options.find(o=>o.quality==="optimal") || turn.options[0]).id;
      }
      file.visits[v]=visit; file.consultation={text:"پرسش اختصاصی درمانگر"};
      localStorage.setItem(key,JSON.stringify(file));
    }
    localStorage.setItem("${storePrefix}view",JSON.stringify({screen:"learn",id:"CP-01",v:1,weekReview:true}));
    location.reload();
  })()`);
  await b.waitFor("document.querySelector('.supervisor-review')");
  await reachPlan();
  assert.ok((await b.evaluate("document.querySelector('.supervisor-review').textContent")).includes("پرسش اختصاصی درمانگر"));
  await b.evaluate("[...document.querySelectorAll('.supervisor-review button')].find(b=>b.textContent.startsWith('ثبت مرور و رفتن به ')).click()");
  await b.waitFor("document.querySelector('.clinic-caption')?.textContent.includes('پرونده ۲ از ۲')");
  await reachPlan();
  await b.click("ثبت مرور و بازگشت به تقویم");
  await b.waitFor("!document.querySelector('.clinic-screen')");
  assert.deepEqual(b.errors,[]);
  console.log("Couples room, full visit, mobile bubble, notes and two-case weekly supervision passed.");
}finally{await b.close();}
