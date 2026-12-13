// Replay two synthetic 268 saves at the point where older builds used to
// display a slot. Only the test profile and AD-09 preview namespace are used.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {withFirefox} from "./firefox.mjs";
const base=JSON.parse(readFileSync(new URL("baseline.json",import.meta.url),"utf8"));
const origin=process.env.REVIEW_ORIGIN||"http://127.0.0.1:5196";
const url=origin+"/campaign/index.html?track=adult&preview=1&edition=268&case=AD-09&session=2&resume=0";
const prefix="ravanplus-campaign-review-v1:case-preview:AD-09:2:268:adult:";
const ready="document.querySelector('#app')?.getAttribute('aria-busy')==='false'";
await withFirefox(async browser=>{
  const checks=[];
  const load=async()=>{await browser.navigate(url);await browser.until(ready);};
  await load();
  for(const {name,visit} of base.scenarios.slice(0,2)){
    for(const cursor of [6,7,9]){
      const original=Object.fromEntries(Object.entries(visit.picks).slice(0,Math.max(cursor,7)));
      const fixture={seed:visit.seed,reviewVersion:268,started:true,complete:false,cursor,
        priorities:[],note:"",picks:original,interval:"none",homework:{}};
      const file={visits:{0:{simulated:true,complete:true,supervisionReviewed:true,picks:{},priorities:[],homework:{}},1:fixture},letterRead:true,journal:""};
      await browser.page("sessionStorage.setItem('"+prefix+"AD-09',"+JSON.stringify(JSON.stringify(file))+")");
      await browser.page("sessionStorage.setItem('"+prefix+"view',JSON.stringify({screen:'room',id:'AD-09',v:1}))");
      await load();
      await load();
      const state=await browser.page("JSON.parse(sessionStorage.getItem('"+prefix+"AD-09')).visits[1]");
      assert.equal(state.kamranRevision,1);
      assert.deepEqual(state.kamranOriginal,original);
      assert.deepEqual(state.picks,original);
      assert.ok(!state.kamranReceipt && !state.kamranAgreed);
      const cue=await browser.page("document.querySelector('.scene-speech')?.innerText");
      assert.ok(cue);
      assert.doesNotMatch(cue,/همین ساعت|هفته آینده|هفتهٔ بعد/);
      checks.push({name,cursor,original,cue});
    }
  }
  writeFileSync(new URL("resume.json",import.meta.url),JSON.stringify({browser:browser.capabilities.browserVersion,checks},null,2)+"\n");
  console.log("Historical saves reopened:",checks.length);
});
