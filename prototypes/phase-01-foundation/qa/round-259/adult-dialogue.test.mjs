import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit} from "../../public/campaign/model.mjs";
import {adultDialogue259,adultSession259,adultGoals259,adultAgreement259,adultOpeningContext259} from "../../public/campaign/adult-dialogue-259.mjs";

const json=async path=>JSON.parse(await readFile(new URL("../../public/"+path,import.meta.url),"utf8"));
const index=await json("campaign-data/index.json");
const fresh=()=>({...makeVisit(null,19),reviewVersion:259});
let changedIntakes=0, changedPairs=0, turns=0, focusTurns=0, goals=0, visits=0;
for(const c of index.cases){
  const data=await prepareCampaignCase(await json("campaign-data/"+c.path),f=>json("campaign/"+f));
  const v=fresh(),archive={...v,reviewVersion:258};
  const first=data.sessions[0].turns[0],old=playableTurn(first,archive);
  const adapted=adultDialogue259(first,old,v);
  if(adapted.client!==old.client)changedIntakes++;
  if(!["AD-03","AD-04"].includes(c.id))continue;
  for(const raw of data.sessions){
    visits++;
    const s=sessionForVisit(raw,v),target=adultGoals259(s,v),ids=s.turns.map(t=>t.id);
    assert.deepEqual(adultSession259(s,v).turns.map(t=>t.id),ids,s.id+" idempotence");
    assert.deepEqual(sessionForVisit(raw,archive).turns.map(t=>t.id),raw.turns.map(t=>t.id));
    assert.ok(target?.length>=4,s.id+" specific goals");
    assert.equal(new Set(target.map(t=>t.turnId)).size,target.length);
    for(const p of target)assert.ok(ids.includes(p.turnId),p.turnId);
    goals+=target.length;
    for(const t of s.turns){
      turns++;
      const p=playableTurn(t,v);
      assert.ok(p.client&&p.options.length,t.id);
      if(["AD-04-S04-T09","AD-04-S05-T04","AD-04-S05-T06","AD-04-S06-T05","AD-04-S08-T06"].includes(t.id)){
        const spoken=[p.client,...p.options.flatMap(o=>[o.text,o.reply])].join(" ");
        assert.doesNotMatch(spoken,/پس از ۳۰ ثانیه بالا رفتن|بعد از ۱.۵ دقیقه تنفس شدید|آدرنالین بی‌خطر|دو سال است که تنها|نیاز به افت شدید فشار خون|پانیک تمرکز و هوشیاری حسی را بالا/u,t.id);
        assert.equal(p.authored259,true,t.id);
      }
      if(t.id==="AD-03-S02-T03"){
        assert.equal(p.options.length,4);
        assert.ok(p.client.includes("قفل"));
        const unlocked=playableTurn(t,{...v,prior259Confirmed:true,priorEvidence:{turn:"AD-03-S01-T15",pick:"A"},priorAgreement:"یک نمونه",interval:"done"});
        assert.notEqual(unlocked.client,p.client);
      }
      const direct=s.id==="AD-03-S02" || s.id==="AD-04-S01";
      if(direct){
        focusTurns++;
        assert.equal(p.authored259,true,t.id);
        for(const o of p.options){
          assert.ok(o.reply&&o.text,t.id+" "+o.id);
          assert.ok(o.text.length<430,t.id+" lengthy speaker text");
        }
        assert.equal(new Set(p.options.map(o=>o.reply)).size,p.options.length,t.id+" independent patient replies");
      }
      if(!raw.turns.some(r=>r.id===t.id))continue;
      const original=playableTurn(t,archive);
      for(const o of original.options){
        const n=p.options.find(n=>n.id===o.id);
        assert.ok(n,t.id+" archived choice "+o.id);
        assert.equal(n.quality,o.quality,t.id+" archived grade "+o.id);
        for(const key of ["pendingClinicalReview","safetyNotice","repairLine","repairReply","repairChart"])if(o[key])assert.equal(n[key],o[key],t.id+" "+key);
        if(n.reply!==o.reply)changedPairs++;
      }
    }
    const before=adultAgreement259(s,v);assert.equal(before.status,"none");
    const isFinal=raw===data.sessions.at(-1);
    if(!isFinal){
      const actual=[];
      for(const t of s.turns){
        for(const o of playableTurn(t,v).options){
          const p=adultAgreement259(s,{...v,picks:{[t.id]:o.id}});
          if(p.status==="agreed")actual.push({t,o,p});
        }
      }
      assert.ok(actual.length>0,s.id+" documented agreement");
      for(const {t,o,p} of actual){
        const prior={...v,complete:true,picks:{[t.id]:o.id},homework:p};
        const index=Number(s.id.slice(-2));
        assert.equal(adultOpeningContext259(c.id,index,prior,v).prior259Confirmed,true);
        assert.equal(adultOpeningContext259(c.id,index,{...prior,simulated:true},v).prior259Confirmed,false);
        assert.equal(adultOpeningContext259(c.id,index,{...prior,homework:{status:"agreed",ref:"unknown"}},v).prior259Confirmed,false);
        assert.equal(adultOpeningContext259(c.id,index,{...prior,complete:false},v).prior259Confirmed,false);
      }
    }
    assert.equal(adultAgreement259(s,archive),null);
  }
}
assert.equal(index.cases.length,85);
assert.equal(visits,20);
assert.equal(focusTurns,29);
assert.ok(changedIntakes>=12&&changedPairs>225);
console.log(JSON.stringify({cases:index.cases.length,changedIntakes,visits,goals,turns,focusTurns,changedPairs}));
