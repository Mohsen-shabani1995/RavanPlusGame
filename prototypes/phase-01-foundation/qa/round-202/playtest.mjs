import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const out = new URL('./', import.meta.url);
const targets = await (await fetch('http://127.0.0.1:9229/json/list')).json();
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
let id = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', event => {
  const data = JSON.parse(event.data);
  if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text);
  if (data.id) { const task = pending.get(data.id); pending.delete(data.id); data.error ? task.reject(data.error) : task.resolve(data.result); }
});
const call = (method, params = {}) => new Promise((resolve, reject) => { const request = ++id; pending.set(request, { resolve, reject }); ws.send(JSON.stringify({ id: request, method, params })); });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const evaluate = async expression => { const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const click = async text => { await evaluate(`(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}); if(!b || b.disabled) throw Error('Missing/disabled: '+${JSON.stringify(text)}); b.click(); })()`); await delay(50); };
const waitFor = async expression => { for(let i=0;i<100;i++){ if(await evaluate(expression))return; await delay(150); } throw Error('Timeout: '+expression); };
const shot = async name => { await evaluate('document.fonts.ready'); await evaluate("Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))"); await delay(350); const r = await call('Page.captureScreenshot', { format: 'png' }); await fs.writeFile(new URL(name + '.png', out), Buffer.from(r.data, 'base64')); };
const reports = [];
try {
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
  await call('Page.navigate', { url: 'http://127.0.0.1:5174/' }); await delay(1600);
  await waitFor("Boolean(document.querySelector('.cinematic-welcome'))");
  await shot('welcome');
  await click('توقف جابه‌جایی تصاویر');
  const before = await evaluate("document.querySelector('.welcome-scene-caption h2').textContent"); await delay(6800);
  assert.equal(await evaluate("document.querySelector('.welcome-scene-caption h2').textContent"), before);
  reports.push('Welcome slideshow pause preserves frame; start action available.');
  await evaluate(`(async()=>{ const source=await (await fetch('/src/App.tsx')).text(); const url=source.match(/import \\{ useGameStore \\} from "([^"]+)"/)[1]; window.game=(await import(url)).useGameStore; window.content=(await import('/src/phaseOneData.ts')); window.helpers=(await import('/src/clinicalRuntime.ts')); game.setState({step:'probation-month',resumeDraft:{...game.getState().resumeDraft,fullName:'بازیکن آزمایشی'}}); })()`); await delay(150);
  await shot('therapist-desk');
  assert((await evaluate('document.body.innerText')).includes('اولین مسئولیت تو'));
  await click('پروفایل و رزومه من'); assert((await evaluate('document.body.innerText')).includes('بازیکن آزمایشی'));
  await click('تقویم و جلسه بعد');
  await click('آماده‌سازی برخورد بعدی');
  assert.equal(await evaluate('game.getState().step'), 'first-case');
  reports.push('Therapist hub is available before the first client and opens preparation, not session 2.');
  // Start at clinical entry: upstream employment flow is outside this regression test.
  await evaluate("game.setState({step:'clinical-session'})"); await delay(100);
  for (let n=0;n<11;n++) {
    await evaluate("document.querySelector('.session-choices button').click()"); await delay(60);
    if(n===0) { await delay(2800); assert.equal(await evaluate('game.getState().clinicalChoices.length'), 0); }
    await click('پاسخ را خواندم؛ ادامه گفت‌وگو');
  }
  await click('ثبت یادداشت جلسه'); await click('پیش‌نویس از گفت‌وگوی همین جلسه');
  assert.equal(await evaluate('game.getState().clinicalChoices.length'),11);
  await click('ثبت نسخه و ارسال برای سوپرویژن');
  assert.equal(await evaluate("document.querySelectorAll('.supervisor-evidence article').length"),11);
  await click('پذیرش بازخورد و ثبت هدف رشد'); await click('ورود به ادامه ماه آزمایشی');
  reports.push('Initial 11-node session requires explicit advance; note and supervisor evidence reflect selected answers.');
  const encounters = await evaluate('content.probationEncounters.slice(1)');
  for (const encounter of encounters) {
    const pendingWeek = await evaluate("document.body.innerText.includes('رفتن به اتاق دکتر شعبانی')");
    if (pendingWeek) {
      await click('رفتن به اتاق دکتر شعبانی');
      for(let i=0;i<3;i++) { await evaluate("document.querySelector('.probation-choice-list button').click()"); await delay(50); await click('ادامه گفت‌وگو'); }
      await evaluate("document.querySelector('.supervision-goal-grid button').click()"); await delay(50);
      await click('ثبت هدف رشد و بازگشت به تقویم');
    }
    await click('آماده‌سازی برخورد بعدی');
    if(encounter.id==='P1-NIL-03') { assert((await evaluate('document.body.innerText')).includes('یادداشت ثبت‌شده شما')); await shot('niloufar-3-chart'); }
    await click('کمک برای تدوین برنامه از پرونده'); await click('رفتن به اتاق درمان');
    if(['P1-RAH-01','P1-MAH-01','P1-NIL-03','P1-ARA-01','P1-KIA-01'].includes(encounter.id)) await shot(encounter.id.toLowerCase());
    for (const [n,node] of encounter.nodes.entries()) {
      const target=node.choices[encounter.id==='P1-NIL-02' && n===0 ? 1 : 0].text;
      await click(target);
      assert.equal(await evaluate("[...document.querySelectorAll('.session-response-options button')].every(b=>b.disabled)"),true);
      await click(n + 1 === encounter.nodes.length ? 'رفتن به جمع‌بندی جلسه' : 'پاسخ را خواندم؛ ادامه گفت‌وگو');
    }
    await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('ثبت') && !b.textContent.includes('باز')).click()"); await delay(80);
    assert(await evaluate("Boolean(document.querySelector('.full-record-screen'))"));
    await click('ثبت نسخه و ارسال برای مرور دکتر شعبانی');
    if(encounter.id==='P1-NIL-02') {
      assert(await evaluate("document.querySelector('.weekly-supervision-panel > button').disabled"));
      await shot('supervisor-correction');
      await evaluate("document.querySelector('input[type=checkbox]').click()"); await delay(50);
    }
    await click('ثبت برخورد و بازگشت به تقویم');
    assert(await evaluate("Boolean(document.querySelector('.therapist-desk-nav'))"));
    console.log('Completed',encounter.id,encounter.nodes.length);
  }
  await click('رفتن به اتاق دکتر شعبانی');
  for(let i=0;i<3;i++) { await evaluate("document.querySelector('.probation-choice-list button').click()"); await delay(40); await click('ادامه گفت‌وگو'); }
  await evaluate("document.querySelector('.supervision-goal-grid button').click()"); await delay(40); await click('ثبت هدف رشد و بازگشت به تقویم');
  const state=await evaluate('({attempts:game.getState().probationAttempts,weekly:game.getState().weeklySupervisionsCompleted})');
  assert.equal(state.attempts.length,11); assert.equal(state.weekly,4);
  assert.equal(new Set(state.attempts.map(a=>a.record.clientReport)).size,11);
  await click('پرونده‌ها و یادداشت‌ها'); await shot('client-records');
  await click('رها'); assert(!(await evaluate('document.body.innerText')).includes('جلسه اول · روز ۲'));
  await click('بازگشت به میز کار'); await click('رفتن به جلسه پایان ماه');
  assert.equal(await evaluate("document.querySelectorAll('.month-case-review details').length"),5);
  await shot('month-review');
  await evaluate("document.querySelector('.personal-performance-report').scrollIntoView()"); await shot('performance-report');
  await evaluate("document.querySelector('.month-review-grid button').click(); document.querySelector('.growth-priority-picker button').click()"); await delay(80);
  await click('ثبت کارنامه، هدف رشد و پایان فصل اول');
  assert.equal(await evaluate('game.getState().step'),'phase-one-complete');
  assert(await evaluate('Boolean(game.getState().nextChapterGrowthGoal)'));
  assert((await evaluate('document.body.innerText')).includes(await evaluate('game.getState().monthReviewOutcome')));
  await shot('chapter-ending');
  reports.push('11 follow-up encounters completed through chart, dialogue, notes, feedback and desk; four supervision weeks; distinct notes; files isolated per client; five final case discussions.');
  assert.equal(await evaluate("helpers.clientAttempts('رها',game.getState().probationAttempts,content.probationEncounters).length"),1);
  assert(await evaluate("Array.from({length:50},()=>helpers.shuffledIndices(3)).every(a=>new Set(a).size===3)"));
  assert(await evaluate("new Set(Array.from({length:50},()=>helpers.shuffledIndices(3).indexOf(0))).size>1"));
  assert(await evaluate(`(async()=>{const {buildPerformanceReport}=await import('/src/performanceReport.ts'); const e={client:'آزمون',session:1,title:'ایمنی',selected:'متن',recommended:'متن بهتر'}; const good=buildPerformanceReport([{...e,preferred:true}]); const poor=buildPerformanceReport([{...e,preferred:false}]); return good[0].status!==poor[0].status && good[0].strengths.length===1 && poor[0].gaps.length===1 && good[4].coverage===null;})()`));
  await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await evaluate("game.setState({step:'welcome'})"); await delay(100); await shot('welcome-mobile');
  assert(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  assert.equal(errors.length,0);
  await fs.writeFile(new URL('results.json',out),JSON.stringify({passed:true,reports,errors,scope:'Seeded clinical regression, not full employment flow or clinical validation'},null,2));
  console.log('PASS',reports);
} catch(error) { await shot('failure').catch(()=>{}); console.error(error); process.exitCode=1; }
finally { ws.close(); }
