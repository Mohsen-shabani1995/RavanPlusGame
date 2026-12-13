// Run the actual campaign in a fresh Firefox profile. Only isolated AD-09
// previews are seeded. All answers and notes use the live UI controls.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {withFirefox} from "./firefox.mjs";

const baseline=process.argv.includes("--baseline");
const continuous=process.argv.includes("--continuous");
const origin=baseline?"http://127.0.0.1:5198":process.env.REVIEW_ORIGIN||"http://127.0.0.1:"+(continuous?"5197":"5199");
const prefix=n=>"ravanplus-campaign-review-v1:case-preview:AD-09:"+n+":268:adult:";
const url=n=>origin+"/campaign/index.html?track=adult&preview=1&edition=268&case=AD-09&session="+n+"&resume=0";
const access=browser=>(fn,...args)=>browser.page("("+fn.toString()+")(..."+JSON.stringify(args)+")");
const ready="document.querySelector('#app')?.getAttribute('aria-busy')==='false'";

async function playRoom(prefix,n,plan,mode,partial) {
  const q=selector=>document.querySelector(selector);
  const visit=()=>JSON.parse(sessionStorage.getItem(prefix+"AD-09")).visits[n-1];
  const tap=async button=>{
    if(!button || button.disabled)throw Error("No active control: "+q("#app").innerText.slice(-550));
    const old=q("#app").lastElementChild;
    button.click();
    for(let i=0;i<200;i++){
      if(old!==q("#app").lastElementChild && q("#app").getAttribute("aria-busy")==="false")return;
      await new Promise(resolve=>setTimeout(resolve,12));
    }
    throw Error("No navigation after "+button.textContent);
  };
  const speech=()=>q(".scene-speech")?.innerText;
  const button=text=>[...document.querySelectorAll("button")].find(b=>!b.disabled&&b.textContent.startsWith(text));
  const rows=partial?.rows||[];
  const interval=partial?.interval||[];
  while(!partial && !q(".choice-list") && interval.length<3){
    interval.push(speech());
    await tap(button("پاسخ به گزارش مراجع") || button("ادامه گفت‌وگو"));
  }
  if(partial){
    const row=rows.at(-1);
    const control=mode==="wait"?q(".handoff-wait"):q(".handoff-step");
    await tap(control);
    (row.steps??=[]).push({action:control.textContent,response:speech(),receipt:!!visit().kamranReceipt,informed:!!visit().kamranInformed});
    if(q(".handoff-step"))return {rows,interval,midpoint:visit()};
    await tap(button("خواندم، سؤال بعدی"));
  }
  for(let i=rows.length;i<20 && q(".choice-list");i++){
    const options=[...document.querySelectorAll(".choice-list button.choice")];
    const requested=plan[i]||"A";
    const pick=options.find(b=>b.dataset.choiceId===requested) || options.find(b=>b.dataset.choiceId==="review-"+("ABCD".indexOf(requested)%options.length));
    if(!pick)throw Error("Missing "+requested+" at "+i);
    const row={order:options.map(b=>b.dataset.choiceId),choice:pick.dataset.choiceId,
      text:pick.getAttribute("aria-label")||pick.textContent,prompt:speech()};
    if(pick.getAttribute("aria-pressed")!==null){pick.click();await tap(q(".confirm-choice"));}
    else await tap(pick);
    const saved=visit();
    row.turn=Object.keys(saved.picks).at(-1);
    if(saved.picks[row.turn]!==row.choice)throw Error("Choice was not saved "+row.turn);
    row.reply=speech();
    if(q(".handoff-step") && mode){
      rows.push(row);
      return {rows,interval,midpoint:saved};
    }
    for(let k=0;k<4;k++){
      const extra=q(".handoff-step")||q(".dialogue > button.choice");
      if(!extra)break;
      await tap(extra);
      (row.steps??=[]).push({action:extra.textContent,response:speech(),receipt:!!visit().kamranReceipt,informed:!!visit().kamranInformed});
    }
    rows.push(row);
    await tap(button("خواندم، سؤال بعدی")||button("رفتن به جمع‌بندی جلسه"));
  }
  const note=q(".dialogue > label.block textarea");
  if(!note)throw Error("Missing note "+q("#app").innerText.slice(-500));
  note.value="یادداشت آزمایشی ارزیاب برای دیدار "+n;
  note.dispatchEvent(new Event("input",{bubbles:true}));
  const summary=q(".dialogue").innerText;
  await tap(button("ثبت جلسه و"));
  return {interval,rows,summary,visit:visit()};
}
async function review(rows){
  const q=selector=>document.querySelector(selector);
  for(const [index,row] of rows.entries()){
    const selector=q(".supervisor-review select");
    if(!selector)throw Error("No supervision list "+q("#app").innerText.slice(0,450));
    const digits=String(index+1).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
    const opt=[...selector.options].find(o=>o.textContent.startsWith("بخش "+digits+" ·"));
    if(!opt)throw Error("No supervision item "+row.turn);
    selector.value=opt.value;
    selector.dispatchEvent(new Event("change"));
    for(let i=0;i<200 && selector.isConnected;i++)await new Promise(resolve=>setTimeout(resolve,10));
    const panel=q(".review-evidence")?.textContent||"";
    if(!panel.includes(row.text))throw Error("Review lost choice "+row.turn+"/"+row.choice+" "+panel.slice(0,360));
    row.supervision=q(".scene-speech").innerText;
  }
  return rows;
}
async function session(browser,n,seed,plan,prior,interval,mode){
  const ev=access(browser),k=prefix(n);
  await browser.navigate(url(n));
  await browser.until(ready);
  await ev(async (k,n,seed,prior,interval,baseline)=>{
    const {makeVisit}=await import("/campaign/model.mjs");
    const file={visits:{},journal:"",letterRead:true};
    if(n===2)file.visits[0]=prior?{...prior,supervisionReviewed:true}:{...makeVisit(null,0),complete:true,simulated:true,supervisionReviewed:true};
    const v={...makeVisit(file.visits[0],seed),reviewVersion:268,started:true,priorities:["مرور پرونده","گفت‌وگو"]};
    if(!baseline)v.kamranRevision=1;
    if(interval)v.interval=interval;
    file.visits[n-1]=v;
    sessionStorage.setItem(k+"AD-09",JSON.stringify(file));
    sessionStorage.setItem(k+"view",JSON.stringify({screen:"room",id:"AD-09",v:n-1}));
  },k,n,seed,prior,interval,baseline);
  async function screen(name){
    if(name)await ev((k,n,name)=>sessionStorage.setItem(k+"view",JSON.stringify({screen:name,id:"AD-09",v:n-1})),k,n,name);
    await browser.navigate(url(n));
    await browser.until(ready);
  }
  await screen();
  let stage=await ev(playRoom,k,n,plan,mode);
  const checkpoints=[];
  while(stage.midpoint){
    const before=stage.midpoint;
    assert.equal(before.kamranSent,true);
    assert.equal(!!before.kamranReceipt,checkpoints.length===1);
    assert.ok(!before.kamranInformed && !before.kamranAgreed);
    await screen();
    const reopened=await ev((k,n)=>JSON.parse(sessionStorage.getItem(k+"AD-09")).visits[n-1],k,n);
    assert.deepEqual(reopened,before);
    checkpoints.push(await browser.page("document.querySelector('.scene-speech').innerText"));
    stage=await ev(playRoom,k,n,plan,mode,stage);
  }
  if(mode)assert.equal(checkpoints.length,mode==="wait"?1:2);
  stage.checkpoints=checkpoints;
  assert.equal(stage.rows.length,n===1?15:11);
  assert.ok(stage.visit.complete);
  await screen("file");
  const saved=await ev((k,n)=>JSON.parse(sessionStorage.getItem(k+"AD-09")).visits[n-1],k,n);
  assert.deepEqual(saved,stage.visit);
  stage.chart=await browser.page("document.querySelector('.session-notes')?.innerText||''");
  assert.ok(stage.chart.includes("یادداشت بالینی"),"Missing saved chart");
  stage.outcome=await browser.page("document.querySelector('#app').innerText.split('پذیرش روان‌پلاس')[0].slice(0,1100)");
  await screen("learn");
  stage.rows=await ev(review,stage.rows);
  return stage;
}

function checkTransfer(stage,mode){
  const state=stage.visit.kamranRecord;
  const consent=stage.rows[5].choice==="A";
  const sent=consent && stage.rows[6].choice==="A";
  const confirmed=sent && mode!=="wait";
  assert.ok(state,"Missing saved transfer evidence");
  assert.deepEqual([state.consent,state.sent,state.accepted,state.informed,state.confirmed],
    [consent,sent,confirmed,confirmed,confirmed]);
  assert.equal(state.partnerContactAuthorized,false);
  assert.equal(state.assessmentEnded,true);
  assert.equal(state.treatmentOutcome,"unknown");
  assert.equal(Boolean(state.appointment),confirmed);
  assert.match(stage.outcome,/نتیجهٔ درمان نامعلوم است/);
  for(const text of [stage.outcome,stage.chart]){
    assert.ok(text.includes(confirmed?"پذیرش و زمان دیدار تأیید شد":"در انتظار"),text);
  }
  if(!confirmed){
    for(const text of [stage.rows[7].prompt,stage.rows[9].prompt,stage.chart,stage.outcome]){
      assert.doesNotMatch(text,/هفته[‌ٔ ]*(آینده|بعد).*?(همین ساعت|با دکتر شعبانی)|پذیرش و زمان دیدار تأیید شد|تا وقت هفته/);
    }
  }
}
function checkHistory(stage,prior,interval) {
  const opening=stage.rows[0].prompt,review=stage.rows[2];
  if(prior.homework.status==="none"){
    assert.doesNotMatch(opening,/قبل از (فرستادن )?پیام|مکث کردم|ثبت کردم/);
  }else if(interval==="barrier"){
    assert.match(opening,/فرصتی پیش نیومد/);
    assert.match(stage.chart,/فرصت امتحان کردن مکث پیش نیامد/);
  }else if(interval==="declined"){
    assert.match(opening,/ننویسم/);
  }else{
    assert.match(opening,/متوجه شدم/);
    assert.match(review.reply,/چیزی ننوشتم/);
    assert.match(stage.chart,/ثبت کتبی انجام نشد/);
  }
}
// Start at the first case dossier, with no prepared visit or storage writes.
// Follow the calendar and the actual first supervision to the next visit.
async function walkthrough(browser){
  const ev=access(browser);
  const click=async text=>{
    await browser.until(ready);
    await ev(label=>{
      const b=[...document.querySelectorAll("button")].find(x=>!x.disabled && x.textContent.startsWith(label));
      if(!b)throw Error(label+" missing: "+document.querySelector("#app").innerText.slice(-550));
      b.click();
    },text);
    await browser.until(ready);
  };
  const open=async()=>{
    await browser.until("!!document.querySelector('.checks input')");
    await browser.page("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(x=>x.click())");
    await click("ورود به اتاق جلسه");
  };
  await browser.navigate(url(1));
  await open();
  const first=await ev(playRoom,prefix(1),1,"AAAAAAAAAAABAAA");
  assert.equal(first.visit.homework.status,"none");
  assert.equal(first.visit.kamranRevision,1);
  if(await browser.page("!!document.querySelector('.week-supervision')"))await click("مرور این هفته");
  await browser.until("!!document.querySelector('.supervisor-review')");
  for(let i=0;i<20;i++){
    if(await browser.page("!!document.querySelector('.supervisor-review textarea')"))break;
    const label=await browser.page("document.querySelector('.supervisor-review button.quiet')?.textContent || document.querySelector('.supervisor-review button.primary')?.textContent");
    await click(label);
  }
  const guidance="یادداشت بازبینی انتقال از جلسه اول کامران";
  await ev(value=>{
    const area=document.querySelector(".supervisor-review > label.block textarea");
    area.value=value;
    area.dispatchEvent(new Event("input",{bubbles:true}));
  },guidance);
  await click("ثبت مرور و بازگشت به تقویم");
  await browser.navigate(url(1));
  await browser.until(ready);
  await click("مرور پرونده");
  const dossier=await browser.page("document.querySelector('.columns > .card').innerText");
  assert.ok(dossier.includes(guidance),dossier);
  await open();
  const second=await ev(playRoom,prefix(1),2,"AAAAAAC");
  assert.equal(second.visit.kamranRevision,1);
  assert.equal(second.visit.kamranRecord.confirmed,false);
  assert.equal(second.visit.kamranRecord.treatmentOutcome,"unknown");
  assert.equal(second.visit.priorAgreement,"");
  checkHistory(second,first.visit);
  await browser.navigate(url(1));
  await browser.until(ready);
  await click("بازخوانی جلسه");
  const chart=await browser.page("document.querySelector('.session-notes')?.innerText");
  assert.ok(chart?.includes("در انتظار"),chart);
  const stored=await ev(k=>JSON.parse(sessionStorage.getItem(k+"AD-09")),prefix(1));
  assert.equal(stored.visits[0].supervisionNote,guidance);
  assert.equal(stored.visits[0].supervisionReviewed,true);
  assert.deepEqual(stored.visits[1],second.visit);
  const receipt={browser:browser.capabilities.browserVersion,origin,entry:"AD-09/S01 dossier",seeded:false,
    firstSession:{choices:first.visit.picks,homework:first.visit.homework,supervisionNote:guidance},
    reopenedDossier:dossier,secondSession:{opening:second.rows[0].prompt,review:second.rows[2],record:second.visit.kamranRecord,chart}};
  await writeFile(new URL("continuous.json",import.meta.url),JSON.stringify(receipt,null,2)+"\n");
  console.log("S01 dossier through supervision and reopened S02 chart, no data injection: passed");
}
async function run(browser){
  if(continuous)return walkthrough(browser);
  const receipt={browser:browser.capabilities.browserVersion,origin,scenarios:[]};
  if(baseline){
    for(const [name,plan] of [["consentMissing","AAAAABA"],["responseMissing","AAAAAAC"]]){
      const result=await session(browser,2,20,plan);
      console.log(name,result.rows[7].prompt,result.rows[9].prompt,result.visit.homework);
      receipt.scenarios.push({name,...result});
    }
    const prior=await session(browser,1,20,"AAAAAAAAAAABAAD");
    const second=await session(browser,2,20,"",prior.visit);
    console.log("no agreement",prior.visit.homework,second.rows[0].prompt,second.rows[2].prompt,second.outcome);
    receipt.scenarios.push({name:"first",...prior},{name:"second",...second});
    await writeFile(new URL("baseline.json",import.meta.url),JSON.stringify(receipt,null,2)+"\n");
    return;
  }
  const options=new Map();
  async function pair(name,n,plan,prior,interval,mode){
    console.log("Checking",name);
    const run=async seed=>{
      const stage=await session(browser,n,seed,plan,prior,interval,mode);
      if(n===2)checkTransfer(stage,mode);
      if(prior)checkHistory(stage,prior,interval);
      return stage;
    };
    const first=await run(20),second=await run(21);
    assert.deepEqual({...first.visit,seed:0},{...second.visit,seed:0});
    for(const [i,row] of first.rows.entries()){
      const other=second.rows[i];
      assert.notDeepEqual(row.order,other.order,row.turn);
      assert.deepEqual({...row,order:null},{...other,order:null},row.turn);
      const id=row.turn+"/"+row.choice;
      assert.ok(row.supervision && row.reply,id);
      if(!options.has(id))options.set(id,{id,scenario:name,...row,secondOrder:other.order});
    }
    const {rows,visit,chart,outcome,checkpoints}=first;
    receipt.scenarios.push({name,interval:interval||null,picks:visit.picks,
      opening:rows[0].prompt,review:rows[2].reply,homework:visit.homework,checkpoints,record:visit.kamranRecord,
      chart,outcome,closingPrompt:rows.at(-1).prompt,closingReply:rows.at(-1).reply,
      ...(n===2?{handoff:rows[6],afterRequest:rows[7].prompt,beforeClose:rows[9].prompt,
        contactFeedback:rows[9].supervision}:{})});
    await writeFile(new URL("candidate.json",import.meta.url),JSON.stringify({...receipt,
      seeds:[20,21],options:[...options.values()].sort((a,b)=>a.id.localeCompare(b.id))},null,2)+"\n");
    return first.visit;
  }
  await pair("consentMissing",2,"AAAAABA");
  await pair("responseMissing",2,"AAAAAAC");
  await pair("awaitingReply",2,"AAAAAAA",null,null,"wait");
  await pair("confirmed",2,"AAAAAAAAADB",null,null,"confirm");
  const agreed=await pair("intakeAgreed",1,"A".repeat(15));
  assert.equal(agreed.homework.status,"agreed");
  const suggested=await pair("intakeSuggested",1,"B".repeat(15));
  assert.equal(suggested.homework.status,"none");
  await pair("noAgreement",2,"AAAAAAB",suggested);
  await pair("noOpportunity",2,"AAAAAAD",agreed,"barrier");
  await pair("pauseWithoutWriting",2,"AAAAAAA",agreed);
  await pair("declinedWriting",2,"AAAAABA",agreed,"declined");
  for(const letter of "CD")await pair("intake"+letter,1,letter.repeat(15));
  for(const letter of "BCD")await pair("followup"+letter,2,letter.repeat(11));
  assert.equal(options.size,99);
  for(const letter of "BC"){
    const file=await pair("firstCheck"+letter,1,"AAAAAAA"+letter);
    assert.doesNotMatch(file.clinicalEntries.join(" "),/گفت در این دیدار قصد آسیب/);
  }
  for(const letter of "CD")await pair("consentMissing"+letter,2,"AAAAA"+letter+"A");
  await pair("noAgreementNoOpportunity",2,"AAAAAAB",suggested,"barrier");
  console.log("Live paired choices",options.size,"scenarios",receipt.scenarios.length);
}
let child;
try{
  if(baseline||!process.env.REVIEW_ORIGIN){
    const cwd=baseline
      ? process.env.AD09_BASELINE_DIR||fileURLToPath(new URL("../../../../../adult-clinical-268/prototypes/phase-01-foundation/",import.meta.url))
      : fileURLToPath(new URL("../../",import.meta.url));
    child=spawn(process.execPath,["qa/pilot-267/serve.mjs",new URL(origin).port],{cwd,windowsHide:true,stdio:["ignore","pipe","inherit"]});
    await Promise.race([once(child.stdout,"data"),once(child,"exit").then(()=>{throw Error("Baseline host failed to start")})]);
  }
  await withFirefox(run);
}finally{if(child && child.exitCode===null)child.kill();}
