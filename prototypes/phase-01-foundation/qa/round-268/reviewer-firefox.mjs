// Run on an existing web host: REVIEW_URL=... node qa/round-268/reviewer-firefox.mjs
// Uses Firefox's native WebDriver BiDi endpoint and a disposable, real profile.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, readdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const executable = process.env.FIREFOX_BIN || (process.platform === "win32" ? join(process.env.ProgramFiles, "Mozilla Firefox", "firefox.exe") : "firefox");
const url = process.env.REVIEW_URL || "http://127.0.0.1:5194/campaign/index.html?track=adult&preview=1&edition=268";
const scratch = await realpath(tmpdir());
const profile = await mkdtemp(join(scratch, "ravanplus-ff-"));
const downloads = join(profile, "review-downloads");
const note = "یادداشت آزمایشی ارزیاب در پرسش دوم";
const plan = "برنامهٔ آزمایشی ارزیاب برای این دیدار";
const output = new URL("reviewer-firefox.json", import.meta.url);

async function launch() {
  const listener = createServer();
  listener.listen(0, "127.0.0.1");
  await once(listener, "listening");
  const { port } = listener.address();
  await new Promise(resolve => listener.close(resolve));

  const waitForBrowser = process.platform === "win32" ? ["-wait-for-browser"] : [];
  const child = spawn(executable, [...waitForBrowser, "-headless", "-no-remote", "-profile", profile, "--remote-debugging-port", String(port), "about:blank"], { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  const exited = once(child, "exit");
  let logs = "";
  for (const stream of [child.stdout, child.stderr]) stream.on("data", data => { logs = (logs + data).slice(-6000); });
  const endpoint = "ws://127.0.0.1:" + port + "/session";
  let ws;
  try {
    for (let i = 0; i < 180 && !ws; i++) {
      if (child.exitCode !== null) throw Error("Firefox exited at startup: " + logs);
      const attempt = new WebSocket(endpoint);
      try {
        await new Promise((resolve,reject)=>{ attempt.onopen=resolve; attempt.onerror=reject; });
        ws = attempt;
      }
      catch { await delay(250); }
    }
    if (!ws) throw Error("Firefox BiDi did not start: " + logs);
  } catch (err) { child.kill(); throw err; }
  const pending = new Map();
  ws.addEventListener("close", () => {
    for (const operation of pending.values()) operation.reject(Error("Firefox disconnected: " + operation.method));
    pending.clear();
  });
  let sequence = 0;
  ws.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    const call = pending.get(message.id);
    if (!call) return;
    pending.delete(message.id);
    if (message.type === "error") call.reject(Error(call.method + ": " + message.error + " " + message.message));
    else call.resolve(message.result);
  });
  function command(method, params) {
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => { pending.delete(id); reject(Error("Firefox timed out: " + method + "\n" + logs)); }, 150000);
      pending.set(id, { method, resolve(value) { clearTimeout(timer); resolve(value); }, reject(error) { clearTimeout(timer); reject(error); } });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }
  try {
    const { capabilities } = await command("session.new", { capabilities: {} });
    const { contexts } = await command("browsingContext.getTree", { maxDepth: 0 });
    let context = contexts[0].context;
    async function page(expression) {
      const result = await command("script.evaluate", { expression: "(async()=>JSON.stringify(await (" + expression + ")))()", target: { context }, awaitPromise: true });
      if (result.type === "exception") throw Error(result.exceptionDetails.text);
      return result.result.value === undefined ? undefined : JSON.parse(result.result.value);
    }
    async function until(expression) {
      for (let i = 0; i < 150; i++) { if (await page(expression)) return; await delay(200); }
      throw Error("Missing in Firefox: " + expression + "\nPage: " + await page("document.body.innerText.slice(0,1200)"));
    }
    async function clickButton(label) {
      const expression = "[...document.querySelectorAll('button')].find(b=>!b.disabled && b.textContent.trim()===" + JSON.stringify(label) + ")";
      await until("!!" + expression);
      await page(expression + ".click()");
    }
    return { capabilities, pid: child.pid, page, until, clickButton,
      async freshContainer() {
        const { userContext } = await command("browser.createUserContext", {});
        const tab = await command("browsingContext.create", { type:"tab", userContext });
        context = tab.context;
      },
      async setFile(selector, path) {
        const { nodes } = await command("browsingContext.locateNodes", { context, locator: {type:"css",value:selector} });
        assert.equal(nodes.length, 1);
        await command("input.setFiles", { context, element: {sharedId:nodes[0].sharedId}, files:[path] });
      },
      async pointerClick(selector) {
        const point = await page("(()=>{const e=document.querySelector(" + JSON.stringify(selector) + ");e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:Math.floor(r.x+r.width/2),y:Math.floor(r.y+r.height/2)};})()");
        await command("input.performActions", {context, actions:[{type:"pointer",id:"mouse",parameters:{pointerType:"mouse"},actions:[
          {type:"pointerMove",origin:"viewport",...point},{type:"pointerDown",button:0},{type:"pointerUp",button:0}
        ]}]});
      },
      size: (width,height) => command("browsingContext.setViewport", { context, viewport: { width, height }, devicePixelRatio: 1 }),
      navigate: target => command("browsingContext.navigate", { context, url: target, wait: "complete" }),
      async close() {
        const result = command("browser.close", {}).catch(() => {});
        let timer;
        try {
          const [code] = await Promise.race([exited, new Promise((_, reject) => { timer = setTimeout(() => reject(Error("Firefox failed to shut down cleanly")), 25000); })]);
          assert.equal(code, 0);
        } finally { clearTimeout(timer); ws.close(); if(child.exitCode === null) child.kill(); }
        await result;
      }
    };
  } catch (error) { ws.close(); child.kill(); throw error; }
}

async function checkLayout(browser, width, height) {
  await browser.size(width, height);
  await browser.until("window.innerWidth === " + width);
  await browser.until("!!document.querySelector('.session-stage')");
  async function measureRoom() {
    const image = document.querySelector(".session-frame img, .session-frame svg image");
    const test = new Image();
    test.src = image.currentSrc || image.getAttribute("href");
    await test.decode();
    const caption = document.querySelector(".scene-speech");
    const captionContentHeight = caption.scrollHeight;
    const captionVisibleHeight = caption.clientHeight;
    const targets = [".session-stage",".scene-speech",".dialogue",".choice-list button"].map(selector => {
      const node = document.querySelector(selector);
      node.scrollIntoView({block:"nearest",inline:"nearest"});
      const rect = node.getBoundingClientRect();
      return { selector, left:Math.round(rect.left), right:Math.round(rect.right), width:Math.round(rect.width), height:Math.round(rect.height) };
    });
    return {
      direction:getComputedStyle(document.documentElement).direction,
      availableWidth:document.documentElement.clientWidth, bodyWidth:document.documentElement.scrollWidth,
      pictureWidth:test.naturalWidth, captionContentHeight, captionVisibleHeight, targets
    };
  }
  const result = await browser.page("(" + measureRoom.toString() + ")()");
  assert.equal(result.direction, "rtl");
  assert.ok(result.bodyWidth <= result.availableWidth + 1, JSON.stringify(result));
  for (const target of result.targets) {
    assert.ok(target.width > 0 && target.height > 0 && target.left >= -1 && target.right <= result.availableWidth + 1, JSON.stringify(target));
  }
  assert.ok(result.pictureWidth > 0);
  if (width <= 480) assert.ok(result.captionContentHeight <= result.captionVisibleHeight + 1, "Mobile caption text clipped: " + JSON.stringify(result));
  return { width, height, ...result };
}

async function setEditor(browser, selector, value) {
  await browser.page("(()=>{const t=document.querySelector(" + JSON.stringify(selector) + ");t.focus();t.value=" + JSON.stringify(value) + ";t.dispatchEvent(new Event('input',{bubbles:true}));t.blur();})()");
}

let browser;
try {
  await mkdir(downloads);
  await writeFile(join(profile, "user.js"), Object.entries({
    "browser.shell.checkDefaultBrowser": false, "browser.startup.homepage_override.mstone": "ignore",
    "browser.aboutwelcome.enabled": false, "browser.startup.firstrunSkipsHomepage": true,
    "datareporting.policy.dataSubmissionPolicyBypassNotification": true, "browser.tabs.warnOnClose": false,
    "browser.newtabpage.enabled": false, "browser.startup.page": 0,
    "browser.download.dir": downloads, "browser.download.folderList": 2,
    "browser.download.useDownloadDir": true, "browser.download.alwaysOpenPanel": false,
    "browser.helperApps.neverAsk.saveToDisk": "application/json,application/octet-stream"
  }).map(([key,value])=>"user_pref("+JSON.stringify(key)+", "+JSON.stringify(value)+");").join("\n"));
  browser = await launch();
  console.log("Firefox started", browser.capabilities.browserVersion);
  if (process.argv.includes("--probe")) {
    console.log("Firefox", browser.capabilities.browserVersion, "BiDi connected");
  } else {
    await browser.size(1280, 800);
    await browser.navigate(url);
    await browser.clickButton("مرور پرونده");
    await browser.until("document.querySelectorAll('.checks input').length>=2");
    await browser.page("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
    await setEditor(browser, ".card textarea", plan);
    await browser.clickButton("ورود به اتاق جلسه");
    await browser.until("!!document.querySelector('.choice-list button')");
    const firstChoice = await browser.page("document.querySelector('.choice-list button').dataset.choiceId");
    const firstText = await browser.page("document.querySelector('.choice-list button').getAttribute('aria-label') || document.querySelector('.choice-list button').textContent");
    await browser.page("document.querySelector('.choice-list button').click()");
    await browser.page("document.querySelector('.confirm-choice')?.click()");
    await browser.page("document.querySelector('.dialogue > button.choice')?.click()");
    await browser.clickButton("خواندم، سؤال بعدی");
    await browser.until("!!document.querySelector('.choice-list button')");
    const before = await browser.page("document.querySelector('.scene-speech').innerText");
    await browser.page("document.querySelector('.dialogue details textarea').closest('details').open=true");
    await setEditor(browser, ".dialogue details textarea", note);
    const desktop = await checkLayout(browser, 1280, 800);
    console.log("Desktop room and note verified. Restarting Firefox.");
    const firstPid = browser.pid;
    await browser.close(); browser = undefined;
    browser = await launch();
    const secondPid = browser.pid;
    assert.notEqual(secondPid, firstPid);
    await browser.navigate(url);
    await browser.until("!!document.querySelector('.scene-speech')");
    const restored = await browser.page("document.querySelector('.scene-speech').innerText");
    assert.equal(restored, before);
    assert.equal(await browser.page("document.querySelector('.dialogue details textarea').value"), note);
    assert.ok(await browser.page("[...document.querySelectorAll('.dialogue details')].some(d=>d.textContent.includes(" + JSON.stringify(plan) + "))"));
    const narrow = await checkLayout(browser, 390, 844);
    console.log("Second Firefox process reopened the saved turn and notes.");
    await browser.clickButton("سؤال قبلی");
    await browser.until("document.querySelector('.dialogue h2')?.innerText.includes('مرور')");
    const selectedText = await browser.page("document.querySelector('.dialogue').innerText");
    assert.ok(selectedText.includes(firstText), selectedText);
    await browser.clickButton("بازگشت به ادامهٔ جلسه");
    assert.equal(await browser.page("document.querySelector('.scene-speech').innerText"), before);
    await browser.clickButton("مکث و بازگشت به میز");
    const directorySummary = "[...document.querySelectorAll('summary')].find(s=>s.textContent==='فهرست بازبینی پرونده‌ها')";
    await browser.until("!!" + directorySummary);
    await browser.page(directorySummary + ".click()");
    const caseLink = "[...document.querySelectorAll('a[href]')].find(a=>{const q=new URL(a.href).searchParams;return q.get('case')==='AD-02'&&q.get('session')==='1'&&q.get('resume')==='1';})";
    await browser.until("!!" + caseLink);
    await browser.page(caseLink + ".closest('details').open=true");
    await browser.page(caseLink + ".click()");
    await browser.until("new URL(location.href).searchParams.get('case')==='AD-02' && !!document.querySelector('.checks input')");
    const casePlan = "برنامهٔ بازبینی تک‌پرونده‌ای آرش";
    await browser.page("document.querySelector('.checks input').click()");
    const selectedPlan = await browser.page("document.querySelector('.checks input:checked').value");
    await setEditor(browser, ".card textarea", casePlan);
    await browser.navigate(url);
    await browser.until("new URL(location.href).searchParams.get('resume')==='1' && new URL(location.href).searchParams.get('case')==='AD-02' && new URL(location.href).searchParams.get('session')==='1' && !!document.querySelector('.checks')");
    assert.equal(await browser.page("document.querySelector('.card textarea').value"), casePlan);
    assert.equal(await browser.page("document.querySelector('.checks input:checked').value"), selectedPlan);
    await browser.page("[...document.querySelectorAll('a')].find(a=>a.textContent==='بازگشت به تقویم اصلی').click()");
    await browser.until("!!document.querySelector('.therapist-office')");
    await browser.clickButton("ادامه جلسه");
    await browser.until("!!document.querySelector('.checks, .session-stage')");
    if (await browser.page("!!document.querySelector('.checks')")) await browser.clickButton("ادامه جلسه");
    await browser.until("!!document.querySelector('.session-stage[data-scene=\"AD-01\"]')");
    assert.equal(await browser.page("document.querySelector('.scene-speech').innerText"), before);
    assert.equal(await browser.page("document.querySelector('.dialogue details textarea').value"), note);
    await browser.until("document.getElementById('review-backup')?.hidden===false");
    await browser.page("document.getElementById('review-backup').open=true");
    await browser.pointerClick("#review-backup [data-download]");
    let downloadedFile;
    for (let i = 0; i < 100 && !downloadedFile; i++) {
      const files = await readdir(downloads);
      const completed = files.find(name=>/^ravanplus-268-adult-.*\.json$/.test(name));
      if (completed && !files.some(name=>name.endsWith(".part"))) downloadedFile=join(downloads,completed);
      else await delay(200);
    }
    assert.ok(downloadedFile, "The Firefox download folder did not receive a JSON file");
    const downloadBytes = await readFile(downloadedFile);
    const downloaded = JSON.parse(downloadBytes);
    assert.ok(JSON.stringify(downloaded).includes(note));
    await browser.freshContainer();
    await browser.navigate(url);
    await browser.until("!!document.querySelector('.therapist-office')");
    assert.equal(await browser.page("[...document.querySelectorAll('button')].some(b=>b.textContent==='ادامه جلسه')"),false);
    await browser.page("document.getElementById('review-backup').open=true");
    await browser.setFile("#review-backup input[type=file]", downloadedFile);
    await browser.until("!document.querySelector('#review-backup [data-restore]').hidden");
    await browser.pointerClick("#review-backup [data-restore]");
    await browser.until("!!document.querySelector('.session-stage[data-scene=\"AD-01\"]')");
    assert.equal(await browser.page("document.querySelector('.scene-speech').innerText"), before);
    assert.equal(await browser.page("document.querySelector('.dialogue details textarea').value"), note);
    assert.ok(await browser.page("[...document.querySelectorAll('.dialogue details')].some(d=>d.textContent.includes(" + JSON.stringify(plan) + "))"));
    const backup = { source:"actual Firefox download", sourceControl:"دریافت فایل پشتیبان", bytes:downloadBytes.length, sha256:createHash("sha256").update(downloadBytes).digest("hex"), importedThroughFileInput:true, target:"fresh Firefox storage container", caseAndQuestion:"AD-01-S01-T02", exactDraftRestored:true, exactPlanRestored:true };
    const version = browser.capabilities.browserVersion;
    await browser.close(); browser = undefined;
    await writeFile(output, JSON.stringify({ testedAt: new Date().toISOString(), url, browser: "Mozilla Firefox", version, actualBrowserRestart: true, sameDisposableProfile: true, firstChoice, secondQuestionCue: before, planRestored: true, draftRestored: true, previousQuestionReviewed: true, directoryCase: "AD-02-S01", redirectedCasePlanRestored: true, fullCalendarProgressRetained: true, desktop, narrow, backup }, null, 2) + "\n");
    console.log("Firefox real-profile restart, draft, choice history, RTL room and viewport checks passed.");
  }
} finally {
  try { if (browser) await browser.close(); }
  finally {
    const verified = await realpath(profile);
    assert.equal(dirname(verified).toLowerCase(), scratch.toLowerCase());
    assert.match(basename(verified), /^ravanplus-ff-[a-z0-9]+$/i);
    await rm(verified, { recursive: true, force: true, maxRetries: 12, retryDelay: 400 });
  }
}
