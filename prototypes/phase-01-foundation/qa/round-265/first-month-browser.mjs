import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";

// A new isolated therapist begins with an empty clinical history. Only the
// earlier employment/onboarding is seeded here; round-241 exercises that UI.
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const edition=Number(process.env.PILOT_EDITION||265);
const output=new URL(edition===268?"../round-268/":"./",import.meta.url);
const nextQuestions=["خواندم، سؤال بعدی","رفتن به جمع‌بندی جلسه"];
async function play(track,count) {
  const b=await browser(output,{startPath:"/campaign/index.html",readySelector:".campaign-arrival",timeoutMs:90000,skipMedia:true});
  const scope="first-month-"+edition,prefix="ravanplus-campaign-review-v1:"+scope+":"+track+":";
  const get=k=>b.evaluate("JSON.parse(localStorage.getItem("+JSON.stringify(prefix+k)+"))");
  const buttons=()=>b.evaluate("[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&!e.disabled).map(e=>e.textContent.trim())");
  const has=selector=>b.evaluate("Boolean(document.querySelector("+JSON.stringify(selector)+"))");
  const clickSelector=selector=>b.evaluate("document.querySelector("+JSON.stringify(selector)+").click()");
  const results=[];
  let stage="start",messages=0,previewed=0,repairs=0;
  try{
    await b.evaluate("localStorage.setItem('ravanplus-phase-01-prototype',"+JSON.stringify(JSON.stringify({state:{campaignProfileId:scope,campaignTrack:track,readinessCompleted:true,resumeDraft:{fullName:"آزاده آزمون"}}}))+")");
    await b.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track});
    assert.equal(await b.evaluate("(async()=> (await import('/campaign/model.mjs')).currentReviewVersion)()"),edition);
    for(let appointment=0;appointment<count;appointment++){
      stage="desk "+appointment;
      await b.waitFor("!!document.querySelector('.therapist-office')");
      const msg=(await buttons()).find(s=>s.startsWith("پیام‌ها و نامه‌ها ("));
      if(msg){
        await b.click(msg);
        messages+=await b.evaluate("(()=>{const unread=[...document.querySelectorAll('details summary')].filter(s=>s.textContent.startsWith('تازه'));for(const s of unread)s.click();return unread.length;})()");
        await b.click("تقویم هفتگی");
      }
      await b.click("مرور پرونده");
      await b.waitFor("document.querySelectorAll('.checks input').length>=2");
      const view=await get("view"),label=view.id+"#"+(view.v+1);
      assert.ok(!results.find(r=>r.label===label));
      const goals=await b.evaluate("[...document.querySelectorAll('.checks label')].map(e=>e.textContent)");
      if(view.v===0){assert.match(goals.join(" "),/ارزیابی اولیه/);assert.doesNotMatch(goals.join(" "),/مادر|پدر|خاموش|تپش|قهوه|پزشک|کاش|سرپرست|پروندهٔ کاری/);}
      await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
      await b.click("ورود به اتاق جلسه");
      let turns=0;
      while(turns<60){
        stage=label+" "+(turns+1);
        await b.waitFor("document.querySelector('#app')?.getAttribute('aria-busy')!=='true' && !!document.querySelector('.dialogue')");
        if(!await has(".choice-list")){
          const pre=(await buttons()).find(s=>["پاسخ به گزارش مراجع","ادامه گفت‌وگو"].includes(s));
          if(pre){await b.click(pre);continue;}
          assert.ok(await has(".dialogue form") || await has(".dialogue > label.block textarea"),"Expected a decision or chart");break;
        }
        assert.ok((await b.evaluate("document.querySelector('.scene-speech')?.innerText"))?.trim().length);
        const first=await b.evaluate("(()=>{const all=[...document.querySelectorAll('.choice-list button')];const index=("+turns+"+1)%all.length;const o=all[index];if(o.hasAttribute('aria-pressed'))all[(index+1)%all.length].click();const answer=o.getAttribute('aria-label')??o.textContent;o.click();return answer;})()");
        if(await has(".confirm-choice")){
          assert.equal(await b.evaluate("document.querySelector('.choice-reading p').textContent"),first);
          assert.ok(!Object.keys((await get(view.id)).visits[view.v].picks).length || Object.keys((await get(view.id)).visits[view.v].picks).length===turns);
          await clickSelector(".confirm-choice");previewed++;
        }
        await b.waitFor("!document.querySelector('.choice-list')");
        assert.ok((await b.evaluate("document.querySelector('.scene-speech')?.innerText"))?.trim().length);
        if(await has(".dialogue > button.choice")){await clickSelector(".dialogue > button.choice");repairs++;}
        const move=(await buttons()).find(s=>nextQuestions.includes(s));assert.ok(move,(await buttons()).join(" | "));
        await b.click(move);turns++;
        if(move===nextQuestions[1])break;
      }
      assert.ok(turns>0 && turns<60);
      assert.equal(await b.evaluate("document.querySelector('.dialogue progress').value"),45);
      assert.doesNotMatch(await b.evaluate("document.querySelector('.dialogue').textContent"),/صورت‌حساب این دیدار|هزینهٔ ملزومات|سهم مرکز/);
      const note="یادداشت آزمون "+label;
      await b.input(".dialogue > label.block textarea",note);
      const save=(await buttons()).find(s=>s.startsWith("ثبت جلسه و"));assert.ok(save);await b.click(save);
      if(!await has(".supervisor-review")){
        const start=(await buttons()).find(s=>s.startsWith("ورود به سوپرویژن") || s==="مرور این هفته");assert.ok(start);await b.click(start);
      }
      await b.waitFor("!!document.querySelector('.supervisor-review')");
      let finish;
      for(let i=0;i<65;i++){
        const btns=await buttons(); finish=btns.find(s=>s.startsWith("ثبت مرور و "));
        if(finish)break;
        const next=["رفتن به برنامهٔ این پرونده","برنامه و یادداشت پرونده","انتخاب بعدی","بازگشت به انتخاب مرور‌نشده"].find(s=>btns.includes(s));assert.ok(next,btns.join(" | "));await b.click(next);
      }
      assert.ok(finish);
      const supervisorNote="پیگیری همین پرونده در سوپرویژن "+label;
      await b.input(".supervisor-review > label.block textarea",supervisorNote);
      await b.click(finish);
      const v=(await get(view.id)).visits[view.v];
      assert.ok(v.complete&&v.supervisionReviewed);assert.equal(v.note,note);assert.equal(v.supervisionNote,supervisorNote);
      assert.equal(Object.keys(v.picks).length,turns);
      results.push({label,turns,supervision:true});
      if(!appointment){
        stage="finance";await b.click("درآمد و هزینه");
        await b.evaluate("[...document.querySelectorAll('summary')].find(s=>s.textContent==='ویرایش هزینهٔ این دیدار').click()");
        await b.input("details[open] form input","۰");await b.click("ثبت مبلغ این دیدار");
        await b.waitFor("document.querySelector('[role=status]') && document.querySelector('.therapist-office').textContent.includes('خالص ۵۰')");
        await b.call("Page.reload");await b.waitFor("!!document.querySelector('.therapist-office')");
        assert.match(await b.evaluate("document.querySelector('.therapist-office').textContent"),/خالص ۵۰/);
        await b.click("تقویم هفتگی");
      }
    }
    stage="month signoff";
    if(!await has(".monthly-review"))await b.click("ورود به دیدار پایان ماه");
    await b.input(".monthly-review textarea","در چهار هفته پرونده‌ها را جدا مرور کردم.");
    await b.click("مرور نمونه‌های همین ماه");assert.match(await b.evaluate("document.querySelector('.monthly-review').textContent"),/انتخاب تو/);
    await b.click("نتیجه و قرار بعدی");
    for(const text of await b.evaluate("[...document.querySelectorAll('.monthly-review button.choice')].map(e=>e.textContent)")){
      if(!await has(".monthly-review button.choice"))break;
      await b.click(text);
    }
    await b.click("شنیدن و مصاحبه");
    await b.input(".monthly-review label:nth-last-of-type(2) textarea","در جلسهٔ بعد تجربهٔ خود مراجع را پیگیری کنم.");
    await b.input(".monthly-review label:last-of-type textarea","هنگام مرور هفتهٔ بعد");
    await b.click("ثبت صورت‌جلسهٔ ماه");
    await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='3'");
    assert.ok((await get("office")).monthlyReviews[1].completed);
    await b.call("Page.reload");await b.waitFor("document.querySelector('.monthly-review')?.dataset.step==='3'");
    await b.click("بازگشت به تقویم و ادامهٔ مسیر");
    assert.match(await b.evaluate("document.querySelector('.therapist-office').textContent"),/تقویم هفته ۵/);
    await b.click("درآمد و هزینه");
    await b.evaluate("(()=>{const el=document.querySelector('.therapist-office select');el.value='1';el.dispatchEvent(new Event('change'));})()");
    assert.doesNotMatch(await b.evaluate("document.querySelector('.therapist-office').textContent"),/ویرایش هزینهٔ این دیدار/);
    assert.deepEqual(b.errors,[]);
    const openings=[];
    if(edition===268 && track==="adult"){
      for(const [id,n] of Object.entries({"AD-01":5,"AD-02":4,"AD-03":3,"AD-04":2,"AD-05":2})){
        const file=await get(id);
        const prev=file.visits[n-2];
        assert.ok(prev.complete&&prev.supervisionReviewed);
        const key="ravanplus-campaign-review-v1:case-preview:"+id+":"+n+":"+edition+":adult:";
        await b.evaluate("sessionStorage.setItem("+JSON.stringify(key+id)+","+JSON.stringify(JSON.stringify(file))+")");
        await b.call("Page.navigate",{url:origin+"/campaign/index.html?preview=1&edition=268&track=adult&case="+id+"&session="+n});
        await b.waitFor("document.querySelectorAll('.checks input').length>=2");
        await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
        await b.click("ورود به اتاق جلسه");await b.waitFor("!!document.querySelector('.choice-list')");
        const captured=await b.evaluate("({prompt:document.querySelector('.scene-speech').innerText,options:[...document.querySelectorAll('.choice-list button.choice')].map(b=>b.getAttribute('aria-label')||b.textContent),visit:JSON.parse(sessionStorage.getItem("+JSON.stringify(key+id)+")).visits["+(n-1)+"]})");
        assert.ok(captured.prompt.trim()&&captured.options.length>1);assert.deepEqual(captured.visit.picks,{});
        openings.push({caseId:id,session:n,priorHomework:prev.homework,priorClinicalEntries:prev.clinicalEntries,...captured});
      }
    }
    return {track,reviewVersion:edition,messages,appointments:results,turns:results.reduce((sum,r)=>sum+r.turns,0),previewed,repairs,ledgerEditSurvivedReload:true,monthlyReviewSealed:true,week5Reached:true,openings};
  }catch(e){throw Error(track+" "+stage+" ("+results.length+" visits): "+e.message,{cause:e});}
  finally{await b.close();}
}

const size={adult:11,child:7,couples:6};
for(const track of process.argv.slice(2).length?process.argv.slice(2):Object.keys(size)){
  const report=await play(track,size[track]);
  await writeFile(new URL("browser-month-one-"+track+".json",output),JSON.stringify(report,null,2)+"\n");
  console.log(track,report.turns,"turns verified");
}
