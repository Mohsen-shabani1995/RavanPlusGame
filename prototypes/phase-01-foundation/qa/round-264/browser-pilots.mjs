import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";

// Run the common welcome-to-office walkthrough separately with
// node qa/round-241/onboarding.mjs --game-from-start.
// Here the normal calendar starts with simulated, completed earlier appointments.
const origin = process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const agenda = [
  {track:"adult", id:"AD-05", session:5, target:1, choice:"mahtab-start-with-scale", expected:6},
  {track:"child", id:"CH-05", session:6, target:1, choice:"helia-explore-bedtime", expected:6},
  {track:"couples", id:"CP-01", session:3, target:1, choice:"couple-focus-missed", expected:6},
  {track:"child", id:"CH-01", session:4, target:10, choice:"review-2", expected:3},
];
const buttonList = "[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.disabled).map(b=>b.textContent.trim())";
const options = "[...document.querySelectorAll('.choice-list [data-choice-id]')].map(b=>b.dataset.choiceId)";
const sessionEnd = "رفتن به جمع‌بندی جلسه";
const nextQuestion = "خواندم، سؤال بعدی";

async function seed({track,id,session,continueFromReviewed=false}) {
  const {calendar,emptyFile,currentReviewVersion}=await import("/campaign/model.mjs");
  if(currentReviewVersion!==264)throw Error("Unexpected runtime "+currentReviewVersion);
  const index=await (await fetch("/campaign-data/index.json")).json();
  const arrivals=await (await fetch("/campaign/admissions.json")).json();
  const cases=index.cases.filter(one=>one.trackId===track).map(one=>({...one,arrivalWeekInChapter:arrivals[one.id].arrivalWeekInChapter}));
  const slots=calendar(cases,264);
  const target=slots.findIndex(slot=>slot.caseId===id && slot.v===session-1);
  if(target<0 && continueFromReviewed)return null;
  if(target<0)throw Error("Missing appointment "+id+" "+session);
  const scope="pilot-264-"+id, key="ravanplus-campaign-review-v1:"+scope+":"+track+":";
  const files={};
  function load(cid){
    return continueFromReviewed && JSON.parse(localStorage.getItem(key+cid)) || emptyFile();
  }
  // Leave only the real test appointment and its supervision open this week.
  for(const s of slots.filter((s,i)=>i<target || (i>target && s.week===slots[target].week))){
    const file=files[s.caseId]??=load(s.caseId);
    file.letterRead=true;
    if(!file.visits[s.v]?.complete)file.visits[s.v]={complete:true,simulated:true,reviewVersion:264,supervisionReviewed:true,note:"سابقهٔ ساختگی آزمون",picks:{},priorities:[],homework:{}};
  }
  (files[id]??=load(id)).letterRead=true;
  if(files[id].visits[session-1]?.simulated)delete files[id].visits[session-1];
  const put=(tail,val)=>localStorage.setItem(key+tail,JSON.stringify(val));
  for(const [cid,file] of Object.entries(files))put(cid,file);
  const monthlyReviews={};
  for(let m=1;m<Math.ceil(slots[target].week/4);m++)monthlyReviews[m]={completed:true};
  put("office",{expenses:[],monthlyStart:1,monthlyReviews});
  put("scheduleEdition",264);
  put("view",{screen:"dossier",id,v:session-1});
  localStorage.setItem("ravanplus-phase-01-prototype",JSON.stringify({state:{campaignProfileId:scope,campaignTrack:track,readinessCompleted:true}}));
  return key+id;
}

async function run(plan){
  const b=await browser(new URL("./",import.meta.url));
  const {track,id,session,target,choice,expected}=plan;
  let stage="opening";
  const caught=[];
  try{
    const key=await b.evaluate("("+seed.toString()+")("+JSON.stringify(plan)+")");
    const visit=()=>b.evaluate("JSON.parse(localStorage.getItem("+JSON.stringify(key)+")).visits["+String(session-1)+"]");
    await b.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track});
    await b.waitFor("document.querySelectorAll('.checks input').length>=2");
    await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
    await b.call("Debugger.enable");
    b.ws.addEventListener("message",e=>{
      const event=JSON.parse(e.data);
      if(event.method==="Debugger.paused"){
        caught.push(event.params.data?.description??event.params.reason);
        void b.call("Debugger.resume").catch(()=>{});
      }
    });
    await b.call("Debugger.setPauseOnExceptions",{state:"all"});
    await b.click("ورود به اتاق جلسه");
    let captured=null;
    for(let turn=1;turn<=35;turn++){
      stage="question "+turn;
      for(let i=0;i<3 && !(await b.evaluate(options)).length;i++){
        const labels=await b.evaluate(buttonList);
        const action=labels.find(label=>["پاسخ به گزارش مراجع","ادامه گفت‌وگو"].includes(label));
        if(!action)break;
        await b.click(action);
      }
      await b.waitFor("document.querySelectorAll('.choice-list [data-choice-id]').length>0");
      const ids=await b.evaluate(options);
      const shown=await b.evaluate("document.querySelector('.scene-speech')?.innerText");
      const selected=turn===target?choice:[...ids].sort()[0];
      if(turn===target){
        assert.equal(ids.length,expected,JSON.stringify(ids));
        assert.ok(ids.includes(choice),JSON.stringify(ids));
        if(expected===6)assert.doesNotMatch(await b.evaluate("document.querySelector('.choice-list').textContent"),/در یادداشت بنویسم هفتهٔ گذشته/u);
        if(id==="CP-01")assert.doesNotMatch(shown??"",/۱۱|۱۴|یازده|چهارده/u);
      }
      await b.evaluate("document.querySelector("+JSON.stringify(".choice-list [data-choice-id="+JSON.stringify(selected)+"]")+").click()");
      await b.waitFor("!document.querySelector('.choice-list')");
      if(turn===target){
        const turnId=id+"-S"+String(session).padStart(2,"0")+"-T"+String(turn).padStart(2,"0");
        assert.equal((await visit()).picks[turnId],choice);
        const spoken=await b.evaluate("document.querySelector('.scene-speech')?.innerText");
        assert.ok(spoken?.trim().length>5);
        await b.call("Page.reload");
        await b.waitFor("!!document.querySelector('.dialogue')");
        assert.equal((await visit()).picks[turnId],choice);
        captured={turnId,options:ids.length,choice,persisted:true,spoken};
      }
      const repair=await b.evaluate("document.querySelector('.dialogue > button.choice')?.textContent");
      if(repair)await b.click(repair);
      const labels=await b.evaluate(buttonList);
      if(labels.includes(sessionEnd)){await b.click(sessionEnd);break;}
      assert.ok(labels.includes(nextQuestion),labels.join(" | "));
      await b.click(nextQuestion);
    }
    stage="chart";
    assert.ok(captured);
    await b.waitFor("!!document.querySelector('.dialogue textarea')");
    assert.equal(await b.evaluate("document.querySelector('.dialogue progress').value"),45);
    const note="در این نوبت گفتهٔ مراجع و پاسخ انتخابی را مرور کردم.";
    const openQuestion="دفعهٔ بعد، خود مراجع این گفت‌وگو را چطور به یاد می‌آورد؟";
    await b.input(".dialogue textarea",note);
    await b.evaluate("document.querySelectorAll('.dialogue > label.block textarea')[1].dataset.qa='open-question'");
    await b.input("[data-qa=open-question]",openQuestion);
    const save=(await b.evaluate(buttonList)).find(label=>label.startsWith("ثبت جلسه و"));
    assert.ok(save);await b.click(save);
    const saved=await visit();
    assert.equal(saved.complete,true);assert.equal(saved.note,note);assert.equal(saved.openQuestion264,openQuestion);
    assert.ok(saved.clinicalEntries?.length);
    stage="supervision";
    if(save.endsWith("تقویم")){
      await b.waitFor("!!document.querySelector('.week-supervision button.primary')");
      await b.click("مرور این هفته");
    }
    await b.waitFor("!!document.querySelector('.supervisor-review')");
    let finish;
    for(let i=0;i<36;i++){
      const labels=await b.evaluate(buttonList);
      finish=labels.find(s=>s.startsWith("ثبت مرور و "));
      if(finish)break;
      const step=["انتخاب بعدی","بازگشت به انتخاب مرور‌نشده","برنامه و یادداشت پرونده","رفتن به برنامهٔ این پرونده"].find(s=>labels.includes(s));
      assert.ok(step,labels.join(" | "));await b.click(step);
    }
    assert.ok(finish);
    if(id==="CH-01"){
      const outcome=await b.evaluate("document.querySelector('.supervisor-review').innerText");
      assert.ok(outcome.includes("تصمیم مریم و رایان دربارهٔ ادامه"));
      assert.ok(outcome.includes("برای خاتمه توافقی حاصل نشد"));
    }
    const focus=".supervisor-review > label.block select";
    const targetGoal=await b.evaluate("document.querySelector("+JSON.stringify(focus)+")?.querySelector("+JSON.stringify("option[value="+JSON.stringify(captured.turnId)+"]")+")?.textContent");
    assert.ok(targetGoal,"Missing focus for "+captured.turnId);
    await b.input(focus,captured.turnId);
    const supervision="در پیگیری بعدی به همین تصمیم جلسه برمی‌گردم.";
    await b.input(".supervisor-review > label.block textarea",supervision);
    await b.click(finish);
    const reviewed=await visit();
    assert.equal(reviewed.supervisionReviewed,true);
    assert.equal(reviewed.supervisionNote,supervision);
    assert.equal(reviewed.supervisionFocus264?.choiceId,choice);
    assert.equal(reviewed.supervisionFocus264?.goal,targetGoal);
    stage="next preparation";
    const nextPlan={...plan,session:session+1,continueFromReviewed:true};
    const nextKey=await b.evaluate("("+seed.toString()+")("+JSON.stringify(nextPlan)+")");
    if(nextKey){
      await b.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track});
      await b.waitFor("document.querySelectorAll('.checks input').length>=2");
      const preparation=await b.evaluate("document.body.textContent");
      assert.ok(preparation.includes(supervision));
      assert.ok(preparation.includes(targetGoal));
      assert.ok(preparation.includes(openQuestion));
    }
    assert.deepEqual(b.errors,[]);
    return {track,id,session,...captured,decisions:Object.keys(saved.picks).length,chartEntries:saved.clinicalEntries.length,afterSave:save,minutes:45,openQuestionSaved:true,supervisionFocusSaved:reviewed.supervisionFocus264.choiceId,nextPreparationShown:!!nextKey,uncaughtErrors:b.errors.length};
  }catch(error){
    console.error(id,stage,await b.evaluate(buttonList),caught.slice(-3),await b.evaluate("document.body.innerText.slice(-950)"));
    throw error;
  }finally{await b.close();}
}
const filter=process.argv.slice(2).find(arg=>!arg.startsWith("--"));
const results=await Promise.allSettled(agenda.filter(x=>!filter||x.id===filter).map(run));
for(const r of results)if(r.status==="rejected")console.error(r.reason);
if(results.some(r=>r.status==="rejected"))process.exitCode=1;
else {
  const cases=results.map(r=>r.value);
  console.log(JSON.stringify(cases));
  if(process.argv.includes("--report")&&!filter){
    const report={edition:264,origin,testedAt:new Date().toISOString(),fixture:"Normal case-room, calendar and supervision UI in isolated Chromium contexts. Unplayed surrounding appointments were simulated. This is not clinical validation.",cases};
    await writeFile(new URL("../../../../docs/content-revision/round-264/browser-evidence.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
  }
}
