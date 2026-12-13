// Exercise the exact no-install server command in the public handoff, on a temporary port.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {browser} from "../round-234/cdp.mjs";
const port=Number(process.env.PLAIN_REVIEW_PORT||5195);
const origin="http://127.0.0.1:"+port;
const env={...process.env};delete env.PILOT_TOOLCHAIN;
const cwd=fileURLToPath(new URL("../../",import.meta.url));
const child=spawn(process.execPath,["qa/pilot-267/serve.mjs",String(port)],{env,cwd,windowsHide:true,stdio:["ignore","pipe","pipe"]});
let b;
try{
  const started=await Promise.race([once(child.stdout,"data").then(([bytes])=>bytes.toString()),once(child,"exit").then(([code])=>{throw Error("Plain server exited: "+code)})]);
  assert.match(started,/0 bundled JS modules/);
  process.env.REVIEW_ORIGIN=origin;
  b=await browser(new URL("./",import.meta.url),{startPath:"/campaign/index.html?track=adult&preview=1&edition=268",
    readySelector:".therapist-office",skipMedia:true,timeoutMs:90000});
  await b.click("مرور پرونده");
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
  await b.click("ورود به اتاق جلسه");
  await b.waitFor("document.querySelectorAll('.choice-excerpt').length>1");
  const counts=await b.evaluate("[...document.querySelectorAll('.choice-excerpt')].map(e=>e.innerText.trim().split(/\\s+/u).length)");
  assert.equal(new Set(counts).size,1);assert.deepEqual(b.errors,[]);
  const cue=await b.evaluate("document.querySelector('.scene-speech').innerText");
  await writeFile(new URL("plain-launch.json",import.meta.url),JSON.stringify({node:process.version,bundledModules:0,opened:"AD-01-S01-T01",cue,excerptWordCounts:counts,consoleErrors:b.errors},null,2)+"\n");
  console.log("Plain Node server reached AD-01-S01-T01");
}finally{
  if(b)await b.close();
  if(child.exitCode===null)child.kill();
}
