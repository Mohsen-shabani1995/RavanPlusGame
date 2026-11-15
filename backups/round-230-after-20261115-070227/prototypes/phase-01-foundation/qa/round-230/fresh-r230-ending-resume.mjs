import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,waitFor}=b,key='ravanplus-p3-r226:review-fictional-r223';
const seed=JSON.parse(await fs.readFile(new URL('fresh-r230-interrupted-fictional.json',out),'utf8'));
const priorRun=JSON.parse(await fs.readFile(new URL('fresh-r230-playthrough-failure.json',out),'utf8'));
const results={...priorRun.results,errors:[],resolvedInterimFailure:'During the in-progress Ending rewrite, agreed was not defined. Fixed by root; only the final supervision submit is resumed here.',viewports:[]};
try{
 assert.equal(seed.attempts.length,26);
 await ev(`(async()=>{const rt=await import('/src/phaseThreeRuntime.ts'),s=${JSON.stringify(seed)};rt.validateP3(s);localStorage.setItem('${key}',JSON.stringify(s));})()`);
 await b.call('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-header'))");
 if(!seed.monthDone){
  await click('گفت‌وگوی پایان ماه');await waitFor("Boolean(document.querySelector('.p3-guided-supervision'))");
  for(let page=0;page<350;page++){if(await ev("[...document.querySelectorAll('button')].some(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد')"))break;await click('بخش بعد');}
  assert(await ev("![...document.querySelectorAll('button')].find(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد').disabled"),'All original final review writing remains ready');await click('ثبت سوپرویژن و برنامه بعد');
 }
 await waitFor("Boolean(document.querySelector('.p3-ending'))");
 let saved=await ev(`JSON.parse(localStorage.getItem('${key}'))`);assert(saved.monthDone);assert.equal(saved.reviews.length,4);assert.deepEqual(saved.attempts,seed.attempts);const expected=await ev(`(async()=>{const rt=await import('/src/phaseThreeRuntime.ts'),s=JSON.parse(localStorage.getItem('${key}'));rt.validateP3(s);return rt.p3ReviewEvidence(s,4).length;})()`);if(!results.reviews.some(r=>r.week===4))results.reviews.push({week:4,reviewed:expected});
 const teaser=await ev("document.querySelector('.p3-next-chapter').innerText");assert(!/مهین|همسر/.test(teaser));assert(teaser.includes('هنوز قابل'));assert.equal(await ev("document.querySelectorAll('.p3-learning-report>article').length"),4);
 await ev('window.__r230BeforeReload=true');await b.call('Page.reload');await waitFor("window.__r230BeforeReload!==true&&Boolean(document.querySelector('.p3-ending'))");assert.deepEqual(await ev(`JSON.parse(localStorage.getItem('${key}'))`),saved);results.completedReload=true;
 for(const [width,height,name]of [[1600,1000,'wide'],[1366,768,'laptop'],[390,844,'small']]){
  await b.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500});await ev("document.querySelector('.p3-ending').scrollIntoView({block:'start'})");await delay(150);assert(await ev('document.documentElement.scrollWidth<=innerWidth'),'No horizontal overflow '+name);await b.shot('fresh-r230-ending-'+name);
  await ev("document.querySelector('.p3-ending-actions').scrollIntoView({block:'end'})");await delay(150);const actions=await ev("[...document.querySelectorAll('.p3-ending-actions button')].map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent,visible:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,disabled:b.disabled}})");assert(actions.length>=2);assert(actions.every(a=>a.visible&&!a.disabled),'Ending actions reachable '+name);await b.shot('fresh-r230-ending-actions-'+name);results.viewports.push({width,height,scrollAndActions:true});
 }
 await ev("document.querySelector('.p3-ending-actions button:last-child').click()");await waitFor("Boolean(document.querySelector('.p3-library'))");results.endingFileAction=true;
 results.errors=b.errors;assert.equal(b.errors.length,0);results.passed=true;results.turns=results.sessions.reduce((sum,e)=>sum+e.turns,0);results.noSpoiler=true;
 await fs.writeFile(new URL('fresh-r230-completed-fictional.json',out),JSON.stringify(saved,null,2));await fs.writeFile(new URL('fresh-r230-playthrough-results.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify({passed:true,sessions:results.sessions.length,reviews:results.reviews.length,turns:results.turns,weakChoices:results.weakChoices,reviewedFinal:expected,viewports:results.viewports,noSpoiler:true,reload:true,errors:0}));
}catch(e){await b.shot('fresh-r230-ending-resume-failure').catch(()=>{});await fs.writeFile(new URL('fresh-r230-ending-resume-failure.json',out),JSON.stringify({error:e.stack,errors:b.errors,results},null,2));throw e;}finally{await b.close();}
