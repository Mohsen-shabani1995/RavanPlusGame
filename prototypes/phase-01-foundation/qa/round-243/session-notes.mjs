import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";

const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const b=await browser(new URL("./",import.meta.url));
try{
  for(const [track,id] of [["adult","AD-01"],["child","CH-01"],["couples","CP-01"]]){
    const key="ravanplus-campaign-review-v1:standalone-preview:"+track+":";
    await b.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track+"&preview=1"});
    await b.waitFor("document.querySelector('.therapist-office')");
    await b.evaluate(`localStorage.setItem('${key}view',JSON.stringify({screen:'dossier',id:'${id}',v:0}));location.reload()`);
    await b.waitFor("document.querySelectorAll('.checks input').length>=2");
    await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(i=>i.click())");
    await b.click("ورود به اتاق جلسه");
    await b.waitFor("document.querySelector('.choice-list button')");
    const opening=await b.evaluate("document.querySelector('.scene-speech').textContent");
    for(let i=0;i<2;i++){
      await b.evaluate("document.querySelector('.choice-list button').click()");
      await b.click("خواندم، سؤال بعدی");
    }
    const before=await b.evaluate(`localStorage.getItem('${key}${id}')`);
    await b.click("سؤال قبلی");
    await b.click("سؤال قبلی");
    assert.equal(await b.evaluate("document.querySelector('.scene-speech').textContent"),opening.replace("صحبت در اتاق","در اتاق درمان"));
    assert.equal(await b.evaluate("document.querySelectorAll('.choice-list').length"),0);
    await b.evaluate("location.reload()");
    await b.waitFor("document.querySelector('.dialogue')?.textContent.includes('مرور سؤال قبلی')");
    await b.click("سؤال بعدی");
    await b.click("بازگشت به ادامهٔ جلسه");
    await b.waitFor("document.querySelector('.choice-list')");
    assert.equal(await b.evaluate(`localStorage.getItem('${key}${id}')`),before);

    // Resume at the wrap-up of the first visit. Preserve real first answers and simulate the rest.
    await b.evaluate(`(async()=>{
      const m=await import('/campaign/model.mjs'), {applySceneCopy}=await import('/campaign/session-clock.mjs');
      const data=m.prepareCase(applySceneCopy(await(await fetch('/campaign-data/${track}/${id}.json')).json()));
      const file=JSON.parse(localStorage.getItem('${key}${id}')), visit=file.visits[0];
      for(const raw of data.sessions[0].turns){
        const turn=m.playableTurn(raw,visit);
        if(visit.picks[turn.id])continue;
        if(raw.preEdit243 || raw.closingHomework)(visit.copy243??={})[turn.id]=true;
        visit.picks[turn.id]=turn.options[0].id;
      }
      visit.cursor=data.sessions[0].turns.length;
      localStorage.setItem('${key}${id}',JSON.stringify(file));location.reload();
    })()`);
    await b.waitFor("document.querySelector('.book')");
    assert.ok(await b.evaluate("document.querySelector('.dialogue button.primary').disabled"));
    await b.input(".dialogue textarea","یادداشت جلسهٔ اول "+id);
    await b.click("ثبت جلسه و بازگشت به تقویم");
    await b.waitFor("document.querySelector('.therapist-office')");
    assert.equal(await b.evaluate(`JSON.parse(localStorage.getItem('${key}${id}')).visits[0].complete`),true);

    // Previously saved notes from two different weeks remain separated, editable and readable in the dossier.
    await b.evaluate(`(()=>{
      const file=JSON.parse(localStorage.getItem('${key}${id}'));
      file.visits[0].supervisionNote="سوپرویژن مخصوص هفتهٔ اول"; file.visits[0].growthNote="یادداشت رشد اول";
      file.visits[1]={...file.visits[0],note:"یادداشت جلسهٔ دوم",supervisionNote:"سوپرویژن دوم",growthNote:"رشد دوم"};
      localStorage.setItem('${key}${id}',JSON.stringify(file));
      localStorage.setItem('${key}view',JSON.stringify({screen:'file',id:'${id}',v:2}));location.reload();
    })()`);
    await b.waitFor("document.querySelectorAll('.note-history option').length===2");
    assert.equal(await b.evaluate("document.querySelector('.session-notes textarea').value"),"یادداشت جلسهٔ دوم");
    await b.input(".note-history select","0");
    assert.deepEqual(await b.evaluate("[...document.querySelectorAll('.session-notes textarea')].map(x=>x.value)"),
      ["یادداشت جلسهٔ اول "+id,"سوپرویژن مخصوص هفتهٔ اول","یادداشت رشد اول"]);
    await b.input(".session-notes textarea","یادداشت اول ویرایش‌شده");
    await b.input(".note-history select","1");
    assert.equal(await b.evaluate("document.querySelector('.session-notes textarea').value"),"یادداشت جلسهٔ دوم");
    await b.input(".note-history select","0");
    assert.equal(await b.evaluate("document.querySelector('.session-notes textarea').value"),"یادداشت اول ویرایش‌شده");
    assert.ok((await b.evaluate("document.querySelector('.session-notes').textContent")).includes("یادداشت جلسهٔ اول "+id));
  }
  assert.deepEqual(b.errors,[]);
  console.log("Previous questions, resuming, required notes and two-week chart history passed for adult, child and couples.");
}finally{await b.close();}
