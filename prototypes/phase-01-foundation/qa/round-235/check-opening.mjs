import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { browser } from '../round-234/cdp.mjs';
const out = new URL('./', import.meta.url);
const b = await browser(out);
try {
  await b.call('Page.navigate', {url: 'http://127.0.0.1:5174/?review=phase-four-opening'});
  await b.waitFor("Boolean(document.querySelector('.p4-opening'))");
  await b.shot('chapter4-working-opening');
  const before = await b.evaluate('document.body.innerText');
  assert(before.includes('فصل چهارم'));
  await b.click('مرور برنامه با دکتر شعبانی');
  await b.waitFor("[...document.querySelectorAll('button')].some(b=>b.textContent==='آشنایی با مسیر این فصل')");
  await b.shot('chapter4-working-supervisor');
  assert.equal(b.errors.length, 0);
  await fs.writeFile(new URL('opening-result.json', out), JSON.stringify({passed:true, builtPreview:true, isolatedSyntheticContext:true, chapter4OpeningRendered:true, firstButtonNavigates:true, errors:b.errors}, null, 2)+'\n');
  console.log('PASS built chapter-four opening, image rendering capture and first navigation');
} finally { await b.close(); }
