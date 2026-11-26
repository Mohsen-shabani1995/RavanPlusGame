import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";

const b=await browser(new URL("./",import.meta.url));
try {
  const origin="http://127.0.0.1:5174";
  const directory=origin+"/campaign/review-255.html";
  await b.call("Page.navigate",{url:directory});
  await b.waitFor("document.querySelectorAll('section > details').length===85");
  const counts=await b.evaluate(`(()=>{const a=[...document.querySelectorAll('section > details > nav a')],desks=[...document.querySelectorAll('section > a')];return {cases:document.querySelectorAll('section > details').length,visits:a.length,unique:new Set(a.map(x=>x.href)).size,desks:desks.length,valid:[...a,...desks].every(x=>new URL(x.href).searchParams.get('edition')==='255'&&new URL(x.href).searchParams.get('preview')==='1')}})()`);
  assert.deepEqual(counts,{cases:85,visits:813,unique:813,desks:3,valid:true});
  for(const section of ["adult","child","couples"]){
    await b.evaluate(`document.querySelector('#${section} > a').click()`);
    await b.waitFor("!!document.querySelector('.therapist-office')");
    assert.equal(await b.evaluate("new URL(location.href).searchParams.get('track')"),section);
    await b.call("Page.navigate",{url:directory});
    await b.waitFor("!!document.querySelector('#adult > details')");
  }
  await b.evaluate("document.querySelector('#adult > details > summary').click()");
  await b.evaluate("document.querySelector('#adult > details > nav > a').click()");
  await b.waitFor("!!document.querySelector('.checks')");
  assert.equal(await b.evaluate("new URL(location.href).searchParams.get('case')"),"AD-01");
  await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(i=>i.click())");
  await b.click("ورود به اتاق جلسه");
  await b.waitFor("!!document.querySelector('.choice-list button')");
  // Dedicated late-game fixture, entirely confined to this isolated browser
  // context. Recorded future completions must not rewrite a historical report.
  const expected=await b.evaluate(`(async()=>{
    const m=await import('./model.mjs');
    const index=await (await fetch('../campaign-data/index.json')).json();
    const admissions=await (await fetch('./admissions.json')).json();
    const cases=index.cases.filter(c=>c.trackId==='adult').map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
    const slots=m.calendar(cases,255),prefix=m.PREFIX+':review-desk:255:adult:';
    for(const c of cases){
      const visits={};for(const s of slots.filter(s=>s.caseId===c.id))visits[s.v]={...m.makeVisit(null,1),complete:true,supervisionReviewed:true,simulated:true};
      sessionStorage.setItem(prefix+c.id,JSON.stringify({visits,letterRead:true}));
    }
    sessionStorage.setItem(prefix+'scheduleEdition','255');
    sessionStorage.setItem(prefix+'view',JSON.stringify({screen:'desk',tab:'chapters',report:1}));
    return [...new Set(slots.filter(s=>s.chapter===1 && slots.some(l=>l.caseId===s.caseId && l.chapter>1)).map(s=>cases.find(c=>c.id===s.caseId).title))];
  })()`);
  assert.ok(expected.length>0);
  await b.call("Page.navigate",{url:origin+"/campaign/index.html?preview=1&edition=255&track=adult"});
  await b.waitFor("!!document.querySelector('.chapter-review')");
  const historic=await b.evaluate("[...document.querySelectorAll('.chapter-review p')].find(p=>p.textContent.includes('در پایان این فصل'))?.textContent");
  for(const client of expected)assert.ok(historic?.includes(client),client+" should be present at the end of chapter one");
  assert.deepEqual(b.errors,[]);
  console.log(JSON.stringify({renderedDirectory:counts,openedDesks:3,playedDirectoryLink:"AD-01-S01",historicalReportChapter:1,historicalContinuations:expected,runtimeExceptions:b.errors.length}));
}finally{await b.close();}
