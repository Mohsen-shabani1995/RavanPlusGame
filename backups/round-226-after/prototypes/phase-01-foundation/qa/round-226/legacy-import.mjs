import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,waitFor}=b;
const results={checks:[],errors:[]};
async function importFile(file){const {root}=await b.call('DOM.getDocument');const {nodeId}=await b.call('DOM.querySelector',{nodeId:root.nodeId,selector:'input[aria-label="فایل ذخیره فصل سوم"]'});assert(nodeId);await b.call('DOM.setFileInputFiles',{nodeId,files:[path.resolve(fileURLToPath(file))]});}
async function current(){await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-opening'))||Boolean(document.querySelector('.p3-header'))");if(await ev("Boolean(document.querySelector('.p3-opening'))")){for(let i=0;i<3;i++)await click('ادامه');await click('ورود به میز کار');}await click('رزومه و رشد');}
try{
 for(const revision of ['223','224']){
  const file=new URL(`../round-${revision}/completed-phase3-fictional.json`,import.meta.url),raw=await fs.readFile(file,'utf8'),legacy=JSON.parse(raw),key=`ravanplus-p3-r${revision}:${legacy.source.id}`;
  await current();const before=await ev("localStorage.getItem('ravanplus-p3-r226:review-fictional-r223')");
  await importFile(file);await waitFor(`new URLSearchParams(location.search).get('revision')==='${revision}'&&Boolean(document.querySelector('.p3-header'))`);await delay(150);
  assert.deepEqual(await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`),legacy);
  assert.equal(await ev("localStorage.getItem('ravanplus-p3-r226:review-fictional-r223')"),before);
  await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.p3-header'))");await delay(100);assert.deepEqual(await ev(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`),legacy);
  await b.shot('historical-'+revision);
  await current();await importFile(file);await waitFor(`new URLSearchParams(location.search).get('revision')==='${revision}'&&Boolean(document.querySelector('.p3-header'))`);await delay(150);
  assert(await ev(`Object.keys(localStorage).some(k=>k.startsWith(${JSON.stringify(key+':before-import:')}))`));
  const broken=structuredClone(legacy);broken.attempts[0].answers[0].response+=' changed';const bad=new URL(`invalid-${revision}.json`,out);await fs.writeFile(bad,JSON.stringify(broken));
  await current();const values=await ev('JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))');await importFile(bad);await waitFor("Boolean(document.querySelector('[role=alert]'))");assert.equal(await ev('JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))'),values);
  assert.equal(await fs.readFile(file,'utf8'),raw);results.checks.push({revision,fullObjectPreserved:true,reload:true,currentUnchanged:true,preImportBackup:true,tamperedRejected:true});
 }
 results.errors=b.errors;assert.equal(b.errors.length,0);results.passed=true;await fs.writeFile(new URL('legacy-import-results.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}catch(e){results.passed=false;results.error=e.stack;await b.shot('legacy-failure');await fs.writeFile(new URL('legacy-import-results.json',out),JSON.stringify(results,null,2));throw e;}finally{await b.close();}
