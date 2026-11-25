// Read-only editorial observation of the round 248 UI. Uses a fresh browser
// context and per-tab preview data instead of touching a player's progress.
import {browser} from "../../prototypes/phase-01-foundation/qa/round-234/cdp.mjs";
import {writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const out=new URL("../../docs/content-revision/round-249/",import.meta.url);
const b=await browser(out), observed=[];
try{
  for(const [track,id,session] of [["adult","AD-21",2],["couples","CP-01",2],["child","CH-03",2]]){
    await b.call("Page.navigate",{url:"http://127.0.0.1:5174/campaign/index.html?track="+track+"&preview=1&case="+id+"&session="+session});
    await b.waitFor("document.querySelectorAll('.checks input').length>=2");
    await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
    await b.click("ورود به اتاق جلسه");
    await b.waitFor("!!document.querySelector('.scene-speech p')");
    const speech=()=>b.evaluate("[...document.querySelectorAll('.scene-speech p')].map(p=>p.textContent.trim()).join(' ')");
    const before=await speech();
    await b.click("ادامه گفت‌وگو");
    await b.waitFor("!!document.querySelector('.choice-list button')");
    const after=await speech();
    observed.push({track,id,session,beforeOpeningContinue:before,firstTurn:after,repeated:before===after});
  }
  assert.deepEqual(b.errors,[]);
  const result={reviewVersion:248,isolatedBrowserContext:true,observed};
  if(process.argv.includes("--write"))await writeFile(new URL("FLOW-BROWSER.json",out),JSON.stringify(result,null,2)+"\n");
  console.log(JSON.stringify(result));
}finally{await b.close();}
