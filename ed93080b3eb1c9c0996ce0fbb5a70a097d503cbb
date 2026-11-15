import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { browser } from '../round-218/cdp.mjs';
const out = new URL('./', import.meta.url), b = await browser(out), { evaluate: ev, click, waitFor } = b;
try {
  await b.call('Page.navigate', { url: 'http://127.0.0.1:5176/?review=phase-two-workspace' });
  await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");
  await click('مرور پرونده و شروع جلسه');
  assert.equal(await ev("document.querySelectorAll('.p2-intake dt').length"), 27);
  assert((await ev("document.querySelector('.p2-intake').innerText")).includes('نیلوفر'));
  await ev("[...document.querySelectorAll('.p2-intake-group summary')].find(e=>e.textContent==='سلامت جسمی، دارو و سابقه درمان').click()");
  assert.equal(await ev("document.querySelectorAll('.p2-intake-group')[2].querySelectorAll('.p2-intake-unanswered').length"), 10);
  await b.shot('intake-chart');
  await ev("document.querySelector('.p2-review-confirm input').click()");
  const goal = await ev("document.querySelector('.p2-nil-goal textarea').value");
  if (!goal) await click('پیشنهاد هدف از روی پرونده');
  await click('ورود به اتاق درمان');
  await click('پرونده');
  await ev("document.querySelector('.p2-intake > summary').click()");
  assert.equal(await ev("document.querySelectorAll('.p2-intake dt').length"), 27);
  await b.shot('intake-session-file');
  assert.equal(b.errors.length, 0);
  const report = { passed: true, chartFields: 27, sessionFileFields: 27, healthUnknownsPreserved: true, errors: b.errors };
  await fs.writeFile(new URL('intake-ui-results.json', out), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} catch (error) { console.log(JSON.stringify({ error: error.message, text: await ev('document.body.innerText'), errors: b.errors })); throw error; } finally { await b.close(); }
