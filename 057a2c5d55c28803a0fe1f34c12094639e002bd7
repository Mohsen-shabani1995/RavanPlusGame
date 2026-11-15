import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { browser, delay } from './cdp.mjs';
const out=new URL('./',import.meta.url);const b=await browser(out);const {evaluate,click,input,shot}=b;const reports=[];
try {
 await evaluate(`game.setState({step:'probation-month',resumeDraft:{...game.getState().resumeDraft,fullName:'بازیکن آزمایشی'},supervisionReviewed:true,weeklySupervisionsCompleted:1,clinicalNoteDraft:{clientReport:'روایت ثبت‌شده جلسه اول',therapistObservation:'مشاهده جلسه اول',provisionalUnderstanding:'فرضیه موقت',unknowns:'داده ناکافی',nextPlan:'برنامه اولیه'}});game.getState().submitClinicalNote();game.setState({step:'probation-month'});`);await delay(150);
 await shot('desk');assert.equal(await evaluate('game.getState().desk.ledger.length'),1);
 await click('پرونده‌ها و یادداشت‌ها');await click('ویرایش یادداشت این جلسه');
 await input('.chart-entry form label:nth-of-type(5) textarea','برنامه اصلاح‌شده برای پیگیری خواب');
 await input('.chart-entry form input','اصلاح پس از سوپرویژن');await click('ثبت اصلاحیه با حفظ نسخه قبلی');
 assert.equal(await evaluate("game.getState().desk.revisions['P1-NIL-01'].length"),2);
 assert.equal(await evaluate("game.getState().clinicalNoteDraft.nextPlan"),'برنامه اولیه');
 await input('.chart-addenda > form textarea','پیگیری ثبت‌شده برای نیلوفر');await click('افزودن یادداشت به پرونده');
 await click('ویرایش یادداشت تکمیلی');await input('.chart-addenda > form textarea','اصلاح پیگیری نیلوفر');await click('ذخیره نسخه اصلاحی');
 assert.equal(await evaluate('game.getState().desk.addenda[0].revisions.length'),2);await shot('chart-edit-history');
 await click('رها');assert(!(await evaluate('document.body.innerText')).includes('اصلاح پیگیری نیلوفر'));
 await click('بازگشت به میز کار');await click('آماده‌سازی برخورد بعدی');await click('کمک برای تدوین برنامه از پرونده');
 assert.equal(await evaluate("document.querySelector('.pre-session-plan-card textarea').value"),'برنامه اصلاح‌شده برای پیگیری خواب');
 await click('بازگشت به میز کار');
 await click('مدیریت وقت‌ها');await click('تغییر وقت یا وضعیت');
 await input('.desk-form select','absent');await input('.desk-form input:not([type])','عدم حضور داستانی');await click('ذخیره برنامه');
 assert.equal(await evaluate("game.getState().desk.appointments['P1-NIL-02'].status"),'absent');
 await click('بازگشت به میز کار');await click('آماده‌سازی برخورد بعدی');assert((await evaluate('document.body.innerText')).includes('ابتدا از مدیریت وقت‌ها'));
 await click('مدیریت وقت‌ها');await click('تغییر وقت یا وضعیت');await input('.desk-form select','scheduled');await click('ذخیره برنامه');
 await click('بازگشت به میز کار');await click('درآمد و هزینه');assert.equal(await evaluate('game.getState().desk.ledger.length'),1);await shot('ledger');
 await input('.desk-form input:not([type])','ملزومات دفتر');await input('.desk-form input[type=number]','5');await click('ثبت هزینه');
 assert.equal(await evaluate('game.getState().desk.ledger.reduce((n,e)=>n+e.net,0)'),45);
 await evaluate("game.getState().submitClinicalNote();game.setState({step:'probation-month'});");await delay(80);
 assert.equal(await evaluate('game.getState().desk.ledger.length'),2); // no duplicate session payment
 await click('ارجاع و پیگیری');await input('.desk-form textarea','نیاز به بررسی در محدوده مهارت همکار');await input('.desk-form textarea:nth-of-type(1)','نیاز به بررسی در محدوده مهارت همکار');
 await input('.desk-form label:nth-of-type(3) textarea','خلاصه لازم، بدون افشای اطلاعات نامرتبط');await click('ارسال دلیل ارجاع به دکتر شعبانی');
 assert.equal(await evaluate('game.getState().desk.referrals.length'),1);
 assert(await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent==='دریافت پاسخ هماهنگی از پذیرش').disabled"));
 await evaluate("document.querySelector('.desk-card input[type=checkbox]').click()");await delay(60);await click('دریافت پاسخ هماهنگی از پذیرش');
 assert.equal(await evaluate('game.getState().desk.referrals[0].status'),'accepted');
 await click('پیام‌ها');assert((await evaluate('document.body.innerText')).includes('بازخورد ارجاع نیلوفر'));await shot('messages');
 await click('کارهای من');await input('.desk-form input:not([type])','مرور پرونده پیش از ورود');await click('افزودن به کارهای من');assert(await evaluate("game.getState().desk.tasks.some(t=>t.title==='مرور پرونده پیش از ورود')"));
 await click('بازگشت به میز کار');
 // Full snapshot validation rejects malformed payloads before mutation.
 assert(await evaluate("(()=>{ const x={format:'ravanplus-review',version:2,state:saves.snapshot()}; return !!saves.validatedSave(x).desk; })()"));
 assert(await evaluate("(()=>{ try{saves.validatedSave({format:'ravanplus-review',version:2,state:{...saves.snapshot(),desk:{}}});return false;}catch{return true;}})()"));
 await b.call('Page.reload');await b.waitFor("Boolean(document.querySelector('.cinematic-welcome'))");await click('ادامه بازی ذخیره‌شده');await b.connectStore();
 assert.equal(await evaluate('game.getState().desk.addenda.length'),1);assert.equal(await evaluate('game.getState().desk.ledger.length'),2);
 await click('پرونده‌ها و یادداشت‌ها');assert((await evaluate('document.body.innerText')).includes('اصلاح پیگیری نیلوفر'));await click('بازگشت به میز کار');
 reports.push('Session revisions preserve originals; addenda revisions and client isolation; latest plan reaches pre-session; cancellation gate; ledger idempotency and expenses; referral consent and messages/tasks; reload and validated save roundtrip.');
 // Review-only future activities never modify money or clinical progression.
 await evaluate('game.setState({monthReviewCompleted:true})');await delay(90);await click('بازبینی فعالیت‌های فصل‌های بعد');
 await click('با این روش درد مزمن را برای همیشه حذف کنید');assert(!(await evaluate('document.body.innerText')).includes('انتشار در صفحه داستانی'));
 await click('درد واقعی است؛ هدف همیشه صفرشدن درد نیست');await evaluate("document.querySelector('.career-activities input[type=checkbox]').click()");await delay(60);await click('انتشار در صفحه داستانی');
 await click('از مسیر پذیرش، تناسب خدمت و نیاز به ارزیابی بررسی شود.');await click('ثبت سرنخ مراجعه برای پذیرش');await shot('post-intake');
 await click('ارائه آنلاین · فصل ششم');await input('.desk-form input:not([type])','مخاطب عمومی');await input('.desk-form textarea','انتخاب قدم مشخص');await evaluate("document.querySelector('.desk-form input[type=checkbox]').click()");await delay(60);await click('شروع ارائه داستانی');
 for(let i=0;i<6;i++)await click('اسلاید بعد');await click('ورود به پرسش و پاسخ');
 for(const answer of ['نه؛ مدت، گستره، کنترل و اثر بر زندگی باید در ارزیابی فردی بررسی شود.','کار قابل‌انجام امروز و پیش‌بینی‌های اضافه را جدا بررسی کنید؛ همه نگرانی‌ها غیرواقعی نیستند.','تغییر دارو را با مسئول پزشکی خود بررسی کنید؛ این وبینار توصیه دارویی فردی نمی‌دهد.','برای حفظ حریم، جزئیات شخصی را در جمع مطرح نکنید؛ مسیر ارزیابی جدا در پذیرش وجود دارد.']){await click(answer);await click('ادامه برنامه');}
 assert((await evaluate('document.body.innerText')).includes('بازخورد ارائه'));await shot('webinar-report');assert.equal(await evaluate('game.getState().desk.ledger.length'),2);
 reports.push('Future post rejects misleading claim; safe post→lead→intake; 7-slide webinar and four Q&A; preview isolation prevents campaign rewards.');
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await click('مدیریت وقت‌ها');await shot('schedule-mobile');assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
 assert.equal(b.errors.length,0);await fs.writeFile(new URL('features-results.json',out),JSON.stringify({passed:true,reports,errors:b.errors},null,2));console.log('PASS',reports);
}catch(e){await shot('features-failure').catch(()=>{});console.error(e);console.error(b.errors);process.exitCode=1;}finally{await b.close();}

