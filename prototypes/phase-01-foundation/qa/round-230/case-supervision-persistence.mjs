import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const full=JSON.parse(await fs.readFile(new URL('../round-228/completed-phase3-fictional.json',import.meta.url),'utf8'));
const key='ravanplus-p3-r226:review-fictional-r223';
const markers={ARA:'یادداشت اختصاصی آرش: فاصله گرفتن از جمع را با سوگ و ترجیح خودش بررسی می‌کنم.',ROZ:'یادداشت اختصاصی روژان: تجربه مکث در گفت‌وگو و مرور ذهنی پس از آن را بررسی می‌کنم.',FAR:'یادداشت اختصاصی فرهاد: نشانه تازه جسمی و مرز بررسی پزشکی را روشن می‌کنم.',SHI:'یادداشت اختصاصی شیوا: فرصت خواب و خستگی روزانه را از کیفیت خواب جدا می‌کنم.'};
const globalNote='یادداشت رشد کلی درمانگر: این نوشته مربوط به یک پرونده خاص نیست.';
const results={files:{},preSession:false,reload:false,isolated:true};
try {
 await ev(`(async()=>{window.rt=await import('/src/phaseThreeRuntime.ts');window.data=await import('/src/phaseThreeData.ts');const s=${JSON.stringify(full)};s.attempts=s.attempts.filter(a=>data.phaseThreeEncounters.find(e=>e.key===a.encounter).week===1);s.reviews=[];s.reviewDrafts={};s.drafts={};s.recordRevisions=[];s.monthDone=false;s.earnedResume=false;s.activeView='calendar';s.openingDone=true;s.readNotices=s.readNotices.filter(id=>rt.p3Notices(s).some(n=>n.id===id));rt.validateP3(s);localStorage.setItem('${key}',JSON.stringify(s));})()`);
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-header'))");
 await click('جلسه سوپرویژن این هفته');
 for(let n=0;n<90;n++){
  const labels=await ev("[...document.querySelectorAll('.p3-supervision textarea')].map(t=>t.getAttribute('aria-label'))");
  for(const label of labels){const cid=label?.startsWith('یادداشت سوپرویژن ')?label.split(' ').at(-1):null;await input(`[aria-label=${JSON.stringify(label)}]`,markers[cid]??(label?.includes('برداشت')||label?.includes('رشد')||label?.includes('پایانی')?globalNote:'در فرصت بعد، نتیجه واقعی تمرین و ترجیح مراجع را با دلیل روشن مرور می‌کنم.'));}
  await ev("(()=>{for(const c of document.querySelectorAll('input[type=checkbox]'))if(!c.checked)c.click()})()");
  if(await ev("[...document.querySelectorAll('button')].some(b=>b.textContent==='ثبت سوپرویژن و برنامه بعد')"))break;
  await click('بخش بعد');
 }
 // Pin the global note by the reflection's only textarea, to check separation.
 await input('.p3-supervision textarea',globalNote);await click('ثبت سوپرویژن و برنامه بعد');await waitFor("Boolean(document.querySelector('.p3-header'))");
 const saved=await ev(`JSON.parse(localStorage.getItem('${key}'))`);assert.deepEqual(saved.reviews[0].caseNotes,markers);assert.equal(saved.reviews[0].therapistNote,globalNote);
 await ev('window.__r230BeforeReload=true');await b.call('Page.reload');await waitFor("window.__r230BeforeReload!==true&&Boolean(document.querySelector('.p3-header'))");results.reload=true;
 await click('پرونده‌ها');await click('یادداشت من از سوپرویژن');
 for(const [id,note] of Object.entries(markers)){
  await click({ARA:'آرش',ROZ:'روژان',FAR:'فرهاد',SHI:'شیوا'}[id]);
  const body=await ev("document.querySelector('.p3-library-scroll').innerText");assert(body.includes(note));assert(!body.includes(globalNote));for(const [other,text] of Object.entries(markers))if(other!==id)assert(!body.includes(text));
  assert(await ev("document.querySelector('.p3-library-scroll select').selectedOptions[0].textContent.includes('هفته 1')"));results.files[id]={ownNote:true,correctWeek:true,noOtherCaseOrGlobalNote:true};
 }
 await b.shot('case-supervision-note-in-file');
 await click('تقویم');await click('مرور پرونده و شروع جلسه');await waitFor("Boolean(document.querySelector('.p3-chart-screen'))");await click('یادداشت من از سوپرویژن');
 const chart=await ev("document.querySelector('.p3-panel-scroll').innerText");assert(chart.includes(markers.ROZ));assert(!chart.includes(markers.ARA));assert(!chart.includes(globalNote));results.preSession=true;await b.shot('case-supervision-note-before-next-session');
 results.errors=b.errors;assert.equal(b.errors.length,0);results.passed=true;await fs.writeFile(new URL('case-supervision-persistence-results.json',out),JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}catch(e){await fs.writeFile(new URL('case-supervision-persistence-failure.json',out),JSON.stringify({error:e.stack,results,errors:b.errors},null,2));throw e;}finally{await b.close();}
