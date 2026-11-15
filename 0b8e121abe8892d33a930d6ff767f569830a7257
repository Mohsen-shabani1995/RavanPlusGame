import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser} from '../round-218/cdp.mjs';
import {fileURLToPath} from 'node:url';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,waitFor}=b;
const path=fileURLToPath(new URL('completed-phase3-fictional.json',out));
async function upload(file){const {root}=await b.call('DOM.getDocument');const {nodeId}=await b.call('DOM.querySelector',{nodeId:root.nodeId,selector:'input[aria-label="فایل ذخیره فصل سوم"]'});await b.call('DOM.setFileInputFiles',{nodeId,files:[file]});}
try{
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?chapter=3'});await waitFor("document.body.innerText.includes('ابتدا جمع‌بندی ماه دوم')");
 await upload(path);await waitFor("Boolean(document.querySelector('.p3-header'))");assert((await ev('location.search')).includes('saved='));
 const get=()=>ev("JSON.parse(localStorage.getItem('ravanplus-p3-r223:review-fictional-r223'))");const save=await get();assert.equal(save.attempts.length,26);assert(save.fixture);assert.equal(save.reviews.length,4);assert((await ev('document.body.innerText')).includes('فرضی'));
 await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.p3-header'))");assert.equal((await get()).attempts.length,26);await click('رزومه و رشد');await b.shot('phase3-restored-on-empty-browser');
 const invalid=structuredClone(save);invalid.attempts[0].answers[0].preferred=!invalid.attempts[0].answers[0].preferred;const invalidPath=fileURLToPath(new URL('invalid-phase3-for-import-test.json',out));await fs.writeFile(invalidPath,JSON.stringify(invalid));await upload(invalidPath);await waitFor("Boolean(document.querySelector('[role=alert]'))");assert.deepEqual(await get(),{...save,source:(await get()).source,activeView:'profile'});
 await upload(path);await waitFor("Boolean(document.querySelector('.p3-header'))");assert(await ev("Object.keys(localStorage).some(k=>k.startsWith('ravanplus-p3-r223:review-fictional-r223:before-import:'))"));assert.equal(b.errors.length,0);
 await fs.writeFile(new URL('phase-three-import-results.json',out),JSON.stringify({passed:true,emptyBrowserRestore:true,provenanceRetained:true,reloadWorks:true,invalidImportPreservesProgress:true,backupBeforeReplacement:true},null,2));console.log('PASS: empty-browser file restore, provenance, reload, invalid import protection, backup.');
}catch(e){await b.shot('phase3-import-failure').catch(()=>{});throw e;}finally{await b.close();}
