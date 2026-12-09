import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";

const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const output=new URL("./",import.meta.url);
const b=await browser(output);
const results=[];
const buttonLabels=()=>b.evaluate("[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length && !e.disabled).map(e=>e.textContent.trim())");
const visitKey=(id,number)=>"ravanplus-campaign-review-v1:case-preview:"+id+":"+number+":258:adult:"+id;
async function runCase(id,number,gender,immediate){
  await b.evaluate("localStorage.setItem('ravanplus-phase-01-prototype',JSON.stringify({state:{avatarDraft:{gender:"+JSON.stringify(gender)+"}}}))");
  await b.call("Page.navigate",{url:origin+"/campaign/index.html?track=adult&preview=1&edition=258&case="+id+"&session="+number});
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  const goals=await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).map(e=>{e.click();return e.value})");
  await b.click("ورود به اتاق جلسه");
  await b.waitFor("!!document.querySelector('.choice-list button')");
  const state=()=>b.evaluate("JSON.parse(sessionStorage.getItem("+JSON.stringify(visitKey(id,number))+")).visits["+String(number-1)+"]");
  const room=await b.evaluate("(()=>{const photo=document.querySelector('.session-frame > img');const svg=document.querySelector('.session-frame .client-photo svg');return {photo:photo?.getAttribute('src'),crop:svg?.getAttribute('viewBox'),w:svg?.getBoundingClientRect().width,h:svg?.getBoundingClientRect().height,body:document.querySelector('.dialogue').textContent}})()");
  assert.ok(goals.every(g=>room.body.includes(g)));
  if(id==="AD-01")assert.ok(room.photo.includes("player-"+gender));
  if(id==="AD-02"){assert.equal(room.crop,"0 0 630 512");assert.ok(room.h>100 && room.w>100);}
  const picks=[];
  for(let turn=0;turn<30;turn++){
    await b.waitFor("!!document.querySelector('.choice-list button')");
    const selected=await b.evaluate("(()=>{const xs=[...document.querySelectorAll('.choice-list button')];const v=xs.find(x=>x.dataset.choiceId==="+JSON.stringify(turn===1 || turn===4?"B":"A")+") || xs[0];v.click();return {text:v.textContent.trim(),id:v.dataset.choiceId}})()");
    picks.push(selected);
    const repair=await b.evaluate("document.querySelector('.dialogue > button.choice')?.textContent");
    if(repair)await b.click(repair);
    const labels=await buttonLabels();
    if(labels.includes("رفتن به جمع‌بندی جلسه")){await b.click("رفتن به جمع‌بندی جلسه");break;}
    await b.click("خواندم، سؤال بعدی");
  }
  await b.waitFor("!!document.querySelector('.dialogue textarea[required]')");
  const submitted=await state();
  assert.equal(Object.keys(submitted.picks).length,picks.length);
  assert.equal(submitted.priorityLinks.length,2);
  assert.ok(submitted.priorityLinks.every(g=>Object.hasOwn(submitted.picks,g.turnId)));
  const expected=await b.evaluate("(async()=>{const m=await import('./model.mjs'),{prepareCampaignCase}=await import('./case-loader.mjs');const c=await prepareCampaignCase(await (await fetch('../campaign-data/adult/"+id+".json')).json());const v=JSON.parse(sessionStorage.getItem("+JSON.stringify(visitKey(id,number))+")).visits["+String(number-1)+"];const s=m.sessionForVisit(c.sessions["+String(number-1)+"],v);return m.selections(s,v).filter(m.needsReview).map(({turn,picked})=>({id:turn.id,choice:picked.id,text:picked.text,reply:picked.reply}));})()");
  assert.ok(expected.length>=2,"At least two distinct problematic choices must be played");
  await b.input(".dialogue textarea[required]","در بازبینی، پاسخ و واکنش همین دیدار را بررسی کردم.");
  await b.click(immediate?"ثبت جلسه و دیدار با دکتر شعبانی":"ثبت جلسه و بازگشت به تقویم");
  if(!immediate){await b.waitFor("!!document.querySelector('.therapist-office')");await b.click("مرور این هفته");}
  await b.waitFor("!!document.querySelector('.supervisor-review select')");
  const supPhoto=await b.evaluate("document.querySelector('.session-frame img')?.getAttribute('src')");
  assert.ok(supPhoto?.includes("player-"+gender));
  const alternatives=await b.evaluate("[...document.querySelector('.supervisor-review select').options].map(e=>e.textContent)");
  assert.equal(alternatives.length,picks.length);
  assert.equal(alternatives.filter(t=>t.includes('نیازمند مرور')).length,expected.length);
  for(let i=0;i<expected.length;i++){
    const row=expected[i];
    const screen=await b.evaluate("document.querySelector('.review-evidence').textContent");
    assert.ok(screen.includes(row.text),row.id+" actual choice");
    assert.ok(screen.includes(row.reply),row.id+" actual reaction");
    assert.ok(screen.includes("دلیل بازخورد این انتخاب") && (screen.includes("یک راه دیگر")||screen.includes("پاسخ جایگزین")),row.id+" rationale and alternative");
    const labels=await buttonLabels();
    const skip=labels.includes("رفتن به برنامهٔ این پرونده");
    assert.equal(skip,i===expected.length-1);
    await b.click(skip?"رفتن به برنامهٔ این پرونده":"انتخاب بعدی");
  }
  await b.waitFor("!!document.querySelector('.supervisor-review > label textarea')");
  if(id==="AD-02"){
    assert.match(await b.evaluate("document.querySelector('.supervisor-review').textContent"),/روایت آرش و تصمیم پایان دوره/);
    await b.evaluate("(async()=>{const image=document.querySelector('.session-frame img');await image.decode();await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));return image.naturalWidth;})()").then(width=>assert.ok(width>=1000));
    await new Promise(resolve=>setTimeout(resolve,350));
    const shot=await b.call("Page.captureScreenshot",{format:"jpeg",quality:65});
    await writeFile(new URL("arash-final-supervision.jpg",output),Buffer.from(shot.data,"base64"));
  }
  await b.input(".supervisor-review > label textarea","یادداشت اختصاصی سوپرویژن "+id);
  await b.click("ثبت مرور و بازگشت به تقویم");
  assert.ok((await state()).supervisionReviewed);
  assert.ok(expected.every(row=>submitted.picks[row.id]===row.choice));
  assert.ok((await state()).supervisionNote.includes(id));
  assert.equal(b.errors.length,0,b.errors.join("\n"));
  results.push({id,number,gender,turns:picks.length,supervision:immediate?"after-visit":"weekly",flaggedReviewed:expected.map(row=>row.id),linkedPriorities:goals.length,finalReview:id==="AD-02"});
}
try{
  await runCase("AD-01",1,"woman",true);
  await runCase("AD-02",8,"man",false);
  await writeFile(new URL("browser-ui-results.json",output),JSON.stringify({edition:258,isolatedPreview:true,priorVisitsSimulated:true,results},null,2)+"\n");
  console.log(JSON.stringify(results));
}finally{await b.close();}
