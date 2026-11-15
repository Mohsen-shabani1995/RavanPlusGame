import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const b=await browser(new URL('./',import.meta.url)),{evaluate:ev,click,input,waitFor}=b;
const key='ravanplus-p3-r226:review-fictional-r223';
try{
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-three-opening'});await waitFor("Boolean(document.querySelector('.p3-opening'))");
 for(let i=0;i<3;i++)await click('ادامه');assert((await ev('document.body.innerText')).includes('اولین نوبت این فصل روژان'));
 await click('ورود به میز کار');await click('پیام‌ها · 1 پیام تازه');await click('پیام و قدم بعد را خواندم');await click('تقویم');await click('مرور پرونده و شروع جلسه');
 assert((await ev('document.body.innerText')).includes('پرونده روژان'));
 await click('نوشتن برنامه امروز');await ev("document.querySelector('.p3-panel-scroll input[type=checkbox]').click()");await input('[aria-label="هدف جلسه"]','مرور تجربه روژان و توافق بر تمرین مناسب امروز.');await click('ورود به اتاق درمان');
 const encounter=await ev("(async()=>{window.r=await import('/src/phaseThreeRuntime.ts');window.e=(await import('/src/phaseThreeData.ts')).phaseThreeEncounters[0];return {key:e.key,turns:e.turns.length};})()");
 for(let i=0;i<encounter.turns;i++){
 const id=await ev(`(()=>{const d=JSON.parse(localStorage.getItem('${key}')).drafts[e.key];return r.resolveP3Turn(e.turns[${i}],d.priorAgreement,d.answers).choices.find(c=>c.preferred).id;})()`);
 await ev(`document.querySelector('[data-choice-id="${id}"]').click()`);await delay(70);await click(i+1===encounter.turns?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');}
 await click('ثبت یادداشت جلسه');await input('[aria-label="یادداشت شخصی"]','در این جلسه درباره تجربه و نگرانی روژان و قدم مشترک بعدی نوشتم.');
 const labels=['گفته‌های مراجع و اتفاق‌های جلسه','برداشت من و دلیل آن','موضوع‌های باقی و سؤال‌های باز','توافق و برنامه جلسه بعد'];
 for(const label of labels){await click('بخش بعد');await input(`textarea[aria-label="${label}"]`,'یادداشت شخصی این بخش درباره صحبت و توافق امروز با روژان.');}
 assert.equal(await ev("document.querySelectorAll('[aria-label=\"مسئول قدم بعد\"],[aria-label=\"موعد مرور\"]').length"),0);
 await click('بخش بعد');assert.equal(await ev("document.querySelectorAll('.p3-record-screen textarea').length"),4);
 await input(`textarea[aria-label="${labels[0]}"]`,'متن اصلاح‌شده در مرور نهایی؛ این نوشته باید بعد از ثبت محفوظ بماند.');await b.shot('editable-final-note');
 await ev("document.querySelector('.p3-panel-scroll>label input[type=checkbox]').click()");await click('ثبت جلسه و بازگشت به میز کار');assert((await ev("document.querySelector('.p3-root h1').innerText")).includes('آرش'));
 await click('مرور معرفی فصل');assert((await ev('document.body.innerText')).includes('نوبت بعدی تو: آرش'));for(let i=0;i<3;i++)await click('ادامه');assert((await ev('document.body.innerText')).includes('نوبت بعدی آرش'));await b.shot('resume-order');
 const original=await ev(`localStorage.getItem('${key}')`);await click('شروع دوباره بررسی فصل سوم با حفظ نسخه قبلی');await waitFor("location.search.includes('saved=')&&Boolean(document.querySelector('.p3-opening'))");
 assert.equal(await ev(`localStorage.getItem('${key}')`),original);
 const saved=await ev("JSON.parse(localStorage.getItem('ravanplus-p3-r226:'+new URLSearchParams(location.search).get('saved')))");assert.equal(saved.attempts.length,0);assert.equal(saved.openingDone,false);assert.equal(saved.source.history.length,JSON.parse(original).source.history.length);
 for(let i=0;i<3;i++)await click('ادامه');assert((await ev('document.body.innerText')).includes('اولین نوبت این فصل روژان'));await click('ورود به میز کار');assert((await ev("document.querySelector('.p3-root h1').innerText")).includes('روژان'));
 assert.equal(b.errors.length,0);await fs.writeFile(new URL('results.json',import.meta.url),JSON.stringify({passed:true,first:'ROZ1',next:'ARA6',editableFinalFields:4,removedFields:true,originalPreserved:true,restartHistoryPreserved:true,errors:b.errors},null,2));console.log('PASS: first/resume/restart order; editable notes; original preserved');
}finally{await b.close();}

