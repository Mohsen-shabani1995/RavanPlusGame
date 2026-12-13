// Replays a published fixture, finishes its supervision in the UI, then carries
// that exact file into a separate, empty preview namespace for the next appointment.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile,writeFile} from "node:fs/promises";
import {browser} from "../../prototypes/phase-01-foundation/qa/round-234/cdp.mjs";
process.env.REVIEW_ORIGIN ||= "http://127.0.0.1:5194";
process.env.PILOT_EDITION="268";
const origin=process.env.REVIEW_ORIGIN;
const {branchTest}=await import("../../prototypes/phase-01-foundation/qa/pilot-267/branch-browser.mjs");
const local=new URL("./",import.meta.url);
const proof=new URL("../../prototypes/phase-01-foundation/qa/round-268/",import.meta.url);
const read=async file=>JSON.parse(await readFile(file,"utf8"));
const checksum=data=>createHash("sha256").update(JSON.stringify(data)).digest("hex");
const tasks=[
  ["niloufar","AD-01-S01-T16","A","توان تماس؛ یک خط پذیرفته","A"],
  ["niloufar","AD-01-S01-T15","C",null,"A"],
  ["arash-raha","AD-02-S02-T12","A","base","A"],
  ["arash-raha","AD-02-S02-T12","B","base","A"],
  ["arash-raha","AD-03-S01-T15","A","base","raha-ask-about-note"],
  ["arash-raha","AD-03-S01-T15","B","base","A"],
  ["arash-raha","AD-03-S01-T15","C","base","A"],
  ["kian-mahtab","AD-04-S01-T15","A",null,"review-0"],
  ["kian-mahtab","AD-04-S01-T15","B",null,"review-0"],
  ["kian-mahtab","AD-05-S01-T15","A",null,"A"],
  ["kian-mahtab","AD-05-S01-T15","B",null,"A"]
];
const prefix=(id,n)=>"ravanplus-campaign-review-v1:case-preview:"+id+":"+n+":268:adult:";
async function referenceRow(group,turn,pick,fixture){
  const file=new URL(group+"-live.json",proof);
  for(let retry=0;retry<150;retry++){
    let stored;
    try{stored=await read(file);}catch(e){if(!(e instanceof SyntaxError)&&e.code!=="ENOENT")throw e;}
    const match=stored?.find(x=>x.turn===turn&&x.option===pick&&x.fixture===fixture&&!x.error);
    if(match)return match;
    await new Promise(done=>setTimeout(done,2000));
  }
  throw Error("Completed reference row unavailable: "+turn+"/"+pick+" "+fixture);
}
async function capture(task){
  const [group,turn,pick,name,openingPick]=task;
  const n=Number(turn.slice(7,9)),id=turn.slice(0,5),key=turn+"/"+pick+" "+(name||"");
  const specs=await read(new URL(group+"-spec.json",group==="arash-raha"?local:proof));
  const spec=specs.find(x=>x.turn===turn&&x.option===pick&&(!name||x.name===name));
  assert.ok(spec,"Fixture missing: "+key);
  const match=await referenceRow(group,turn,pick,spec.name||"");
  const b=await browser(local,{startPath:"/campaign/index.html",readySelector:".campaign-arrival",timeoutMs:90000,skipMedia:true});
  const ev=(fn,...args)=>b.evaluate("("+fn.toString()+")("+args.map(JSON.stringify).join(",")+")");
  const settled="document.querySelector('#app')?.getAttribute('aria-busy')==='false'";
  const get=k=>ev(k=>JSON.parse(sessionStorage.getItem(k)),k);
  try{
    await b.call("Page.addScriptToEvaluateOnNewDocument",{source:"const original=Crypto.prototype.getRandomValues;Crypto.prototype.getRandomValues=function(a){if(a instanceof Uint32Array&&a.length===1){a[0]=217;return a}return original.call(this,a)}"});
    const replay=await branchTest(spec,b);
    for(const k of ["inputHash","chartEntries","homework","reaction","supervision","order"])assert.deepEqual(replay.second[k],match.second[k],key+" "+k);
    const oldPrefix=prefix(id,n);
    const note="برای بازخوانی روایت همین دیدار در جلسهٔ بعد.";
    // The review selector in the branch evidence may be on an optional row.
    // Use the normal controls to acknowledge every mandatory row and submit the plan.
    for(let i=0;i<90;i++){
      await b.waitFor(settled);
      const actions=await ev(()=>[...document.querySelectorAll(".supervisor-review button")].filter(x=>!x.disabled&&x.getClientRects().length).map(x=>x.textContent.trim()));
      const finish=actions.find(x=>x.startsWith("ثبت مرور و "));
      if(finish){
        await b.input(".supervisor-review > label.block textarea",note);
        await b.click(finish);break;
      }
      const next=["بازگشت به انتخاب مرور‌نشده","رفتن به برنامهٔ این پرونده","برنامه و یادداشت پرونده","انتخاب بعدی"].find(x=>actions.includes(x));
      assert.ok(next,key+" supervision controls: "+actions.join("|")); await b.click(next);
    }
    await b.waitFor("(JSON.parse(sessionStorage.getItem("+JSON.stringify(oldPrefix+id)+"))?.visits["+String(n-1)+"]?.supervisionReviewed===true)");
    const file=await get(oldPrefix+id),prior=file.visits[n-1];
    assert.equal(prior.picks[turn],pick);
    assert.ok(prior.complete&&prior.supervisionReviewed&&!prior.simulated);
    assert.equal(prior.supervisionNote,note);
    assert.deepEqual(prior.homework,replay.second.homework);
    assert.deepEqual(prior.clinicalEntries,replay.second.chartEntries);
    const nextPrefix=prefix(id,n+1),url=origin+"/campaign/index.html?"+new URLSearchParams({track:"adult",preview:"1",case:id,session:String(n+1),edition:"268",resume:"0"});
    assert.equal(file.visits[n],undefined,"next visit already drafted");
    // Only the real prior file and a navigation target are copied. The game
    // creates the next visit, evidence, flags and opening itself.
    await ev((k,id,n,file)=>{if(sessionStorage.getItem(k+id))throw Error("destination is not empty");sessionStorage.setItem(k+id,JSON.stringify(file));sessionStorage.setItem(k+"view",JSON.stringify({screen:"dossier",id,v:n}));},nextPrefix,id,n,file);
    await b.call("Page.navigate",{url});
    await b.waitFor(settled+"&&document.querySelectorAll('.checks input').length>=2");
    const priorHash=checksum(prior);
    assert.equal(checksum((await get(nextPrefix+id)).visits[n-1]),priorHash,"prior file mutated");
    const dossier=await ev(()=>document.querySelector("#app").innerText);
    assert.ok(dossier.includes(prior.note),"prior clinical note missing from dossier");
    assert.ok(dossier.includes(note),"prior supervision note missing from dossier");
    await ev(()=>[...document.querySelectorAll(".checks input")].slice(0,2).forEach(x=>x.click()));
    await b.click("ورود به اتاق جلسه");
    await b.waitFor(settled+"&&!!document.querySelector('.choice-list')");
    const opening=await ev(()=>({cue:document.querySelector(".scene-speech")?.innerText,choices:Object.fromEntries([...document.querySelectorAll(".choice-list .choice")].map(o=>[o.dataset.choiceId,o.getAttribute("aria-label")||o.innerText]))}));
    const hasNote=Object.hasOwn(opening.choices,"raha-ask-about-note");
    const selected=opening.choices[openingPick]?openingPick:(id==="AD-04"&&opening.choices.A?"A":null);
    assert.ok(selected,key+" opening missing: "+openingPick+" "+Object.keys(opening.choices));
    if(id==="AD-01"){assert.equal(/یادداشت|اگر شد/u.test(opening.choices.A),prior.picks["AD-01-S01-T15"]==="A");}
    if(id==="AD-02"){assert.equal(/لحظهٔ قبل از شروع/u.test(opening.choices.A),pick==="A");}
    if(id==="AD-03"){assert.equal(hasNote,pick==="A");assert.equal(prior.homework.status,pick==="C"?"declined":"agreed");}
    if(id==="AD-04"){assert.equal(prior.homework.status,pick==="A"?"agreed":"none");}
    if(id==="AD-05"){assert.match(opening.cue,pick==="A"?/سه روز/u:/یک هفته/u);assert.equal(prior.homework.status,"none");}
    await ev(k=>{const btn=[...document.querySelectorAll(".choice-list .choice")].find(x=>x.dataset.choiceId===k);btn.click();document.querySelector(".confirm-choice")?.click();},selected);
    await b.waitFor(settled+"&&!!document.querySelector('.dialogue .quote')");
    let nextFile=await get(nextPrefix+id);
    assert.equal(nextFile.visits[n].picks[id+"-S"+String(n+1).padStart(2,"0")+"-T01"],selected);
    const reaction=await ev(()=>document.querySelector(".scene-speech").innerText);
    assert.ok(reaction&&reaction!==opening.cue);
    await b.call("Page.navigate",{url:origin+"/campaign/index.html"});
    await b.waitFor("!!document.querySelector('.campaign-arrival')");
    await b.call("Page.navigate",{url});
    await b.waitFor(settled+"&&!!document.querySelector('.scene-speech')");
    assert.equal(await ev(()=>document.querySelector(".scene-speech").innerText),reaction);
    nextFile=await get(nextPrefix+id);
    assert.equal(checksum(nextFile.visits[n-1]),priorHash);
    assert.equal(nextFile.visits[n].cursor,0);assert.equal(Object.keys(nextFile.visits[n].picks).length,1);
    assert.deepEqual(b.errors,[]);
    return {turn,option:pick,fixture:spec.name||"",matchedBaseline:group+"-live.json",sourceInputHash:replay.second.inputHash,
      priorHash,priorVisit:prior,priorFileEntries:file.visits[n-1].clinicalEntries.length,
      clonedFileHash:checksum(file),nextVisit:n+1,priorNoteVisible:true,priorSupervisionNoteVisible:true,
      opening,selected,spoken:opening.choices[selected],reaction,afterReload:true,openingOnly:true,
      priorEvidence:nextFile.visits[n].priorEvidence||null};
  }finally{await b.close();}
}
const output=new URL("./transfer-live.json",import.meta.url);
const selected=process.argv[2]?tasks.filter(t=>t[1].startsWith(process.argv[2])):tasks;
let rows=[];try{rows=await read(output);}catch{}
let at=0,writing=Promise.resolve();
async function worker(){
  while(at<selected.length){
    const task=selected[at++];const key=r=>r.turn===task[1]&&r.option===task[2];
    if(rows.some(r=>key(r)&&r.afterReload)&&!process.env.PILOT_RERUN)continue;
    let row;
    try{row=await capture(task);}catch(e){row={turn:task[1],option:task[2],error:String(e.message)};}
    rows=rows.filter(r=>!key(r));rows.push(row);rows.sort((a,b)=>(a.turn+a.option).localeCompare(b.turn+b.option));
    const copy=JSON.stringify(rows,null,2)+"\n";writing=writing.then(()=>writeFile(output,copy));await writing;
    console.log(task[1]+"/"+task[2]+" "+(row.error||"PASS"));
  }
}
await Promise.all(Array.from({length:Math.min(Number(process.env.TRANSFER_WORKERS||2),selected.length)},worker));
assert.ok(selected.every(t=>rows.some(r=>r.turn===t[1]&&r.option===t[2]&&r.afterReload)),"Inspect transfer-live.json");
