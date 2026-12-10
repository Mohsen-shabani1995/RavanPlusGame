import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";

const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const out=new URL("./",import.meta.url);
const results=[];
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
const labels="[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.disabled).map(b=>b.textContent.trim())";
async function seed(track,final) {
  const {calendar,currentReviewVersion,emptyFile,makeVisit,playableTurn,sessionForVisit,trackLengths}=await import("/campaign/model.mjs");
  const {childDisclosure,scheduledAfterSafety}=await import("/campaign/cp25-safety-261.mjs");
  const {prepareCampaignCase}=await import("/campaign/case-loader.mjs");
  if(currentReviewVersion!==264)throw Error("Wrong runtime for 264 test");
  const read=p=>fetch(p).then(r=>r.json());
  const [index,admissions]=await Promise.all([read("/campaign-data/index.json"),read("/campaign/admissions.json")]);
  const cases=index.cases.filter(c=>c.trackId===track).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
  const scope="endings264-"+track+"-"+(final?"final":"first"),prefix="ravanplus-campaign-review-v1:"+scope+":"+track+":";
  const put=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v));
  const files={},planned=calendar(cases,264);
  if(final && track==="couples"){
    // The documented hold remains open; never seed later joint meetings as held.
    const f=files["CP-25"]=emptyFile(),v=makeVisit(null,40);
    v.started=true;v.reviewVersion=264;v.complete=true;v.supervisionReviewed=true;
    v.picks[childDisclosure]="A";v.picks["CP-25-S01-SAFETY"]="check-now";v.picks["CP-25-S01-HANDOFF"]="report";
    f.visits[0]=v;
  }
  const slots=scheduledAfterSafety(planned,files["CP-25"]);
  const previous=final?slots:slots.filter(s=>s.week<=4),last=previous.at(-1),month=Math.ceil(last.week/4);
  for (const slot of previous){
    const f=files[slot.caseId]??=emptyFile();
    if(!f.visits[slot.v]) f.visits[slot.v]={complete:true,simulated:true,supervisionReviewed:true,reviewVersion:264,picks:{},homework:{},note:"",priorities:[]};
    f.letterRead=true;
  }
  // Use a single finished fictional encounter for the report evidence, with
  // source valid picks. No final month decision, growth plan or report is seeded.
  const c=cases.find(c=>c.id===last.caseId);
  const source=await prepareCampaignCase(await read("/campaign-data/"+c.path),n=>read("/campaign/"+n));
  const v=makeVisit(null,19);
  v.started=true;v.reviewVersion=264;v.complete=true;v.supervisionReviewed=true;
  const active=sessionForVisit(source.sessions[last.v],v);
  for(const turn of active.turns){
    const played=playableTurn(turn,v),pick=played.options.find(o=>o.quality==="optimal" && !o.pendingClinicalReview) || played.options[0];
    if(pick)v.picks[turn.id]=pick.id;
  }
  v.cursor=active.turns.length;v.note="یادداشت نمونه برای بررسی نمایش گزارش";
  v.supervisionNote="مرور نمونهٔ انتخاب این دیدار با سوپروایزر";files[last.caseId].visits[last.v]=v;
  for(const [id,f] of Object.entries(files))put(id,f);
  const historic={};for(let i=1;i<month;i++)historic[i]={completed:true,step:3};
  put("office",{expenses:[],monthlyStart:1,monthlyReviews:historic});put("scheduleEdition",264);
  put("view",{screen:"desk",tab:"calendar"});
  localStorage.setItem("ravanplus-phase-01-prototype",JSON.stringify({state:{readinessCompleted:true,campaignProfileId:scope,campaignTrack:track,resumeDraft:{fullName:"بازبین مسیر"}}}));
  const next=slots.find(slot=>slot.week>last.week),title=next && cases.find(c=>c.id===next.caseId).title;
  return {prefix,lastWeek:last.week,month,chapter:trackLengths[track],previous:previous.length,finalId:last.caseId,finalSession:last.v+1,expectedNext:next && {id:next.caseId,v:next.v,week:next.week,title}};
}

async function run(track,final) {
  const b=await browser(out),path=track+(final?" final":" month-one");
  let stage="preparation";
  try{
    const fixture=await b.evaluate("("+seed.toString()+")("+JSON.stringify(track)+","+final+")");
    const {prefix,month,chapter}=fixture;
    const stored=k=>b.evaluate("JSON.parse(localStorage.getItem("+JSON.stringify(prefix+k)+"))");
    await b.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track});
    await b.waitFor("!!document.querySelector('.monthly-gate')");
    assert.equal((await stored("office")).monthlyReviews[month],undefined);
    stage="monthly review";
    await b.click("ورود به دیدار پایان ماه");
    await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='0'");
    await b.input(".monthly-review textarea","در این ماه پاسخ مراجع را پس از انتخاب خودم مرور کردم.");
    await b.click("مرور نمونه‌های همین ماه");
    await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='1'");
    assert.match(await b.evaluate("document.querySelector('.monthly-review').textContent"),/انتخاب تو/);
    await b.click("نتیجه و قرار بعدی");
    await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='2'");
    const exercise=await b.evaluate("[...document.querySelectorAll('.monthly-review button.choice')].map(e=>e.textContent)");
    for(const answer of exercise){
      await b.click(answer);
      if(!await b.evaluate("!!document.querySelector('.monthly-review button.choice')"))break;
    }
    const domain=(await b.evaluate(labels)).find(s=>["شنیدن و مصاحبه","رابطه و اخلاق حرفه‌ای","برداشت و افتراق","برنامه و تداوم","ایمنی و کمک‌خواستن"].includes(s));
    assert.ok(domain);await b.click(domain);
    const plan="در بازخوانی پرونده یک پاسخ واقعی از مراجع را کنار انتخابم بررسی می‌کنم.";
    await b.input(".monthly-review label:nth-last-of-type(2) textarea",plan);
    await b.input(".monthly-review label:last-of-type textarea","در بازخوانی بعدی با سوپروایزر");
    await b.click("ثبت صورت‌جلسهٔ ماه");
    await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='3'");
    const signed=(await stored("office")).monthlyReviews[month];assert.ok(signed.completed);assert.equal(signed.plan,plan);
    await b.call("Page.reload");
    await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='3'");
    stage=final?"final report and calendar":"next appointment";
    if(final){
      await b.click("بازگشت به کارنامه و پرونده‌ها");
      await b.waitFor("!!document.querySelector('.chapter-review textarea')");
      const report=await b.evaluate("document.querySelector('.chapter-review').textContent");
      assert.match(report,/کارنامهٔ مسیر/);assert.match(report,/انتخاب تو/);
      assert.match(report,/مرور نمونهٔ انتخاب این دیدار با سوپروایزر/);
      const growth="برای این مسیر، پاسخ ثبت‌شده را دوباره با سوپروایزر مرور می‌کنم.";
      await b.input(".chapter-review textarea",growth);
      assert.equal((await stored("office")).growth[chapter],growth);
      await b.click("بازگشت به تقویم");await b.waitFor("!!document.querySelector('.therapist-office')");
      assert.match(await b.evaluate("document.querySelector('.therapist-office').textContent"),/جلسه‌ها و سوپرویژن این مسیر به پایان رسیدند/);
      assert.ok(!(await b.evaluate(labels)).includes("مرور پرونده"));
      await b.click("باز کردن جمع‌بندی فصل "+fa(chapter));await b.waitFor("!!document.querySelector('.chapter-review textarea')");
      assert.equal(await b.evaluate("document.querySelector('.chapter-review textarea').value"),growth);
    }else{
      await b.click("بازگشت به تقویم و ادامهٔ مسیر");await b.waitFor("!!document.querySelector('.therapist-office')");
      assert.match(await b.evaluate("document.querySelector('.therapist-office').textContent"),/تقویم هفته ۵/);
      const next=fixture.expectedNext;assert.equal(next.week,5);
      const opened=await b.evaluate("(()=>{const row=[...document.querySelectorAll('.calendar-day .case-row')].find(r=>r.querySelector('h3')?.textContent==="+JSON.stringify(next.title)+");const button=row?.querySelector('button');if(button?.disabled || button?.textContent!=='مرور پرونده')return false;button.click();return true;})()");
      assert.ok(opened);await b.waitFor("!!document.querySelector('.checks')");
      const view=await stored("view");assert.equal(view.id,next.id);assert.equal(view.v,next.v);
    }
    assert.deepEqual(b.errors,[]);
    results.push({track,mode:final?"final":"month-one",chapter:final?chapter:1,month,weeklyHistorySeeded:fixture.previous,
      reviewEvidenceCase:fixture.finalId,reviewEvidenceSession:fixture.finalSession,monthlyStepsThroughUI:4,signoffSurvivedReload:true,
      ...(final?{reportOpenedFromSignoff:true,reportReopenedFromCalendar:true,growthNotePersisted:true,noFurtherAppointment:true}:{nextAppointment:fixture.expectedNext.id,nextSession:fixture.expectedNext.v+1,nextWeek:5})});
    console.log(path+" passed");
  }catch(error){throw Error(path+" at "+stage+": "+error.message,{cause:error});}
  finally{await b.close();}
}

for(const track of ["adult","child","couples"]) {
  await run(track,false);
  await run(track,true);
}
await writeFile(new URL("browser-track-endings-results.json",out),JSON.stringify({edition:264,fixtures:"Isolated fictional completed histories; monthly reviews, navigation and report edits through the UI.",runs:results},null,2)+"\n");
