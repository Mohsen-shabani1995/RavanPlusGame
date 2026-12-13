// Firefox BiDi lifecycle adapted from qa/round-268/reviewer-firefox.mjs.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {mkdtemp,rm,realpath} from 'node:fs/promises';
import {basename,dirname,join} from 'node:path';
import {tmpdir} from 'node:os';
const executable = process.env.FIREFOX_BIN || (process.platform === 'win32' ? join(process.env.ProgramFiles, 'Mozilla Firefox', 'firefox.exe') : 'firefox');

export async function withFirefox(test) {
  const scratch = await realpath(tmpdir());
  const profile = await mkdtemp(join(scratch,'ad09-firefox-'));
  let browser;
  try {
    browser = await launch(profile);
    await test(browser);
  } finally {
    try { await browser?.close(); }
    finally {
      const path = await realpath(profile);
      assert.equal(dirname(path),scratch);
      assert.match(basename(path),/^ad09-firefox-[a-z0-9]+$/i);
      await rm(path,{recursive:true,force:true,maxRetries:12,retryDelay:400});
    }
  }
}
async function launch(profile) {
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
    return { capabilities, page, until,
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
