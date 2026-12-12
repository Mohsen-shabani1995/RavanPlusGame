// Check the real multi-case calendar and the direct URL against a documented preceding visit.
import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {browser} from "../round-234/cdp.mjs";
const base=new URL("./",import.meta.url),origin=process.env.REVIEW_ORIGIN||"http://127.0.0.1:5190";
process.env.REVIEW_ORIGIN=origin;
const b=await browser(base,{startPath:"/campaign/index.html",readySelector:".campaign-arrival",timeoutMs:90000,skipMedia:true});
const rows=JSON.parse(await readFile(new URL("course-live.json",base)));
const output=[];
const settled="document.querySelector('#app')?.getAttribute('aria-busy')==='false'";
try{
  for(const [id,last,opt] of [["CP-29",1,"B"],["CP-30",6,"review-2"]]){
    const record=rows.find(x=>x.turn===id+"-S"+String(last).padStart(2,"0")+"-T10" && x.option===opt)?.first?.caseRecord;
    assert.ok(record?.visitEnded,"No observed preceding visit "+id);
    const prepare=async(id,last,record)=>{
      const {calendar,emptyFile}=await import("/campaign/model.mjs");
      const get=async u=>(await fetch(u)).json();
      const index=await get("/campaign-data/index.json"),admit=await get("/campaign/admissions.json");
      const all=index.cases.filter(c=>c.trackId==="couples").map(c=>({...c,arrivalWeekInChapter:admit[c.id].arrivalWeekInChapter}));
      const slots=calendar(all,267),wk=slots.find(s=>s.caseId===id&&s.v===last).week,scope="course-gate-fixture-"+id;
      const prefix="ravanplus-campaign-review-v1:"+scope+":couples:";
      const put=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v));
      localStorage.setItem("ravanplus-phase-01-prototype",JSON.stringify({state:{campaignProfileId:scope,readinessCompleted:true}}));
      let source;
      for(const c of all){
        const file=emptyFile();file.letterRead=true;
        for(const s of slots.filter(s=>s.caseId===c.id&&s.week<wk)){
          file.visits[s.v]={reviewVersion:267,complete:true,supervisionReviewed:true,simulated:true,priorities:[],homework:{},picks:{}};
        }
        if(c.id===id){
          Object.assign(file.visits[last-1],{simulated:false,pilotDisposition267:record,picks:Object.fromEntries(record.sources.map(s=>[s.turn,s.option]))});source=file;
        }
        put(c.id,file);
      }
      put("scheduleEdition",267);put("office",{expenses:[],monthlyStart:1,monthlyReviews:Object.fromEntries(Array.from({length:Math.floor((wk-1)/4)},(_,i)=>[i+1,{completed:true}]))});
      put("view",{screen:"desk",tab:"calendar",calendarWeek:wk});
      const key="ravanplus-campaign-review-v1:case-preview:"+id+":"+(last+1)+":267:couples:";
      sessionStorage.setItem(key+id,JSON.stringify(source));
      return {title:all.find(c=>c.id===id).title,prefix,wk};
    };
    const info=await b.evaluate("("+prepare.toString()+")("+[id,last,record].map(JSON.stringify).join(",")+")");
    await b.call("Page.navigate",{url:origin+"/campaign/index.html?track=couples&panel=calendar"});await b.waitFor(settled);
    for(let round=0;round<2;round++){
      const seen=await b.evaluate("({body:document.querySelector('#app').textContent,rows:[...document.querySelectorAll('.calendar-day .case-row')].map(e=>e.textContent),file:JSON.parse(localStorage.getItem("+JSON.stringify(info.prefix+id)+"))})");
      assert.ok(seen.body.includes("پیگیری پروندهٔ "+info.title),"Missing pending explanation "+id);
      assert.ok(!seen.rows.some(x=>x.includes(info.title)),"Held slot listed "+id);assert.equal(seen.file.visits[last],undefined);assert.equal(seen.file.appointments?.[last],undefined);
      if(!round){await b.call("Page.reload");await b.waitFor(settled)}
    }
    const url=origin+"/campaign/index.html?preview=1&edition=267&track=couples&case="+id+"&session="+(last+1);
    await b.call("Page.navigate",{url});await b.waitFor(settled);
    for(let round=0;round<2;round++){
      assert.match(await b.evaluate("document.querySelector('#app').innerText"),/این نوبت در دسترس نیست/);
      if(!round){await b.call("Page.reload");await b.waitFor(settled)}
    }
    output.push({case:id,afterVisit:last,calendarWeek:info.wk,pendingExplanationVisible:true,noSlotOrBooking:true,deepLinkWithPriorVisitBlocked:true,afterReload:true});
  }
  assert.deepEqual(b.errors,[]);
}finally{await b.close();await writeFile(new URL("course-next-live.json",base),JSON.stringify(output,null,2)+"\n")}
