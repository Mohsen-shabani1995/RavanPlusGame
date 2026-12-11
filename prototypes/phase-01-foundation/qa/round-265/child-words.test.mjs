import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit} from "../../public/campaign/model.mjs";
import {childWording265} from "../../public/campaign/child-first-month-words-265.mjs";

const read=async path=>JSON.parse(await readFile(new URL("../../public/"+path,import.meta.url),"utf8"));
const cases={
  "CH-01":[[2,3,6,7],[5],[3,4,5,6,8,9,10],[2,4,6,7,9]],
  "CH-02":[[5,6,7,8,9],[2,3,4,6,7,9],[2,3,6]]
};
const words=s=>s.trim().split(/\s+/u).length;
const turnId=(id,session,no)=>id+"-S"+String(session).padStart(2,"0")+"-T"+String(no).padStart(2,"0");

test("31 hand-authored child responses enter normal play, retain available picks and use case-specific supervision",async()=>{
  let checked=0;
  for(const [id,edits] of Object.entries(cases)){
    const raw=await prepareCampaignCase(await read("campaign-data/child/"+id+".json"),name=>read("campaign/"+name));
    for(const [index,numbers] of edits.entries()){
      const now={...makeVisit(null,10),reviewVersion:265},old={...now,reviewVersion:264};
      const current=sessionForVisit(raw.sessions[index],now),previous=sessionForVisit(raw.sessions[index],old);
      for(const no of numbers){
        const at=turnId(id,index+1,no);
        const played=(s,v)=>playableTurn(s.turns.find(t=>t.id===at),v);
        const fresh=played(current,now),before=played(previous,old),a=fresh.options.find(o=>o.id==="A");
        const oldA=before.options.find(o=>o.id==="A");
        assert.notEqual(a.text,oldA.text,at);
        assert.deepEqual(fresh.options.map(o=>[o.id,o.quality,!!o.repairLine]),before.options.map(o=>[o.id,o.quality,!!o.repairLine]),at);
        assert.ok(fresh.options.every(o=>o.reply || o.repairReply),at);
        const others=fresh.options.filter(o=>o.id!=="A").map(o=>words(o.text)).sort((a,b)=>a-b);
        const median=(others[Math.floor((others.length-1)/2)]+others[Math.floor(others.length/2)])/2;
        assert.ok(words(a.text)<2*median,at);
        assert.ok(a.feedback.length>30,at);
        assert.doesNotMatch(a.feedback+" "+fresh.feedback,/child_trust|تشخیص قطعی بیش‌فعالی|۹۸ درصد|گزینه A/);
        assert.equal(childWording265(fresh).options.find(o=>o.id==="A").text,a.text);
        if(at==="CH-01-S04-T09" || at==="CH-02-S02-T07")assert.ok(a.reply.includes("\n"),at);
        if(at==="CH-02-S03-T06"){assert.equal(a.replyKind,"observation");assert.doesNotMatch(a.reply,/تکانشگری مرضی|عدم وجود/);}
        checked++;
      }
    }
  }
  assert.equal(checked,31);
});
