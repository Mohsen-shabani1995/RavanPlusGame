import assert from 'node:assert/strict';
import { browser, delay } from '../round-234/cdp.mjs';

const origin = process.env.REVIEW_ORIGIN || 'http://127.0.0.1:5174';
const fromStart = process.argv.includes('--game-from-start');
for (const track of (fromStart ? ['adult','couples','child'] : ['couples','child'])) {
  const b = await browser(new URL('./',import.meta.url));
  const click = async (selector,index=0) => {
    const target = `document.querySelectorAll(${JSON.stringify(selector)})[${index}]`;
    try { await b.waitFor(`${target} && !${target}.disabled`); }
    catch { throw Error('Missing '+selector+' on '+await b.evaluate('document.querySelector("main h1,main h2")?.textContent')); }
    await b.evaluate(target+'.click()'); await delay(90);
  };
  try {
    if (fromStart) {
      await b.call('Page.navigate',{url:origin+'/'});
      await click('input[name="campaign-track"][value="'+track+'"]');
    } else {
      await b.call('Page.navigate',{url:origin+'/campaign/index.html?track='+track});
      await click('.arrival-start');
    }
    await b.waitFor(`document.querySelector('input[value="${track}"]')?.checked`);
    await click('.welcome-story .primary-button');
    await click('.consent-row input'); await click('.notice-card .primary-button');
    await click('.connection-orb.ready ~ .button-row .primary-button, .compact-card .primary-button');
    await click('.language-card .primary-button');
    const chapters = track==='adult' ? 12 : 14;
    await b.waitFor('document.querySelectorAll(".journey-chapters button").length==='+chapters);
    await click('.journey-chapters button',chapters-1);
    await b.waitFor('document.querySelector(".journey-feature h2")?.textContent.length>1');
    await click('.journey-footer button'); await click('.portrait-pick');
    await b.waitFor('!!document.querySelector(".resume-image-screen")');
    await b.input('input[placeholder="مثلاً سارا محمدی"]','آزاده آزمون');
    await b.input('input[placeholder="مثلاً ۲۷"]','27');
    await b.input('input[inputmode=tel]','09120000000');
    await b.input('input[placeholder="name@example.com"]','test@example.test');
    await click('.resume-image-screen .primary-button'); await click('.guide-modal .primary-button');
    for (let i=0;i<4;i++) {await click('.clinic-card-button',i); await click('.clinic-detail-modal .primary-button');}
    await click('.application-next .primary-button'); await b.click('رفتن به صبح روز بعد');
    await click('.message-card.important'); await b.click('ثبت در تقویم و آماده‌شدن');
    for(let i=0;i<4;i++) await click('.interview-prep-card [role=checkbox]',i);
    await click('.interview-prep-card .primary-button');
    for(let i=0;i<3;i++) await click('.interview-choice-deck button');
    await click('.interview-finish-card .primary-button');
    await b.click('دو روز بعد؛ پیام روان پلاس را بخوان'); await b.click('پذیرش و مرور شرایط');
    await click('.contract-confirmation input'); await click('.contract-card .primary-button');
    const stops=[];
    for(let i=0;i<7;i++){stops.push(await b.evaluate('document.querySelector(".orientation-card h1").textContent'));await click('.orientation-card .primary-button');}
    assert.ok(stops.includes('معرفی همکاران'));
    await click('.orientation-card .primary-button');
    for (const term of ['تحت سوپرویژن','یادداشت‌ها','سه شب','نادیده نمی‌گیرم']) {
      await b.waitFor('!!document.querySelector(".readiness-options button")');
      const choice=await b.evaluate(`[...document.querySelectorAll('.readiness-options button')].findIndex(e=>e.textContent.includes(${JSON.stringify(term)}))`);
      assert.ok(choice>=0);await click('.readiness-options button',choice);await click('.readiness-feedback button');
    }
    if (fromStart) {
      await click('.readiness-panel .primary-button');
    } else {
      await b.click('ورود به میز کار و تقویم من');
      await b.waitFor('!!document.querySelector(".career-desk-entry")');
      await b.click('مرکز و همکاران'); await b.waitFor('document.querySelectorAll(".colleague-portrait").length===3');
      await b.click('پروفایل و رزومه'); await b.waitFor('document.querySelector(".therapist-desk-detail h1")?.textContent==="آزاده آزمون"');
      await b.click('میز کار'); await click('.career-desk-entry .primary-button');
    }
    await b.waitFor('location.pathname.endsWith("campaign/index.html") && document.querySelectorAll("#app button").length>0');
    assert.equal(new URL(await b.evaluate('location.href')).searchParams.get('track'),track);
    if(process.argv.includes('--first-appointment')){
      const {checkFirstAppointment}=await import('../round-265/onboarding-room.mjs');
      await checkFirstAppointment(b,track,click);
    }
    assert.deepEqual(b.errors,[]);
    console.log('full onboarding and clinical desk:',track);
  } finally {await b.close();}
}
