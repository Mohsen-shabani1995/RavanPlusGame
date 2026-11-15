import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {browser,delay} from '../round-218/cdp.mjs';
const out=new URL('./',import.meta.url),b=await browser(out),{evaluate:ev,click,input,waitFor}=b;
const fixture=JSON.parse(await fs.readFile(new URL('../round-219/completed-fictional-playthrough.json',import.meta.url),'utf8'));
const result={};
async function reload(){await b.call('Page.reload');await waitFor("Boolean(document.querySelector('.cinematic-welcome'))");await click('ادامه بازی ذخیره‌شده');await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();}
function base(count=9){const s=structuredClone(fixture);s.phaseTwoAttempts=s.phaseTwoAttempts.slice(0,count);s.phaseTwoSupervisions=s.phaseTwoSupervisions.filter(x=>x.week<=(count>=9?2:count>=4?1:0));s.phaseTwoMonthReviewCompleted=false;delete s.desk.quickNotes['p2-nil-preclosing-v1'];delete s.desk.quickNotes['p2-nil-closing-v1'];s.desk.drafts={};return s;}
async function seed(s){await ev(`game.setState(${JSON.stringify(s)})`);await reload();}
async function playFinal(weak){
 await seed(base());await click('مرور پرونده و شروع جلسه');
 assert(await ev("Boolean(document.querySelector('.p2-closure-prepare'))"));assert(!await ev("Boolean(document.querySelector('.p2-nil-chart'))"));
 await ev("document.querySelector('.p2-closure-actions input').click()");await click('ثبت مرور شعبانی و ورود به جلسه جمع‌بندی');
 await waitFor("Boolean(document.querySelector('.p2-nil-chart'))");await ev("document.querySelector('.p2-review-confirm input').click()");
 await input('.p2-nil-goal textarea','مرور تغییرها، نیازهای باقی و تصمیم مشترک درباره ادامه یا پایان هدف.');await click('ورود به اتاق درمان');
 const e=await ev("(async()=>{const m=await import('/src/phaseTwoData.generated.ts');return m.phaseTwoEncounters.find(e=>e.id==='P2-W3-NIL-03');})()");
 for(let i=0;i<e.nodes.length;i++){const n=e.nodes[i];await click(n.choices[weak&&n.id.endsWith('-K1')?1:0].text);await click(i+1===e.nodes.length?'جمع‌بندی را خواندم؛ ادامه':'پاسخ را خواندم؛ ادامه');}
 await click('ثبت یادداشت برای جمع‌بندی با نیلوفر');await input('.p2-nil-record-fields textarea','یادداشت شخصی: گفته‌های نیلوفر و نیازهای باقی برای پایان یا ادامه مرور شد.');await click('ساخت پیش‌نویس برای بخش‌های خالی');await click('مرور یادداشت و ثبت جلسه');await click('تأیید ثبت و بازگشت به تقویم');
 assert(await ev("Boolean(document.querySelector('.p2-closure-summary'))"));return e;
}
try{
 await b.call('Page.navigate',{url:'http://127.0.0.1:5176/?review=phase-two-workspace'});await waitFor("Boolean(document.querySelector('.phase-two-workspace-screen'))");await b.connectStore();
 result.initialUnread=await ev("document.querySelector('.p2-inbox-unread')?.textContent");assert(result.initialUnread.includes('پیام تازه'));
 await ev("document.querySelector('.p2-inbox-unread').click()");await delay(100);
 let unread=await ev("[...document.querySelectorAll('button')].filter(b=>b.textContent==='نامه و اولین وقت را خواندم').length");for(let i=0;i<unread;i++)await click('نامه و اولین وقت را خواندم');assert(!await ev("Boolean(document.querySelector('.p2-inbox-unread'))"));result.highlightCleared=true;
 const w2=base(4);for(const k of Object.keys(w2.desk.quickNotes))if(k.startsWith('p2-referral-read-'))delete w2.desk.quickNotes[k];await seed(w2);
 assert((await ev("document.querySelector('.p2-referral-announcement').innerText")).includes('فرهاد'));assert(await ev("Boolean(document.querySelector('.p2-inbox-unread'))"));result.week2Farhad=true;await b.shot('week2-message-highlight');
 await playFinal(false);assert(!(await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='پیشنهاد پایان همین هدف محدود').disabled")));
 await click('پیشنهاد پایان همین هدف محدود');assert((await ev("document.querySelector('.p2-closure-dialogue').innerText")).includes('نیلوفر'));await b.shot('niloufar-shared-ending');await click('پاسخ نیلوفر را خواندم؛ ثبت جمع‌بندی مشترک');
 assert((await ev("document.querySelector('.p2-continuity-notice').innerText")).includes('پایان مشترک هدف محدود ثبت شد'));
 await reload();assert((await ev("document.querySelector('.p2-continuity-notice').innerText")).includes('پایان مشترک هدف محدود ثبت شد'));
 await click('پرونده‌ها');assert((await ev("document.querySelector('.p2-file-grid button').innerText")).includes('پایان مشترک هدف محدود'));
 const savedClosure=await ev("game.getState().desk.quickNotes['p2-nil-closing-v1']");const pre=await ev("game.getState().desk.quickNotes['p2-nil-preclosing-v1']");const nilFinal=await ev("game.getState().phaseTwoAttempts.find(a=>a.encounterId==='P2-W3-NIL-03')");result.goodEnding=true;result.reload=true;
 const month=structuredClone(fixture);month.phaseTwoMonthReviewCompleted=false;month.phaseTwoAttempts=month.phaseTwoAttempts.map(a=>a.encounterId==='P2-W3-NIL-03'?nilFinal:a);month.desk.quickNotes['p2-nil-closing-v1']=savedClosure;month.desk.quickNotes['p2-nil-preclosing-v1']=pre;await seed(month);await click('مرور نهایی ماه');await click('ادامه مرور');await ev("[...document.querySelectorAll('.p2-growth-evidence input')].slice(0,2).forEach(e=>{if(!e.checked)e.click()})");await delay(100);await click('ادامه مرور');await ev("document.querySelector('.p2-handoff-case summary').click()");assert((await ev('document.body.innerText')).includes('پایان مشترک هدف محدود'));result.monthUsesClosure=true;
 await playFinal(true);assert(await ev("[...document.querySelectorAll('button')].find(b=>b.textContent==='پیشنهاد پایان همین هدف محدود').disabled"));await click('پیشنهاد ادامه حمایت با مرکز');await click('پاسخ نیلوفر را خواندم؛ ثبت جمع‌بندی مشترک');assert((await ev("document.querySelector('.p2-continuity-notice').innerText")).includes('مراقبت ادامه دارد'));result.weakKeepsActive=true;
 const old=structuredClone(fixture);delete old.desk.quickNotes['p2-nil-preclosing-v1'];delete old.desk.quickNotes['p2-nil-closing-v1'];await seed(old);await click('مرور جمع‌بندی نیلوفر');assert((await ev('document.body.innerText')).includes('این تماس در نسخه قبلی ثبت شده'));assert(!await ev("[...document.querySelectorAll('button')].some(b=>b.textContent==='پاسخ نیلوفر را خواندم؛ ثبت جمع‌بندی مشترک')"));result.historicalNoInventedApproval=true;
 result.errors=b.errors;assert.equal(b.errors.length,0);await fs.writeFile(new URL('closure-flow-results.json',out),JSON.stringify({passed:true,...result},null,2));console.log(JSON.stringify({passed:true,...result}));
}catch(error){await b.shot('closure-flow-failure').catch(()=>{});await fs.writeFile(new URL('closure-flow-failure.json',out),JSON.stringify({error:error.message,result,errors:b.errors},null,2));throw error;}finally{await b.close();}
