import assert from "node:assert/strict";
import { browser } from "../round-234/cdp.mjs";

const b = await browser(new URL("./", import.meta.url));
const openFile = async path => {
  const url = new URL("../../" + path, import.meta.url);
  await b.call("Page.navigate", {url:url.href});
};
try {
  for (const path of ["public/campaign/index.html", "index.html", "dist/index.html"]) {
    await openFile(path);
    await b.waitFor('location.origin==="http://127.0.0.1:5174" && !!document.querySelector(".cinematic-welcome")');
  }
  await openFile("dist/campaign/index.html?track=couples&preview=1");
  await b.waitFor('location.protocol==="http:" && document.querySelectorAll("#app button").length>0');
  const arrived = new URL(await b.evaluate("location.href"));
  assert.equal(arrived.searchParams.get("track"), "couples");
  assert.equal(arrived.searchParams.get("preview"), "1");
  // Keep the actual user's server running while simulating an unreachable server.
  await b.call("Network.enable");
  await b.call("Network.setBlockedURLs", {urls:["http://127.0.0.1:5174/*"]});
  await openFile("public/campaign/index.html?track=child");
  await b.waitFor('location.protocol==="file:" && document.body?.textContent.includes("OPEN-GAME.cmd")');
  assert.equal(await b.evaluate('document.querySelector("main a").href'),
    "http://127.0.0.1:5174/campaign/index.html?track=child");
  console.log("Disk entries, selected track and recovery when the local server is unavailable verified.");
} finally {
  await b.close();
}
