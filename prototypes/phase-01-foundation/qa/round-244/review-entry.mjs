import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";

const client=await browser(new URL("./",import.meta.url));
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
try{
  for(const [track,id,session,name] of [
    ["child","CH-28",5,"سپهر"],["adult","AD-06",2,"روژان"],["child","CH-09",10,"ماهان"]
  ]){
    const path="/campaign/index.html?track="+track+"&preview=1&case="+id+"&session="+session;
    await client.call("Page.navigate",{url:origin+path});
    await client.waitFor("!!document.querySelector('.checks input') && document.querySelector('#app').textContent.includes('بازبینی تک‌پرونده‌ای')");
    assert.ok((await client.evaluate("document.querySelector('#app').textContent")).includes(name));
    const key="ravanplus-campaign-review-v1:case-preview:"+id+":"+session+":"+track+":"+id;
    const file=await client.evaluate("JSON.parse(sessionStorage.getItem("+JSON.stringify(key)+"))");
    assert.equal(file.visits[session-1].started,false);
    assert.equal(Object.values(file.visits).filter(visit=>visit.simulated).length,session-1);
    assert.equal(await client.evaluate("Object.keys(localStorage).some(key=>key.startsWith('ravanplus-campaign-review-v1:'))"),false);
  }
  assert.deepEqual(client.errors,[]);
  console.log("PASS: three targeted review links opened their dossiers with isolated sample history.");
}finally{await client.close();}
