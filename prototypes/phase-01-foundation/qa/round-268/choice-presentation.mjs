// The optional --browser check exercises native keyboard reading, switching and confirmation.
// Inspect one trace per calendar visit, with no asserted prior clinical history, then
// follow the explicit optimal choice (or the first available choice on ungraded turns).
// Full-script lengths are reported separately from the text initially displayed.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit, needsReview, ordered, playableTurn, sessionForVisit} from "../../public/campaign/model.mjs";
import {choicePreview265} from "../../public/campaign/preparation-265.mjs";
import {choicePreview268} from "../../public/campaign/choice-preview-268.mjs";
import {browser} from "../round-234/cdp.mjs";

const read=async path=>JSON.parse(await readFile(new URL("../../public/"+path,import.meta.url),"utf8"));
const scope={"AD-01":4,"AD-02":3,"AD-03":2,"AD-04":1,"AD-05":1};
const rows=[];
for(const [caseId,visits] of Object.entries(scope)) {
  const data=await prepareCampaignCase(await read("campaign-data/adult/"+caseId+".json"),name=>read("campaign/"+name));
  for(const session of data.sessions.slice(0,visits)) {
    const v={...makeVisit(null,17),reviewVersion:268};
    for(let i=0;;i++) {
      const src=sessionForVisit(session,v).turns[i];
      if(!src)break;
      const t=playableTurn(src,v), options=t.options, wordLengths=options.map(o=>o.text.trim().split(/\s+/u).length);
      const priorCutoff=choicePreview265(options);
      const cutoff=choicePreview268(options,268,caseId,data.sessions.indexOf(session));
      const shortest=Math.min(...wordLengths),longest=Math.max(...wordLengths);
      assert.equal(cutoff,longest===shortest?null:Math.min(8,shortest),t.id);
      const shown=wordLengths.map(length=>cutoff?Math.min(length,cutoff):length);
      assert.equal(new Set(shown).size,1,t.id+" initial tiles");
      assert.equal(choicePreview268(options,267,caseId,data.sessions.indexOf(session)),priorCutoff,t.id+" historical visit");
      const orders=Array.from({length:128},(_,seed)=>ordered(options,seed,t.id).map(o=>o.id));
      const originals=options.map(o=>o.id).sort();
      const optimal=options.filter(o=>o.quality==="optimal" && !o.pendingClinicalReview);
      const target=optimal.length===1?optimal[0]:null;
      const length=target?wordLengths[options.indexOf(target)]:null;
      const singleUnflagged=!!target && options.every(o=>o===target || needsReview({picked:o}) || o.pendingClinicalReview);
      const positions=target?[...new Set(orders.map(order=>order.indexOf(target.id)))]:[];
      const varying=orders.some(order=>order.join()!==orders[0].join());
      for(const order of orders)assert.deepEqual(order.slice().sort(),originals);
      assert.ok(options.length<2 || varying, t.id+" position frozen");
      rows.push({id:t.id,session:session.id,options:options.length,priorCutoff,cutoff,unique:!!target,singleUnflagged,positions,
        longest:!!target && length===longest && wordLengths.filter(n=>n===length).length===1,
        shortest:!!target && length===shortest && wordLengths.filter(n=>n===length).length===1});
      const pick=optimal[0] || options[0];
      v.picks[t.id]=pick.id;
      if(pick.repairLine)(v.repairs??={})[t.id]=pick.id;
      if(src.preEdit243||src.closingHomework)(v.copy243??={})[t.id]=true;
    }
  }
  const v={...makeVisit(null,17),reviewVersion:268};
  const nextSession=sessionForVisit(data.sessions[visits],v), next=playableTurn(nextSession.turns[0],v);
  assert.equal(choicePreview268(next.options,268,caseId,visits),choicePreview265(next.options),next.id+" next opening");
}
const scored=rows.filter(r=>r.unique && r.options>1);
const exposed=scored.filter(r=>r.longest && !r.cutoff);
const onlyUnflagged=scored.filter(r=>r.singleUnflagged);
const firstChoicePositions={};
for(const r of scored) {
  const label=r.positions.length+"/"+r.options;
  firstChoicePositions[label]=(firstChoicePositions[label]||0)+1;
}
const totals={sessions:new Set(rows.map(r=>r.session)).size,turns:rows.length,
  withMultipleChoices:rows.filter(r=>r.options>1).length,excerpted:rows.filter(r=>r.cutoff).length,
  previousExcerpted:rows.filter(r=>r.priorCutoff).length,previousVisibleLongestOptimal:scored.filter(r=>r.longest&&!r.priorCutoff).length,
  uniqueExplicitOptimal:scored.length,onlyUnflaggedChoice:onlyUnflagged.length,
  optimalIsUniqueLongest:scored.filter(r=>r.longest).length,optimalIsUniqueShortest:scored.filter(r=>r.shortest).length,
  longestOptimalEqualized:scored.filter(r=>r.longest&&r.cutoff).length,visibleLongestOptimal:exposed.length,
  visibleLongestOnlyUnflagged:onlyUnflagged.filter(r=>r.longest&&!r.cutoff).length,
  shortestOptimalEqualized:scored.filter(r=>r.shortest&&r.cutoff).length,
  fixedOptimalPosition:scored.filter(r=>r.positions.length===1).length,occupiedPositionsAcross128Seeds:firstChoicePositions,
  visibleLongestForReview:exposed.map(r=>r.id)};
assert.equal(totals.sessions,11);
assert.equal(totals.turns,147);
assert.equal(totals.visibleLongestOptimal,0);
console.log(JSON.stringify(totals,null,2));

if(process.argv.includes("--browser")) {
  const id="AD-01", n=0, turnId="AD-01-S01-T05";
  const prefix="ravanplus-campaign-review-v1:case-preview:AD-01:1:268:adult:";
  const b=await browser(new URL("./",import.meta.url),{startPath:"/campaign/index.html?track=adult&preview=1&case=AD-01&session=1&edition=268&resume=0",
    readySelector:"#app[aria-busy=false]",timeoutMs:90000,skipMedia:true});
  try {
    const setup=async ({prefix,id,n,turnId})=>{
      const model=await import("/campaign/model.mjs"),{prepareCampaignCase}=await import("/campaign/case-loader.mjs");
      const get=async path=>(await fetch(path)).json();
      const data=await prepareCampaignCase(await get("/campaign-data/adult/AD-01.json"),name=>get("/campaign/"+name));
      const file=JSON.parse(sessionStorage.getItem(prefix+id)),v={...model.makeVisit(null,17),reviewVersion:268,started:true,
        priorities:["مرور پرونده","گفت‌وگو"],intervalSeen:true,repairs:{},copy243:{}};
      const s=model.sessionForVisit(data.sessions[n],v);
      for(const [i,src] of s.turns.entries()) {
        if(src.id===turnId){v.cursor=i;break;}
        const t=model.playableTurn(src,v),o=t.options.find(x=>x.quality==="optimal")||t.options[0];
        v.picks[src.id]=o.id;
        if(o.repairLine)v.repairs[src.id]=o.id;
      }
      file.visits[n]=v;
      sessionStorage.setItem(prefix+id,JSON.stringify(file));
      sessionStorage.setItem(prefix+"view",JSON.stringify({screen:"room",id,v:n}));
      const t=model.playableTurn(s.turns[v.cursor],v);
      return Object.fromEntries(t.options.map(o=>[o.id,o.text]));
    };
    const full=await b.evaluate("("+setup.toString()+")("+JSON.stringify({prefix,id,n,turnId})+")");
    await b.call("Page.reload");
    await b.waitFor("!!document.querySelector('.choice-list.choice-previews')");
    const buttons=await b.evaluate(`Array.from(document.querySelectorAll('.choice-list button'),b=>({id:b.dataset.choiceId,
      text:b.querySelector('.choice-excerpt').textContent,suffix:b.querySelector('.choice-read').textContent,
      label:b.getAttribute('aria-label'),style:b.className}))`);
    assert.ok(buttons.length>1);
    assert.equal(new Set(buttons.map(b=>b.text.split(/\s+/u).length)).size,1);
    assert.equal(new Set(buttons.map(b=>b.suffix)).size,1);
    assert.equal(new Set(buttons.map(b=>b.style)).size,1);
    for(const button of buttons) assert.equal(button.label,full[button.id]);
    const saved="JSON.parse(sessionStorage.getItem("+JSON.stringify(prefix+id)+")).visits[0].picks";
    const readPick=()=>b.evaluate(saved+"["+JSON.stringify(turnId)+"] || null");
    const press=async (key,code,modifiers=0)=>{
      const evt={key,code:key,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code,modifiers};
      // Chromium generates the native button activation for Enter from
      // the text-bearing keyDown; rawKeyDown is appropriate for navigation.
      await b.call("Input.dispatchKeyEvent",key==="Enter"
        ? {type:"keyDown",...evt,text:"\r",unmodifiedText:"\r"} : {type:"rawKeyDown",...evt});
      await b.call("Input.dispatchKeyEvent",{type:"keyUp",...evt});
    };
    await b.call("Page.bringToFront");
    await b.evaluate("document.querySelector('.choice-list button').focus()");
    await press("Enter",13);
    const readingFor=id=>"document.querySelector('.choice-reading p')?.textContent === "+JSON.stringify(full[id])+" && document.activeElement?.matches('.confirm-choice')";
    await b.waitFor(readingFor(buttons[0].id));
    assert.equal(await readPick(),null);
    await press("Tab",9,8); // Shift+Tab from confirmation to the last option
    const other=buttons.at(-1).id;
    assert.equal(await b.evaluate("document.activeElement?.dataset.choiceId"),other);
    await press("Enter",13);
    await b.waitFor(readingFor(other));
    assert.equal(await readPick(),null);
    assert.deepEqual(await b.evaluate("Array.from(document.querySelectorAll('.choice-list [aria-pressed=true]'),e=>e.dataset.choiceId)"),[other]);
    await press("Enter",13);
    await b.waitFor(saved+"["+JSON.stringify(turnId)+"] === "+JSON.stringify(other));
    await b.waitFor("document.querySelector('#app')?.getAttribute('aria-busy')==='false' && !document.querySelector('.choice-list')");
    assert.deepEqual(b.errors,[]);
    console.log(JSON.stringify({keyboard:true,turn:turnId,initialEqualWords:true,identicalSuffixAndClass:true,fullAccessibleNames:true,
      readAndSwitchedBeforeCommit:true,focusedConfirmation:true,onlyConfirmedIdSaved:true,errors:0}));
  } finally {await b.close();}
}
