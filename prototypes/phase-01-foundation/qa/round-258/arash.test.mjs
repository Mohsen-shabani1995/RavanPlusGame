import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,needsReview,ordered,playableTurn,sessionForVisit} from "../../public/campaign/model.mjs";
import {arash258Turn,arash258Agreement,arash258Ending,arash258Priorities} from "../../public/campaign/arash-258.mjs";

const source=JSON.parse(await readFile(new URL("../../public/campaign-data/adult/AD-02.json",import.meta.url),"utf8"));
const arash=await prepareCampaignCase(source);
const view=(raw,visit)=>arash258Turn(playableTurn(raw,visit),visit);
const sessionId=n=>"AD-02-S"+String(n).padStart(2,"0");
const ref=(s,t)=>sessionId(s)+"-T"+String(t).padStart(2,"0");
const pick=(s,t,state)=>view(arash.sessions[s-1].turns[t-1],state);
const tasks=[14,10,9,9,10,10,10];
let turns=0,choices=0,intervalStates=0;
const clientLines=new Set(), learningGoals=new Set();
let previous;
for (const [index,rawSession] of arash.sessions.entries()){
  const s=index+1;
  const visit={...makeVisit(previous,"case258"),reviewVersion:258};
  const version255={...visit,reviewVersion:255};
  const session=sessionForVisit(rawSession,visit);
  assert.equal(session.turns.length,index===0?15:12);
  const priorities=arash258Priorities(session.id);
  assert.equal(priorities.length,3);
  priorities.forEach(goal=>{assert.ok(!learningGoals.has(goal));learningGoals.add(goal);});
  for(const raw of session.turns){
    const legacy=playableTurn(raw,version255);
    assert.equal(arash258Turn(legacy,version255),legacy);
    const row=view(raw,visit);
    assert.equal(row.id,raw.id);
    assert.ok(!clientLines.has(row.client),row.id+" repeats prior speech");
    clientLines.add(row.client);
    assert.ok(row.options.length>=2);
    assert.equal(new Set(row.options.map(o=>o.id)).size,row.options.length);
    assert.equal(new Set(row.options.map(o=>o.reply)).size,row.options.length);
    for(const o of row.options){
      for(const str of [row.client,o.text,o.reply,o.feedback]){
        assert.ok(typeof str==="string" && str.trim().length>12,row.id+" "+o.id);
        assert.doesNotMatch(str,/ک{4,}|طبق استاندارد|چرخه اجتناب است|دوست دارم درباره چیزی که تا اینجا|دستور کار بسیار مهم|ترجیح می‌دم چیزهایی رو که هنوز روشن نیست|جلسه قبل تمرینی برای فاصله دو دیدار در پرونده ثبت نکردیم/);
      }
      assert.equal(o.replyKind,"speech");
      if(needsReview({picked:o})){
        assert.ok(o.reviewAlternative);
        assert.notEqual(o.reviewAlternative,o.text);
      }
      choices++;
    }
    assert.equal(ordered(row.options,visit.seed,row.id).length,row.options.length);
    visit.picks[row.id]=row.options[0].id;
    turns++;
  }
  visit.homework=arash258Agreement(session,visit);
  if(s<8){
    const taskId=ref(s,tasks[index]);
    assert.equal(visit.homework.status,"agreed");
    assert.equal(visit.homework.ref,taskId);
    assert.equal(arash258Agreement(session,{...visit,picks:{[taskId]:"decline-258"}}).status,"declined");
    assert.equal(arash258Agreement(session,{...visit,picks:{[taskId]:"A"}}).status,"none");
    const carried={...makeVisit({...visit,complete:true},"next"),reviewVersion:258};
    const lines=new Set();
    for(const state of ["done","partial","barrier","declined","unknown"]){
      const row=pick(s+1,2,{...carried,interval:state});
      lines.add(row.client); intervalStates++;
    }
    assert.equal(lines.size,5);
    for(const ev of [null,{turn:taskId,pick:"A"},{turn:ref(s,1),pick:"agree-258"}]){
      const none=pick(s+1,2,{...carried,priorEvidence:ev,interval:"done"});
      assert.ok(!lines.has(none.client),s+" assigned unproved history");
      assert.equal(none.client,pick(s+1,2,{...carried,priorEvidence:ev,interval:"unknown"}).client);
    }
  }else{
    assert.equal(visit.homework.status,"none");
    const routes=new Set();
    for(const k of ["A","B","C","D","E"]){
      const st={...visit,picks:{...visit.picks,[ref(8,8)]:k}};
      const summary=arash258Ending(session,st);
      assert.ok(summary.includes("یک سفارش"));
      assert.ok(!routes.has(summary)); routes.add(summary);
      assert.ok(pick(8,12,st).client.length>35);
      const unplayed={...st,picks:{[ref(8,8)]:k}};
      assert.equal(arash258Ending(session,unplayed),"");
      assert.equal(arash258Ending(session,{...st,simulated:true}),"");
      const minimal=arash258Ending(session,{...st,picks:{[ref(8,8)]:k,[ref(8,12)]:"A"}});
      assert.ok(!minimal.includes("یک سفارش"));
    }
    assert.equal(routes.size,5);
  }
  assert.equal(arash258Agreement(session,version255),null);
  visit.complete=true; previous=visit;
}
assert.equal(turns,99);
assert.equal(learningGoals.size,24);
assert.equal(intervalStates,35);
assert.ok(choices>210);
assert.equal(arash258Priorities("AD-01-S01"),null);
assert.equal(arash258Turn({id:"AD-01-S01-T01"},{reviewVersion:258}).id,"AD-01-S01-T01");
for(const [s,t] of [[1,13],[2,11],[4,10],[7,11],[8,9]]){
  const error=pick(s,t,{reviewVersion:258}).options.find(o=>o.id==="B");
  assert.ok(error.repairLine && error.repairReply && error.repairChart);
}
console.log("AD-02: "+turns+" turns, "+choices+" spoken choices, "+intervalStates+" agreement/report paths, 5 ending branches and 5 same-visit repairs verified.");
