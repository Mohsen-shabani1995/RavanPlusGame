import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";

const url = "http://127.0.0.1:5174/";
const saveKey = "ravanplus-phase-01-prototype";
const prefix = "ravanplus-campaign-review-v1:";
const captureDownload = `window.confirm=()=>true;const handle=URL.createObjectURL.bind(URL);
  URL.createObjectURL=blob=>{window.downloaded=blob.text().then(JSON.parse);return handle(blob)};
  HTMLAnchorElement.prototype.click=function(){};`;
const sample = {
  visits:{0:{seed:43,priorities:["p","q"],started:true,cursor:1,picks:{"AD-01-S01-T01":"B"},
    complete:true,note:"یادداشت جلسه",supervisionNote:"یادداشت دکتر شعبانی",homework:{status:"none"},
    revisions:[{field:"note",text:"نسخه پیشین",at:"2026-11-24"}]}},journal:"مرور پرونده"
};
const source = await browser(new URL("./",import.meta.url));
const target = await browser(new URL("./",import.meta.url));
const targetRead = expr=>target.evaluate(expr);
async function upload(file) {
  await targetRead(`(()=>{const transfer=new DataTransfer();
    transfer.items.add(new File([${JSON.stringify(JSON.stringify(file))}],"test.json",{type:"application/json"}));
    const input=document.querySelector('.save-upload input');input.files=transfer.files;
    input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
}
try {
  await source.evaluate("document.querySelector('.welcome-story .primary-button').click()");
  await source.waitFor("!!document.querySelector('.consent-row')");
  const profile=await source.evaluate(`JSON.parse(localStorage.getItem('${saveKey}')).state.campaignProfileId`);
  for(const id of ["adult:AD-01","couples:CP-01","child:CH-01"]) {
    await source.evaluate(`localStorage.setItem(${JSON.stringify(prefix+profile+":"+id)},${JSON.stringify(JSON.stringify(sample))})`);
  }
  await source.evaluate(`localStorage.setItem('${prefix}standalone-preview:adult:AD-01','{}')`);
  await source.call("Page.navigate",{url});
  await source.waitFor("!!document.querySelector('.welcome-story')");
  await source.evaluate(captureDownload);
  await source.evaluate("document.querySelector('.save-panel .primary-button').click()");
  const file=await source.evaluate("window.downloaded");
  assert.equal(file.state.campaignProfileId,profile);
  assert.equal(file.version,3);
  assert.deepEqual(Object.keys(file.campaign).sort(),["adult:AD-01","child:CH-01","couples:CP-01"]);
  await targetRead(captureDownload);

  await upload({...file,campaign:{"__proto__:AD-01":{}}});
  await target.waitFor("document.querySelector('.save-panel [role=status]').textContent.includes('سازگار نیست')");
  assert.equal(await targetRead(`localStorage.getItem('${saveKey}')`),null);

  await targetRead(`window.originalSet=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){if(k.includes(':couples:'))throw new DOMException('quota','QuotaExceededError');return originalSet.call(this,k,v)}`);
  await upload(file);
  await target.waitFor("document.querySelector('.save-panel [role=status]').textContent.includes('quota')");
  assert.equal(await targetRead(`Object.keys(localStorage).filter(k=>k.startsWith('${prefix}')).length`),0);
  await targetRead("Storage.prototype.setItem=originalSet");

  await upload(file);
  await target.waitFor("!!document.querySelector('.consent-row input')");
  const restored=await targetRead(`JSON.parse(localStorage.getItem('${saveKey}')).state.campaignProfileId`);
  assert.ok(restored && restored!==profile);
  for (const suffix of Object.keys(file.campaign)) {
    assert.deepEqual(await targetRead(`JSON.parse(localStorage.getItem(${JSON.stringify(prefix+restored+":"+suffix)}))`),sample);
  }
  await target.call("Page.navigate",{url});
  await target.waitFor("!!document.querySelector('.welcome-story')");
  await targetRead(captureDownload);
  const old={format:file.format,version:2,state:{...file.state}};
  delete old.state.campaignTrack; delete old.state.campaignProfileId;
  await upload(old);
  await target.waitFor("!!document.querySelector('.consent-row input')");
  assert.equal(await targetRead(`JSON.parse(localStorage.getItem('${saveKey}')).state.campaignProfileId`),"");
  assert.deepEqual(target.errors,[]);
  console.log("Three-track file round trip, version history, rejected keys, quota cleanup, and legacy v2 import passed");
} finally {await source.close();await target.close()}
