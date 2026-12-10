import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";
import {calendar,makeVisit,prepareCase,playableTurn,trackLengths} from "../../public/campaign/model.mjs";

const json=async path=>JSON.parse(await readFile(new URL("../../public/"+path,import.meta.url),"utf8"));
const index=await json("campaign-data/index.json"), admissions=await json("campaign/admissions.json");
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
for(const [track,last] of Object.entries(trackLengths)){
  const b=await browser(new URL("./",import.meta.url));
  try{
    const cases=index.cases.filter(c=>c.trackId===track).map(c=>({...c,...admissions[c.id]})),slots=calendar(cases);
    const prefix="ravanplus-campaign-review-v1:standalone-preview:"+track+":";
    const address=origin+"/campaign/index.html?track="+track+"&preview=1";
    await b.call("Page.navigate",{url:address});
    await b.waitFor("!!document.querySelector('.therapist-office')");
    const storage={}, expected={};
    for(const c of cases){
      const data=prepareCase(await json("campaign-data/"+c.path)),file={visits:{},journal:""};
      for(const slot of slots.filter(s=>s.caseId===c.id)){
        const visit=makeVisit(file.visits[slot.v-1],10);
        const session=data.sessions[slot.v];
        visit.complete=true;visit.started=true;visit.supervisionReviewed=true;
        for(const raw of session.turns){
          const turn=playableTurn(raw,visit);
          const pick=turn.options.find(o=>o.quality==="harmful" || o.quality==="pitfall") || turn.options[0];
          if(pick){visit.picks[turn.id]=pick.id;if(!expected[slot.chapter])expected[slot.chapter]=pick.text;}
        }
        visit.supervisionNote="یادداشت نمونه برای آزمون فصل "+slot.chapter;
        file.visits[slot.v]=visit;
      }
      storage[prefix+c.id]=JSON.stringify(file);
    }
    // This fixture starts after the individual, weekly and monthly reviews.
    // The actual mandatory week-four transition is exercised in round-259.
    const months=[...new Set(slots.map(slot=>Math.ceil(slot.week/4)))];
    storage[prefix+"office"]=JSON.stringify({expenses:[],monthlyStart:1,monthlyReviews:Object.fromEntries(months.map(month=>[month,{
      completed:true,step:3,at:"2026-12-10T00:00:00Z",reflection:"خودارزیابی نمونه",priority:"interview",plan:"مرور یک نمونه",when:"در سوپرویژن بعد",
      result:month===1?"supported":null,graded:0,aligned:0
    }]))});
    await b.evaluate(`Object.entries(${JSON.stringify(storage)}).forEach(([k,v])=>localStorage.setItem(k,v))`);
    for(const chapter of [1,last]){
      await b.evaluate(`localStorage.setItem('${prefix}view',JSON.stringify({screen:'desk',tab:'chapters',report:${chapter}}))`);
      await b.call("Page.reload");
      await b.waitFor("!!document.querySelector('.chapter-review textarea')");
      const text=await b.evaluate("document.querySelector('.chapter-review').textContent");
      assert.match(text,/انتخاب تو/);assert.match(text,/یادداشت نمونه/);
      assert.ok(text.includes(chapter===1?"فصل بعد":"کارنامهٔ مسیر"));
      await b.input(".chapter-review textarea","هدف من برای پیگیری");
      assert.equal(await b.evaluate(`JSON.parse(localStorage.getItem('${prefix}office')).growth['${chapter}']`),"هدف من برای پیگیری");
    }
    assert.deepEqual(b.errors,[]);
    console.log(track,"chapter 1 evidence and final portfolio including spillover passed");
  }finally{await b.close();}
}
