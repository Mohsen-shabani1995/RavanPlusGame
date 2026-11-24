import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { browser } from "../round-234/cdp.mjs";
import { calendar, emptyFile, makeVisit } from "../../public/campaign/model.mjs";

// Only previous appointments are synthetic. The encounter, chart and weekly
// review are driven through real controls in an isolated browser profile.
const origin = process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const publicRoot = new URL("../../public/", import.meta.url);
const json = async path => JSON.parse(await readFile(new URL(path, publicRoot), "utf8"));
const catalog = await json("campaign-data/index.json");
const admissions = await json("campaign/admissions.json");
const evidence = process.env.QA_CAPTURE_DIR;
if (evidence) await mkdir(evidence, { recursive: true });
const output = evidence ? pathToFileURL(resolve(evidence) + sep) : new URL("./", import.meta.url);
const b = await browser(output);
const buttonNames = selector => b.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].filter(e=>!e.disabled && e.getClientRects().length).map(e=>e.textContent.trim())`);
const words = selector => b.evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent || ''`);
const mainSpeech = () => words(".scene-speech");
const has = (actual, expected) => assert.ok(expected.test(actual), expected + " in " + actual);
const shot = async name => { if (evidence) await b.shot(name); };
let active;

async function start(id, number, { seed=4, previous } = {}) {
  const track = id.startsWith("AD") ? "adult" : "child";
  const cases = catalog.cases.filter(c=>c.trackId===track).map(c=>({...c,...admissions[c.id]}));
  const slots = calendar(cases);
  const slot = slots.find(s=>s.caseId===id && s.v===number-1);
  assert.ok(slot, id + " appointment " + number);
  const files = Object.fromEntries(cases.map(c=>[c.id,emptyFile()]));
  for (const s of slots.filter(s=>s.week<=slot.week && s!==slot)) {
    const done = makeVisit(null, 4);
    Object.assign(done,{started:true,complete:true,supervisionReviewed:true,note:"یادداشت تمرینی از دیدار پیشین"});
    files[s.caseId].visits[s.v] = done;
  }
  if (previous) Object.assign(files[id].visits[number-2], previous);
  active = {id,number,title:cases.find(c=>c.id===id).title,prefix:"ravanplus-campaign-review-v1:standalone-preview:"+track+":"};
  await b.call("Page.navigate", {url:origin+"/campaign/index.html?track="+track+"&preview=1&panel=calendar"});
  await b.waitFor("!!document.querySelector('.therapist-office')");
  await b.evaluate(`((prefix, files) => {
    for (const k of Object.keys(localStorage)) if (k.startsWith(prefix)) localStorage.removeItem(k);
    for (const [id,file] of Object.entries(files)) localStorage.setItem(prefix+id,JSON.stringify(file));
  })(${JSON.stringify(active.prefix)},${JSON.stringify(files)})`);
  await b.call("Page.reload");
  await b.waitFor("!!document.querySelector('.calendar-day')");
  await b.evaluate(`Object.defineProperty(crypto,'getRandomValues',{configurable:true,value:arr=>{arr[0]=${seed};return arr}})`);
  await openFromCalendar("مرور پرونده");
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  await b.evaluate("document.querySelectorAll('.checks input')[0].click();document.querySelectorAll('.checks input')[1].click()");
  await b.click("ورود به اتاق جلسه");
  await b.waitFor("!!document.querySelector('.dialogue')");
  const interval = await mainSpeech();
  if ((await buttonNames(".dialogue button")).includes("پاسخ به گزارش مراجع")) await b.click("پاسخ به گزارش مراجع");
  if ((await buttonNames(".dialogue button")).includes("ادامه گفت‌وگو")) await b.click("ادامه گفت‌وگو");
  return interval;
}

async function openFromCalendar(label) {
  const opened = await b.evaluate(`((title,label)=>{
    const row=[...document.querySelectorAll('.calendar-day .case-row')].find(e=>e.querySelector('h3')?.textContent===title);
    const action=[...(row?.querySelectorAll('button')||[])].find(e=>e.textContent===label&&!e.disabled);
    if(action)action.click();return !!action;
  })(${JSON.stringify(active.title)},${JSON.stringify(label)})`);
  assert.ok(opened, "calendar action "+active.id+" "+label);
}

async function storeVisit() {
  return b.evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(active.prefix+active.id)})).visits[${active.number-1}]`);
}

async function pick(id) {
  const selector = '.choice-list button[data-choice-id="'+id+'"]';
  await b.waitFor(`!!document.querySelector(${JSON.stringify(selector)})`);
  const spoken = await mainSpeech();
  const choice = await words(selector);
  await b.click(choice);
  const reply = await mainSpeech();
  return {spoken,choice,reply};
}

async function proceed() {
  const name = (await buttonNames(".dialogue button")).find(s=>s==="خواندم، سؤال بعدی" || s==="رفتن به جمع‌بندی جلسه");
  assert.ok(name, "No continuation in "+active.id+" session "+active.number+" after "+await mainSpeech());
  await b.click(name);
}
async function advance(count) {
  const dialogue=[];
  for (let i=0; i<count; i++) {
    await b.waitFor("!!document.querySelector('.choice-list button')");
    const ids=await b.evaluate("[...document.querySelectorAll('.choice-list button')].map(e=>e.dataset.choiceId)");
    dialogue.push(await pick(ids.includes("A")?"A":ids[0]));
    await proceed();
  }
  return dialogue;
}

async function finishVisit(withDraft=false) {
  await b.waitFor("!!document.querySelector('.book')");
  const draft="افزودن مشاهدات جلسه به پیش‌نویس من";
  if(withDraft)assert.ok(!(await buttonNames(".dialogue button")).includes(draft));
  await b.input(".dialogue textarea","یادداشت درمانگر در مرور این مسیر");
  if(withDraft){
    await b.click(draft);
    assert.ok(!(await buttonNames(".dialogue button")).includes(draft));
  }
  await b.click("ثبت جلسه و بازگشت به تقویم");
  await b.waitFor("!!document.querySelector('.week-supervision')");
  const stored = await storeVisit();
  assert.ok(stored.complete);
  if(withDraft)assert.ok(stored.clinicalEntries.length && stored.clinicalEntries.every(entry=>stored.note.includes(entry)));
  return stored;
}

async function superviseAndReadChart() {
  await b.click("مرور این هفته");
  await b.waitFor("!!document.querySelector('.supervisor-review')");
  const feedback=[];
  for (let i=0; i<25; i++) {
    const names=await buttonNames(".supervisor-review button");
    if (names.includes("ثبت مرور و بازگشت به تقویم")) break;
    feedback.push(await words(".review-evidence"));
    const proceed=names.find(s=>s==="رفتن به برنامهٔ این پرونده") ||
      names.find(s=>s==="انتخاب بعدی" || s==="برنامه و یادداشت پرونده");
    assert.ok(proceed, names.join(" / "));
    await b.click(proceed);
  }
  const note="مرور بالینی ویژهٔ این پرونده";
  await b.input(".supervisor-review > label textarea",note);
  await b.click("ثبت مرور و بازگشت به تقویم");
  await b.waitFor("!!document.querySelector('.calendar-day')");
  assert.ok((await storeVisit()).supervisionReviewed);
  await b.click("هفتهٔ قبل");
  await openFromCalendar("بازخوانی جلسه");
  await b.waitFor("!!document.querySelector('.session-notes')");
  const chart=await words(".session-notes");
  const chartNotes=()=>b.evaluate("[...document.querySelectorAll('.session-notes textarea')].map(t=>t.value)");
  const written=await chartNotes();
  assert.ok(written.includes(note),JSON.stringify(written));
  assert.ok(written.some(text=>text.startsWith("یادداشت درمانگر در مرور این مسیر")),JSON.stringify(written));
  await b.call("Page.reload");
  await b.waitFor("!!document.querySelector('.session-notes')");
  assert.equal(await words(".session-notes"),chart);
  assert.deepEqual(await chartNotes(),written);
  return {feedback:feedback.join("\n"),chart};
}

try {
  await start("CH-28",5,{seed:1});
  await advance(1);
  await pick("B"); await proceed();
  await pick("A"); await proceed();
  await pick("A"); await proceed();
  await finishVisit();
  const escalated=await superviseAndReadChart();
  has(escalated.chart,/همان روز|همان‌روز|همین امروز|امروز/);
  has(escalated.feedback,/سکوت|پاسخ.*نداد|بی‌پاسخ/);
  await b.evaluate("document.querySelector('.note-history').scrollIntoView({block:'start'})");
  await shot("sepehr-session-five-chart");

  await start("CH-28",5,{seed:2});
  await advance(1);
  await pick("D"); await proceed();
  await pick("A"); await proceed();
  await pick("A"); await proceed();
  await finishVisit();
  const home=await superviseAndReadChart();
  has(home.chart,/مراقبت|خانه/);
  assert.notEqual(home.chart,escalated.chart);

  await start("CH-28",6);
  await advance(9);
  const deferred=await pick("D");
  has(deferred.reply,/لغو|تماس|ویزیت|روان.?پزشک/);
  await proceed();
  const previous=await finishVisit(true);
  const sixth=await superviseAndReadChart();
  has(sixth.feedback,/ویزیت|روان.?پزشک/);
  has(sixth.chart,/انجام یا لغو ویزیت هنوز روشن نیست/);

  for(const seed of [0,1,2,4]){
    await start("CH-28",7,{seed,previous});
    const first=await pick("A");
    has(first.choice,/ویزیت|روان.?پزشک|نوبت/);
    if(seed===0) has(first.reply,/نرفت|نشد|نرفته/);
    await proceed();
    const second=await pick("A");
    if(seed===1)has(second.reply,/شروع نکرد|شروع نشده|هنوز نداد|هنوز.*مصرف/);
    await proceed();
    const third=await pick("A");
    if(seed===2)has(third.reply,/ندید|تغییر.*نکرد|تغییر.*نبود|فرقی|تغییری/);
    if(seed===4)has(third.reply,/عصر|غروب/);
  }

  const rozhan=[
    {number:3,seed:3,ref:"AD-06-S02-T11",prior:/سه موقعیت/,response:/سه موقعیت|هر سه/},
    {number:4,seed:1,ref:"AD-06-S03-T11",prior:/مدیر/,response:/مدیر|جلسه/},
    {number:7,seed:2,ref:"AD-06-S06-T09",prior:/دو خط|دو سطر|دو جمله/,response:/دو خط|دو سطر|دو جمله/}
  ];
  for(const scene of rozhan){
    const previous={homework:{status:"agreed",text:"قرار توافق‌شده در جلسهٔ پیش",ref:scene.ref},picks:{[scene.ref]:"A"}};
    await start("AD-06",scene.number,{seed:scene.seed,previous});
    const openings=await advance(2);
    if(scene.number===7)assert.notEqual(openings[0].spoken,openings[1].spoken,"Rozhan's arrival and agenda must have distinct dialogue.");
    const turn=await pick("D");
    has(turn.spoken,scene.prior);
    has(turn.reply,scene.response);
    if(scene.number===7)has(turn.choice,/اگر دوباره واگذار/);
    await b.call("Page.reload");
    await b.waitFor("!!document.querySelector('.scene-speech')");
    assert.equal(await mainSpeech(),turn.reply);
  }

  await start("CH-09",10);
  await advance(9);
  const mahan=await pick("A");
  has(mahan.spoken,/آخر جلسات هفتگی/);
  has(mahan.reply,/هنوز حواستون به ما هست/);
  assert.doesNotMatch(await words(".clinic-screen"),/clinical_release_allowed|Parental_Alliance|Child_Safety_Risk/);
  await shot("mahan-closing");
  assert.deepEqual(b.errors,[]);
  console.log("Panel, room, weekly supervision, chart and reload checked for conditional Sepehr, Rozhan and Mahan encounters.");
} finally { await b.close(); }
