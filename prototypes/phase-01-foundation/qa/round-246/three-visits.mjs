import assert from "node:assert/strict";
import {browser} from "../round-234/cdp.mjs";
import {bahramChoices} from "../../public/campaign/025-bahram.mjs";
import {coupleChoices} from "../../public/campaign/025-hossein-mona.mjs";
import {taranomChoices} from "../../public/campaign/025-taranom.mjs";
import {bahramChoices026} from "../../public/campaign/026-bahram.mjs";
import {coupleChoices026} from "../../public/campaign/026-hossein-mona.mjs";
import {taranomChoices026} from "../../public/campaign/026-taranom.mjs";
import {bahramChoices027} from "../../public/campaign/027-bahram.mjs";
import {coupleChoices027} from "../../public/campaign/027-hossein-mona.mjs";
import {taranomChoices027} from "../../public/campaign/027-taranom.mjs";

const b=await browser(new URL("./",import.meta.url));
const origin=process.env.REVIEW_ORIGIN || "http://127.0.0.1:5174";
const labels=()=>b.evaluate("[...document.querySelectorAll('button')].filter(e=>!e.disabled&&e.getClientRects().length).map(e=>e.textContent.trim())");
const speech=()=>b.evaluate("[...document.querySelectorAll('.scene-speech p')].map(p=>p.textContent).join('\\n')");
async function enterRoom(){
  await b.waitFor("document.querySelectorAll('.checks input').length>=2");
  await b.evaluate("[...document.querySelectorAll('.checks input')].slice(0,2).forEach(e=>e.click())");
  await b.click("ورود به اتاق جلسه");
  await b.waitFor("!!document.querySelector('.dialogue')");
}
const cases=[
  {track:"adult", id:"AD-20", num:1, choices:{...bahramChoices,...bahramChoices026,...bahramChoices027},
    picks:["B","C","B","A","D","C","A","D","D","C","A","A","C","D","C"],
    agreement:"declined", nextOpening:["هفتهٔ پیش گفتم نمی‌خوام هر روز خوابم رو بنویسم"]},
  {track:"couples", id:"CP-14", num:7, choices:{...coupleChoices,...coupleChoices026,...coupleChoices027},
    picks:["B","C","B","C","D","A","C","D","B","D"],
    agreement:"none", nextOpening:["رفتیم خونه","دستش رو گرفتم","هنوزم می‌خوام بتونم دربارهٔ شب بیمارستان حرف بزنم"]},
  {track:"child", id:"CH-16", num:1, choices:{...taranomChoices,...taranomChoices026,...taranomChoices027},
    picks:["B","A","D","D","D","B","D","C","C","D"],
    agreement:"none", nextOpening:["مادر","۲٫۱","ترنم","دو بار","انرژی‌زا"]}
];
try{
  for(const {track,id,num,choices,picks,agreement,nextOpening} of cases){
    await b.call("Page.navigate",{url:origin+"/campaign/index.html?track="+track+"&preview=1&case="+id+"&session="+num});
    await enterRoom();
    if((await labels()).includes("پاسخ به گزارش مراجع"))await b.click("پاسخ به گزارش مراجع");
    if((await labels()).includes("ادامه گفت‌وگو"))await b.click("ادامه گفت‌وگو");
    const expected=[];
    for(let i=0;i<50;i++){
      await b.waitFor("!!document.querySelector('.choice-list button')");
      const letter=picks[i],turn=id+"-S"+String(num).padStart(2,"0")+"-T"+String(i+1).padStart(2,"0");
      assert.ok(letter,turn);
      const select=".choice-list [data-choice-id='"+letter+"']";
      const therapist=await b.evaluate("document.querySelector("+JSON.stringify(select)+").textContent.trim()");
      await b.click(therapist);
      const row=choices[turn]?.[letter];
      if(row){
        assert.equal(await speech(),row.reply,turn);
        assert.ok(!(await b.evaluate("document.querySelector('.dialogue').textContent")).includes(row.feedback));
        expected.push({row,therapist});
      }
      if(i===0 || i===5 || i===picks.length-1){
        await b.call("Page.reload");
        await b.waitFor("!!document.querySelector('.scene-speech p')");
        assert.equal(await speech(),row.reply);
      }
      if((await labels()).includes("رفتن به جمع‌بندی جلسه")){await b.click("رفتن به جمع‌بندی جلسه");break;}
      await b.click("خواندم، سؤال بعدی");
    }
    assert.equal(expected.length,picks.length);
    const agreementField=await b.evaluate("({value:document.querySelector('.dialogue select').value,locked:document.querySelector('.dialogue select').disabled})");
    assert.deepEqual(agreementField,{value:agreement,locked:true},id+" chart agreement");
    await b.input(".dialogue textarea","یادداشت بازبینی همین دیدار");
    await b.click("ثبت جلسه و بازگشت به تقویم");
    await b.waitFor("!!document.querySelector('.week-supervision')");
    await b.click("مرور این هفته");
    await b.waitFor("!!document.querySelector('.supervisor-review')");
    const seen=new Set();
    for(let i=0;i<60;i++){
      const actions=await labels();
      if(actions.includes("ثبت مرور و بازگشت به تقویم"))break;
      const text=await b.evaluate("document.querySelector('.review-evidence')?.textContent || ''");
      for(const {row,therapist} of expected)if(text.includes(row.reply)){
        assert.ok(text.includes(therapist) && text.includes(row.feedback) && text.includes(row.alternative),id);
        seen.add(row);
      }
      const next=actions.includes("انتخاب بعدی")?"انتخاب بعدی":"برنامه و یادداشت پرونده";
      await b.click(next);
    }
    assert.equal(seen.size,picks.length,"All reviewed choices should be available in supervision");
    await b.input(".supervisor-review > label textarea","یادداشت سوپرویژن برای همین پرونده");
    await b.click("ثبت مرور و بازگشت به تقویم");
    await b.waitFor("!!document.querySelector('.therapist-office')");
    const key="ravanplus-campaign-review-v1:case-preview:"+id+":"+num+":"+track+":"+id;
    const archived=await b.evaluate("JSON.parse(sessionStorage.getItem("+JSON.stringify(key)+")).visits["+(num-1)+"]");
    assert.ok(archived.complete && archived.supervisionReviewed && archived.note && archived.supervisionNote);
    assert.equal(archived.homework.status,agreement);
    for(const {row} of expected) assert.ok(archived.clinicalEntries.includes(row.chartEntry));

    // Stay inside the same preview and open the actual subsequent appointment.
    await b.click("مرور پرونده");
    await b.waitFor("!!document.querySelector('.checks')");
    assert.ok((await b.evaluate("document.querySelector('main').textContent")).includes(archived.supervisionNote));
    await enterRoom();
    await b.waitFor("!!document.querySelector('.choice-list button')");
    const opening=await speech();
    for(const fragment of nextOpening)assert.ok(opening.includes(fragment),id+" next opening: "+opening);
    if(id==="AD-20")assert.doesNotMatch(await b.evaluate("document.querySelector('.dialogue').textContent"),/۹[٫.]۳|۵[٫.]۱|۵۵\s*(?:٪|درصد)/);
    const nextTurn=id+"-S"+String(num+1).padStart(2,"0")+"-T01";
    const choice=await b.evaluate("document.querySelector('.choice-list [data-choice-id=A]').textContent.trim()");
    await b.click(choice);
    const persisted=await b.evaluate("JSON.parse(sessionStorage.getItem("+JSON.stringify(key)+")).visits["+num+"]");
    assert.ok(persisted.started && !persisted.simulated);
    assert.equal(persisted.picks[nextTurn],"A");
    if(id==="AD-20"){
      assert.equal(persisted.diaryReport248,"declined");
      assert.ok((await speech()).includes("کارگاه"));
    }else if(id==="CP-14")assert.equal(persisted.priorCoupleClosing027,"D");
    else assert.ok((await speech()).includes("انرژی‌زا"));
  }
  assert.deepEqual(b.errors,[]);
  console.log("Three completed appointments: 35 selected responses, archived chart entries and alternatives in weekly supervision, 9 reloads, and 3 subsequent appointments reached and played in the same previews.");
}finally{await b.close();}
