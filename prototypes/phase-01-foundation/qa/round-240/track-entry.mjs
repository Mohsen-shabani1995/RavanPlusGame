import assert from "node:assert/strict";
import { browser } from "../round-234/cdp.mjs";

const origin = "http://127.0.0.1:5174/";
const saveKey = "ravanplus-phase-01-prototype";
const titles = { adult: "درمانگر فردی بزرگسال", couples: "زوج‌درمانگر", child: "درمانگر کودک و نوجوان" };

// Each route gets an isolated browser context; only its readiness checkpoint is synthetic.
for (const track of Object.keys(titles)) {
  const b = await browser(new URL("./", import.meta.url));
  try {
    await b.evaluate(`document.querySelector('input[value="${track}"]').click()`);
    await b.evaluate("document.querySelector('.welcome-story .primary-button').click()");
    await b.waitFor("!!document.querySelector('.consent-row input')");
    await b.evaluate("document.querySelector('.consent-row input').click()");
    await b.evaluate("document.querySelector('.notice-card .button-row button').click()");
    const saved = await b.evaluate(`JSON.parse(localStorage.getItem('${saveKey}'))`);
    assert.equal(saved.state.campaignTrack, track);
    assert.ok(saved.state.campaignProfileId);
    assert.equal(saved.state.step, "online-gate");

    saved.state.step = "readiness";
    const ids = ["role", "confidentiality", "record", "safety"];
    saved.state.readinessAttempts = ids.map((questionId, i) => ({
      questionId, choice: [1, 2, 1, 2][i], correct: true, attemptedAt: new Date().toISOString(),
    }));
    await b.evaluate(`localStorage.setItem('${saveKey}',${JSON.stringify(JSON.stringify(saved))})`);
    await b.call("Page.navigate", { url: origin });
    await b.waitFor("!!document.querySelector('.welcome-story')");
    await b.click("ادامه بازی ذخیره‌شده");
    await b.waitFor("!!document.querySelector('.readiness-panel .primary-button')");
    await b.click("ورود به پرونده‌های " + titles[track]);
    await b.waitFor("location.pathname.endsWith('campaign/index.html') && document.querySelectorAll('#app button').length>0");
    assert.equal(new URL(await b.evaluate("location.href")).searchParams.get("track"), track);
    const handoff = await b.evaluate(`JSON.parse(localStorage.getItem('${saveKey}')).state`);
    assert.equal(handoff.campaignProfileId, saved.state.campaignProfileId);
    assert.ok(handoff.readinessCompleted);
    await b.call("Page.navigate", { url: origin + "?desk=1" });
    await b.waitFor("!!document.querySelector('.campaign-desk-entry')");
    if (track === "adult") {
      const legacy = await b.evaluate(`JSON.parse(localStorage.getItem('${saveKey}'))`);
      delete legacy.state.campaignTrack;
      delete legacy.state.campaignProfileId;
      await b.evaluate(`localStorage.setItem('${saveKey}',${JSON.stringify(JSON.stringify(legacy))})`);
      await b.call("Page.navigate", { url: origin + "?desk=1" });
      await b.waitFor("!!document.querySelector('.campaign-desk-entry')");
    }
    assert.deepEqual(b.errors, []);
    console.log(track + " route verified");
  } finally {
    await b.close();
  }
}
