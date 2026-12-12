import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";
const dir=new URL("./",import.meta.url);
const get=async f=>JSON.parse(await readFile(new URL(f,dir),"utf8"));
const obs=await get("couples-live.json"),expected=await get("couples-spec.json");
const origin=process.env.REVIEW_ORIGIN||"http://127.0.0.1:5187";
process.env.REVIEW_ORIGIN=origin;
const receipts=[];
for(const row of obs){
  if(row.error)continue;
  for(const sample of [row.first,row.second]){
    const st=sample.caseRecord;
    if(row.turn.startsWith("CP-25")){
      assert.equal(st.request,"requested");assert.equal(st.report,"recorded_for_supervisor");
      assert.equal(st.reporter,"سپیده");assert.equal(st.acceptedByRecipient,null);assert.equal(st.receiptConfirmed,null);
      assert.equal(st.familyConsentToReferral,null);assert.deepEqual(st.assessedChildren,{sara:null,parsa:null});
      assert.ok(sample.chartEntries.some(x=>x.includes("پیگیری تا اعلام دریافت و پذیرش مسئولیت با درمانگر")));
    }
    if(/^CP-(28|32)-/.test(row.turn)){
      assert.equal(st.safeContact,null);assert.equal(st.informationReleaseConsent,null);
      assert.equal(st.appointmentConfirmed,null);assert.deepEqual(st.actions,[]);
    }
  }
}
for(const [id,turn,option] of [["CP-28","CP-28-S01-T10","A"],["CP-32","CP-32-S01-T10","B"]]){
  const completed=obs.find(row=>row.turn===turn&&row.option===option);
  assert.ok(completed?.sameStartExceptSeed);
  const b=await browser(dir);
  try{
    const prefix="ravanplus-campaign-review-v1:case-preview:"+id+":2:267:couples:";
    const url=origin+"/campaign/index.html?track=couples&preview=1&edition=267&case="+id+"&session=2";
    for(const v of [completed.first,completed.second]){
      const file={letterRead:true,visits:{0:{complete:true,supervisionReviewed:true,reviewVersion:267,picks:{[turn]:option},pilotDisposition267:v.caseRecord,clinicalEntries:v.chartEntries}}};
      await b.evaluate("sessionStorage.setItem("+JSON.stringify(prefix+id)+","+JSON.stringify(JSON.stringify(file))+")");
      await b.call("Page.navigate",{url});
      for(let i=0;i<2;i++){
        await b.waitFor("document.querySelector('#app')?.getAttribute('aria-busy')==='false'");
        const text=await b.evaluate("document.querySelector('#app').innerText");
        assert.ok(text.includes("روش هماهنگی و وقت بعد تأیید نشده است"));
        assert.equal(await b.evaluate("document.querySelectorAll('.choice-list,.checks,.booking-row').length"),0);
        assert.deepEqual(await b.evaluate("JSON.parse(sessionStorage.getItem("+JSON.stringify(prefix+id)+"))"),file);
        if(i===0)await b.call("Page.reload");
      }
      receipts.push({id,source:turn+"/"+option,seed:v.seed,actualSaveRecord:v.caseRecord,roomHeld:true,reloadHeld:true,noNewBooking:true});
    }
    assert.deepEqual(b.errors,[]);
  }finally{await b.close()}
}
const verified=obs.filter(x=>!x.error).length;
await writeFile(new URL("couples-record-results.json",dir),JSON.stringify({expectedBranches:expected.length,liveVerified:verified,receipts},null,2)+"\n");
console.log(verified+" live rows, "+receipts.length+" independent receipt and reload checks");
