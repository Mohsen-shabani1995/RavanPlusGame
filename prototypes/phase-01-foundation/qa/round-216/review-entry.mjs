import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { browser } from './cdp.mjs';
const out = new URL('./',import.meta.url), b = await browser(out);
try {
 await b.evaluate("game.setState({step:'phase-two-workspace', resumeDraft:{...game.getState().resumeDraft,fullName:'داستان آزمایشی محفوظ'}})");
 const raw = await b.evaluate("localStorage.getItem('ravanplus-phase-01-prototype')");
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-two-opening'});
 await b.waitFor("document.body.innerText.includes('فصل دوم')");
 const previous = await b.evaluate("JSON.parse(localStorage.getItem('ravanplus-previous-stories-v1') || '[]')");
 assert(previous.some(p=>p.raw===raw),'Direct review must archive the exact previous save before mutation');
 await b.shot('chapter-two-entry');
 await fs.writeFile(new URL('review-entry-results.json',out),JSON.stringify({passed:true,archivedExactSave:true,entry:'chapter two',noUserSaveTouched:'isolated browser context',errors:b.errors},null,2));
 console.log('PASS direct chapter-two entry preserves previous story');
} finally { await b.close(); }
