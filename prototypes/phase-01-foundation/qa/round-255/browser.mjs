import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {browser} from "../round-234/cdp.mjs";

const origin="http://127.0.0.1:5174";
const edition=255;
const labels={next:"خواندم، سؤال بعدی",wrap:"رفتن به جمع‌بندی جلسه",save:"ثبت جلسه و بازگشت به تقویم",review:"مرور این هفته",plan:"برنامه و یادداشت پرونده",done:"ثبت مرور و بازگشت به تقویم"};
const fixtures=[
  {track:"adult",id:"AD-21",number:2,picks:{7:"C",11:"A"},focus:11,focusPart:"توافقی",agreed:"none",nextStatus:"none"},
  {track:"couples",id:"CP-19",number:6,picks:{8:"C"},focus:8,repair:"پزشک",nextStatus:null},
  {track:"child",id:"CH-16",number:1,picks:{10:"D"},focus:10,agreed:"none",nextStatus:null}
];
const b=await browser(new URL("./",import.meta.url));
const normalize=value=>value.replace(/[|\s]+/gu," ").trim();
const actions=()=>b.evaluate("[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&!e.disabled).map(e=>e.textContent.trim())");
const speech=()=>b.evaluate("[...document.querySelectorAll('.scene-speech p')].map(e=>e.textContent).join(' ')");
const gets=key=>b.evaluate("JSON.parse(sessionStorage.getItem("+JSON.stringify(key)+"))");
async function enter(){
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  assert.ok(!(await actions()).includes("ورود به اتاق جلسه"),"Preparation requires two distinct priorities");
  await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
  await b.click("ورود به اتاق جلسه");
  await b.waitFor("!!document.querySelector('.dialogue')");
  if((await actions()).includes("پاسخ به گزارش مراجع"))await b.click("پاسخ به گزارش مراجع");
  if((await actions()).includes("ادامه گفت‌وگو"))await b.click("ادامه گفت‌وگو");
}
async function screenEvidence(){
  await b.evaluate("document.fonts.ready");
  const box=await b.evaluate("(()=>{const p=document.querySelector('.scene-speech'),d=document.querySelector('.dialogue');return [p,d].map(e=>{const r=e.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height)}})})()");
  assert.ok(box.every(r=>r.w>100 && r.h>24),"Scene and dialogue visible");
  const {data}=await b.call("Page.captureScreenshot",{format:"jpeg",quality:45});
  return {scene:box[0],panel:box[1],frameSha256:createHash("sha256").update(Buffer.from(data,"base64")).digest("hex")};
}
const results=[];
try{
  for(const f of fixtures){
    const {track,id,number}=f,v=number-1,base=origin+"/campaign/index.html?track="+track+"&preview=1&edition=255&case="+id+"&session="+number;
    const key="ravanplus-campaign-review-v1:case-preview:"+id+":"+number+":255:"+track+":"+id;
    await b.call("Page.navigate",{url:base});
    await b.waitFor("!!document.querySelector('.checks')");
    assert.equal(await b.evaluate("import('./model.mjs').then(m=>m.currentReviewVersion)"),edition);
    const untouched=await b.evaluate("JSON.stringify({...localStorage})");
    const preexisting=(await gets(key)).visits;
    for(let i=0;i<v;i++)assert.equal(preexisting[i]?.simulated,true);
    await enter();
    const evidence=await screenEvidence();
    let focus,selected=0,repairCount=0;
    for(let n=1;n<60;n++){
      await b.waitFor("!!document.querySelector('.choice-list [data-choice-id]')");
      if(n===2){
        await b.click("سؤال قبلی");
        assert.ok((await actions()).includes("بازگشت به ادامهٔ جلسه"));
        assert.equal(await b.evaluate("document.querySelectorAll('.choice-list button').length"),0);
        await b.click("بازگشت به ادامهٔ جلسه");
      }
      const options=await b.evaluate("[...document.querySelectorAll('.choice-list [data-choice-id]')].map(o=>({id:o.dataset.choiceId,text:o.textContent.trim()}))");
      const chosen=options.find(o=>o.id===(f.picks[n] || "A")) || options[0];
      if(f.picks[n])assert.equal(chosen.id,f.picks[n]);
      await b.click(chosen.text);
      selected++;
      let reply=await speech();
      assert.ok(reply.trim().length>1,id+" / "+n+" missing reply");
      if(n===f.focus){
        focus={choice:chosen,reply};
        if(f.focusPart)assert.ok(chosen.text.includes(f.focusPart));
        assert.equal((await gets(key)).visits[v].reviewVersion,edition);
        await b.call("Page.reload");
        await b.waitFor("!!document.querySelector('.scene-speech p')");
        assert.equal(await speech(),reply);
      }
      const repair=await b.evaluate("document.querySelector('.dialogue > button.choice')?.textContent || ''");
      if(repair){
        if(n===f.focus && f.repair)assert.ok(repair.includes(f.repair));
        assert.ok(!(await actions()).some(t=>t===labels.next || t===labels.wrap),"Unheard correction cannot advance");
        assert.ok(!(await gets(key)).visits[v].repairs?.[id+"-S"+String(number).padStart(2,"0")+"-T"+String(n).padStart(2,"0")]);
        await b.click(repair);
        assert.notEqual(await speech(),reply);
        if(n===f.focus)focus.repair=repair;
        repairCount++;
      }
      const buttons=await actions();
      if(buttons.includes(labels.wrap)){await b.click(labels.wrap);break;}
      await b.click(labels.next);
    }
    if(f.repair)assert.ok(focus?.repair);
    await b.waitFor("!!document.querySelector('.dialogue textarea[required]')");
    assert.ok(!(await actions()).includes(labels.save),"Empty note prevents chart closure");
    const displayedAgreement=await b.evaluate("({value:document.querySelector('.dialogue select').value,locked:document.querySelector('.dialogue select').disabled})");
    if(f.agreed)assert.deepEqual(displayedAgreement,{value:f.agreed,locked:true});
    const note="مرور آزمایشی "+id+" ـ مشاهده همین دیدار",superNote="یادداشت سوپرویژن همین پرونده "+id,growth="یادداشت رشد همین بازبینی "+id;
    await b.input(".dialogue textarea[required]",note);
    await b.click(labels.save);
    await b.waitFor("!!document.querySelector('.week-supervision')");
    assert.ok((await gets(key)).visits[v].complete);
    assert.ok(!(await gets(key)).visits[v].supervisionReviewed);
    assert.ok(!(await actions()).includes("ورود به اتاق جلسه"),"Next appointment does not open on its own before supervision");
    await b.click(labels.review);
    await b.waitFor("!!document.querySelector('.supervisor-review')");
    let reviews=0,focusSeen=false;
    for(let i=0;i<70;i++){
      const buttons=await actions();
      if(buttons.includes(labels.done))break;
      const reviewed=await b.evaluate("document.querySelector('.review-evidence')?.textContent || ''");
      assert.ok(reviewed);
      if(normalize(reviewed).includes(normalize(focus.choice.text)) && normalize(reviewed).includes(normalize(focus.reply))){
        focusSeen=true;
        if(focus.repair)assert.ok(reviewed.includes(focus.repair));
      }
      reviews++;
      await b.click(buttons.includes("انتخاب بعدی")?"انتخاب بعدی":labels.plan);
    }
    assert.ok(focusSeen,id+" actual choice/reply in weekly supervision");
    assert.equal(reviews,selected,id+" reviewed entire actual visit");
    const noteCount=await b.evaluate("document.querySelectorAll('.supervisor-review > label textarea').length");
    assert.equal(noteCount,2);
    await b.input(".supervisor-review > label:nth-last-of-type(2) textarea",superNote);
    await b.input(".supervisor-review > label:last-of-type textarea",growth);
    await b.click(labels.done);
    await b.waitFor("!!document.querySelector('.therapist-office')");
    const chart=(await gets(key)).visits[v];
    assert.ok(chart.complete && !chart.simulated && chart.supervisionReviewed);
    assert.equal(chart.note,note);assert.equal(chart.supervisionNote,superNote);assert.equal(chart.growthNote,growth);
    assert.equal(chart.homework.status,displayedAgreement.value,"Submitted homework must match the displayed choice");
    if(f.repair)assert.ok(chart.clinicalEntries.some(s=>s.includes("دارو")));
    await b.click("مرور پرونده");
    await b.waitFor("!!document.querySelector('.checks')");
    assert.ok((await b.evaluate("document.querySelector('main').textContent")).includes(superNote));
    await enter();
    await b.waitFor("!!document.querySelector('.choice-list button')");
    const next=(await gets(key)).visits[number];
    if(f.nextStatus)assert.equal(next.adultExerciseReport,f.nextStatus);
    if(f.agreed==="none")assert.equal(next.priorEvidence,null);
    if(track==="adult")assert.match(await speech(),/قرار مشخصی/);
    if(track==="child"){
      const nextChoice=await b.evaluate("document.querySelector('[data-choice-id=B]').textContent.trim()");
      await b.click(nextChoice);
      const correction=await b.evaluate("document.querySelector('.dialogue > button.choice')?.textContent || ''");
      assert.match(correction,/سرزنش/);
      assert.ok(!(await actions()).includes(labels.next));
      await b.click(correction);
      assert.ok((await actions()).includes(labels.next));
    }
    assert.equal(await b.evaluate("JSON.stringify({...localStorage})"),untouched,"Preview must not write a main save");
    assert.equal(b.errors.length,0);
    results.push({track,case:id,session:number,turnsPlayed:selected,decisionsReviewed:reviews,correctionsHeard:repairCount,
      testedSelection:focus.choice.id,focusTurn:f.focus,agreement:chart.homework.status,
      chartNote:true,supervisionNote:true,growthNote:true,reloadKeptAnswer:true,previousQuestionReadOnly:true,
      nextVisitOpenedFromSamePreview:true,mainSaveUnmodified:true,screen:evidence});
    console.log(id+" visit, notes, weekly review and real continuation passed");
  }
  const dir=new URL("../../../../docs/content-revision/round-255/",import.meta.url);
  await mkdir(dir,{recursive:true});
  await writeFile(new URL("BROWSER.json",dir),JSON.stringify({edition,browser:"Isolated Chromium context; CDP 9234",origin,
    viewport:[1600,1000],tested:"Three complete targeted visits entered, chosen, saved and reviewed through the visible controls. Preview earlier visits were simulated.",
    runtimeExceptions:b.errors,results},null,2)+"\n");
}catch(error){
  console.error("Visible controls:",await actions().catch(()=>[]));
  console.error("Visible page:",(await b.evaluate("document.querySelector('main')?.innerText || ''").catch(()=>"")).slice(-1600));
  throw error;
}finally{await b.close();}
