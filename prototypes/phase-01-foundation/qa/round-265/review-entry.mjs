import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";
const b=await browser(new URL("./",import.meta.url));
try{
  await b.call("Page.navigate",{url:(process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174")+"/campaign/index.html?preview=1&edition=265&track=adult"});
  await b.waitFor("!!document.querySelector('.tabs details summary')");
  await b.evaluate("document.querySelector('.tabs details summary').click()");
  await b.waitFor("!!document.querySelector('.tabs details details a')");
  const links=await b.evaluate("[...document.querySelectorAll('.tabs details details a')].map(a=>a.href)");
  assert.ok(links.length>100);
  assert.ok(links.every(s=>new URL(s).searchParams.get("edition")==="265"));
  const start=links.find(s=>new URL(s).searchParams.get("case")==="AD-01" && new URL(s).searchParams.get("session")==="1");
  assert.ok(start);
  await b.call("Page.navigate",{url:start});
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  assert.match(await b.evaluate("document.querySelector('.checks').textContent"),/ارزیابی اولیه/);
  assert.deepEqual(b.errors,[]);console.log(links.length+" adult review appointments retain requested edition");
}finally{await b.close();}
