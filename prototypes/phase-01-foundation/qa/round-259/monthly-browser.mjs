import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const out=new URL("./",import.meta.url),b=await browser(out);
const tests=[];
async function seed(track,edition=259){
  // Seed only a fictional QA profile: week four is waiting for the last actual
  // decision review. No monthly decision, outcome or growth plan is seeded.
  const {calendar,makeVisit,emptyFile,playableTurn,sessionForVisit}=await import("/campaign/model.mjs");
  const {prepareCampaignCase}=await import("/campaign/case-loader.mjs");
  const index=await (await fetch("/campaign-data/index.json")).json();
  const admissions=await (await fetch("/campaign/admissions.json")).json();
  const cases=index.cases.filter(c=>c.trackId===track).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
  const all=calendar(cases,259), slots=all.filter(s=>s.week<=4),end=slots.at(-1),prefix="ravanplus-campaign-review-v1:month-boundary-qa:"+track+":";
  const put=(key,val)=>localStorage.setItem(prefix+key,JSON.stringify(val));
  localStorage.setItem("ravanplus-phase-01-prototype",JSON.stringify({state:{campaignProfileId:"month-boundary-qa",readinessCompleted:true,resumeDraft:{fullName:"بازبین"},avatarDraft:{gender:"woman"}}}));
  const cached={},files={};
  for(const slot of slots){
    const id=slot.caseId;
    if(!cached[id]){
      const src=await (await fetch("/campaign-data/"+cases.find(c=>c.id===id).path)).json();
      cached[id]=await prepareCampaignCase(src,name=>fetch("/campaign/"+name).then(r=>r.json()));
    }
    const file=files[id]??=emptyFile();
    const v=makeVisit(file.visits[slot.v-1],143);
    v.started=true;v.reviewVersion=edition;
    const s=sessionForVisit(cached[id].sessions[slot.v],v);
    for(const turn of s.turns){
      const played=playableTurn(turn,v);
      const pick=played.options.find(o=>o.quality==="optimal"&&!o.pendingClinicalReview) || played.options[0];
      v.picks[turn.id]=pick.id;(v.copy243??={})[turn.id]=true;
    }
    v.cursor=s.turns.length;v.complete=true;v.note="یادداشت ساختگی برای آزمون مرز ماه";
    v.supervisionReviewed=slot!==end;file.visits[slot.v]=v;put(id,file);
  }
  put("office",{expenses:[],monthlyStart:1});
  put("scheduleEdition",259);
  put("view",{screen:"learn",id:end.caseId,v:end.v});
  return {prefix,events:slots.length,next:all.find(s=>s.week>4),last:end};
}
const capture=async(expr)=>b.evaluate(expr);
const read=(name)=>b.evaluate("JSON.parse(localStorage.getItem("+JSON.stringify(name)+"))");
const visible=()=>capture("[...document.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length).map(b=>b.textContent)");
async function test(track){
  const data=await b.evaluate("("+seed.toString()+")("+JSON.stringify(track)+")");
  const address=origin+"/campaign/index.html?track="+track;
  await b.call("Page.navigate",{url:address});
  await b.waitFor("!!document.querySelector('.supervisor-review')");
  for(let i=0;i<50;i++){
    const buttons=await visible();
    if(buttons.includes("ثبت مرور و بازگشت به تقویم")){await b.click("ثبت مرور و بازگشت به تقویم");break;}
    const next=["رفتن به برنامهٔ این پرونده","انتخاب بعدی","برنامه و یادداشت پرونده","بازگشت به انتخاب مرور‌نشده"].find(x=>buttons.includes(x));
    assert.ok(next,"Weekly supervision advances from its real choices");await b.click(next);
  }
  await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='0'");
  assert.ok(!(await visible()).includes("مرور نمونه‌های همین ماه"));
  await b.input(".monthly-review textarea","در این ماه برگشتم به واکنشی که بعد از پاسخ من دیده شد.");
  await b.click("مرور نمونه‌های همین ماه");
  await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='1'");
  const evidence=await capture("document.querySelector('.monthly-review').textContent");
  assert.ok(evidence.includes("انتخاب تو") && evidence.includes("دفتر مالی همین ماه"));
  // Re-enter via normal calendar and attempt a future saved view; both routes
  // must preserve the draft and keep the following appointment unavailable.
  await b.click("میز درمانگر");
  await b.waitFor("!!document.querySelector('.monthly-gate')");
  await b.evaluate("localStorage.setItem("+JSON.stringify(data.prefix+"view")+",JSON.stringify("+JSON.stringify({screen:"dossier",id:data.next.caseId,v:data.next.v})+"))");
  await b.call("Page.reload");
  await b.waitFor("document.body.innerText.includes('این نوبت هنوز در تقویم باز نشده است') || !!document.querySelector('.monthly-gate')");
  if(!(await capture("!!document.querySelector('.monthly-gate')")))await b.click("میز درمانگر");
  await b.click("ورود به دیدار پایان ماه");
  await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='1'");
  await b.click("نتیجه و قرار بعدی");
  await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='2'");
  const scene=await capture("document.querySelector('.monthly-review h3')?.textContent");
  if(scene==="تمرین با دکتر شعبانی"){
    const choices=await capture("[...document.querySelectorAll('.monthly-review button.choice')].map(x=>x.textContent)");
    for(const choice of choices){await b.click(choice);if(!(await capture("!!document.querySelector('.monthly-review button.choice')")))break;}
  }
  const domain=(await visible()).find(x=>["شنیدن و مصاحبه","رابطه و اخلاق حرفه‌ای","برداشت و افتراق","برنامه و تداوم","ایمنی و کمک‌خواستن"].includes(x));
  assert.ok(domain);await b.click(domain);
  await b.waitFor("document.querySelectorAll('.monthly-review textarea').length===2");
  await b.input(".monthly-review label:last-of-type textarea","در نخستین سوپرویژن ماه بعد با یک نمونه از گفت‌وگو");
  await b.click("ثبت صورت‌جلسهٔ ماه");
  await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='3'");
  const office=await read(data.prefix+"office"),m=office.monthlyReviews[1];
  assert.ok(m.completed && m.plan.trim() && m.when.trim() && m.reflection.trim());
  assert.equal(m.bill.gross,100*data.events);
  await b.call("Page.reload");
  await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='3'");
  await b.click("بازگشت به تقویم و ادامهٔ مسیر");
  await b.waitFor("document.querySelector('.therapist-office')?.textContent.includes('تقویم هفته ۵')");
  assert.ok((await visible()).includes("مرور پرونده"));
  assert.ok(!(await capture("!!document.querySelector('.monthly-gate')")));
  assert.ok((await capture("document.querySelector('.therapist-office').textContent")).includes(m.plan));
  assert.equal(b.errors.length,0,b.errors.join("\n"));
  tests.push({track,lastWeekFourCase:data.last.caseId,syntheticPreviousVisits:data.events,weeklyReviewViaUI:true,monthlyStepsViaUI:4,persistedAcrossReload:true,futureEntryBlockedUntilSignoff:true,nextWeek:5,trialResult:m.result,carriedGrowthPlan:true});
}
async function checkOlderSave(state){
  const data=await b.evaluate("("+seed.toString()+")('adult',258)");
  const legacy=await b.evaluate("(async()=>{const prefix="+JSON.stringify(data.prefix)+",next="+JSON.stringify(data.next)+",mode="+JSON.stringify(state)+";const read=k=>JSON.parse(localStorage.getItem(prefix+k));const write=(k,x)=>localStorage.setItem(prefix+k,JSON.stringify(x));for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix+'AD-'))){const file=JSON.parse(localStorage.getItem(key));for(const v of Object.values(file.visits)){v.reviewVersion=258;v.supervisionReviewed=true;}localStorage.setItem(key,JSON.stringify(file));}write('office',{expenses:[]});const f=read(next.caseId);if(mode==='started'){const m=await import('/campaign/model.mjs'),{prepareCampaignCase}=await import('/campaign/case-loader.mjs');const c=await prepareCampaignCase(await (await fetch('/campaign-data/adult/'+next.caseId+'.json')).json());const v=m.makeVisit(f.visits[next.v-1],98);v.reviewVersion=258;v.started=true;const t=m.playableTurn(m.sessionForVisit(c.sessions[next.v],v).turns[0],v);v.picks[t.id]=t.options[0].id;f.visits[next.v]=v;write(next.caseId,f);write('view',{screen:'room',id:next.caseId,v:next.v});return v.picks;}write('view',{screen:'desk',tab:'calendar',calendarWeek:5});return null;})()");
  await b.call("Page.navigate",{url:origin+"/campaign/index.html?track=adult"});
  await b.waitFor("!!document.querySelector('.monthly-gate')");
  const restored=await read(data.prefix+"office");
  assert.equal(restored.monthlyStart,state==="started"?2:1);
  assert.equal(restored.monthlyReviews?.[1]?.completed,undefined,"No historical signoff was fabricated");
  await b.click("ورود به دیدار پایان ماه");await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='0'");
  await b.input(".monthly-review textarea","دارم تصمیم‌های دورهٔ آزمایشیِ همین پرونده را مرور می‌کنم.");
  await b.click("مرور نمونه‌های همین ماه");await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='1'");
  assert.ok(await capture("document.querySelector('.monthly-review').textContent.includes('انتخاب تو')"));
  if(legacy)assert.deepEqual((await read(data.prefix+data.next.caseId)).visits[data.next.v].picks,legacy);
  return {state,visibleProbationReview:true,priorPicksPreserved:true,actualMonthOneEvidence:true};
}
try{
  for(const track of ["couples","child","adult"]){await test(track);console.log(track+" month-one meeting and transition passed");}
  const migrations=[];
  for(const state of ["viewed","started"])migrations.push(await checkOlderSave(state));
  await writeFile(new URL("monthly-browser-results.json",out),JSON.stringify({edition:259,tests,migrations},null,2)+"\n");
  console.log(JSON.stringify(tests));
}finally{await b.close();}
