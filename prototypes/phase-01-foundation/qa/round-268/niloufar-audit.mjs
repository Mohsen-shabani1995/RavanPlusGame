import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {clinicalEntries, makeVisit, ordered, playableTurn, sessionForVisit} from "../../public/campaign/model.mjs";
import {niloufarAgreement258, niloufarOpeningContext258} from "../../public/campaign/niloufar-258.mjs";
import {niloufarOpeningContext265} from "../../public/campaign/niloufar-265.mjs";

const read = async (file) => JSON.parse(await readFile(new URL(file, import.meta.url), "utf8"));
const data = await prepareCampaignCase(await read("../../public/campaign-data/adult/AD-01.json"),
  name => read("../../public/campaign/" + name));
const round = await read("./niloufar-spec.json");
const turns = new Set(), keys = new Set(), variants = new Map(), changed = new Set();
const id = (s,t) => "AD-01-S0" + s + "-T" + t;
const original = (source,v) => playableTurn(source,{...v,reviewVersion:267});
function start(n, prev, seed) {
  const v = {...makeVisit(prev, seed), reviewVersion:268};
  return Object.assign(v, niloufarOpeningContext258(data.id,n-1,prev,v), niloufarOpeningContext265(data.id,n-1,prev,v));
}
function newHistory(n, plan, health, seed) {
  if(n === 1) return null;
  const p = start(n - 1, null, seed);
  const ref = id(n - 1, ["15","07","08","08"][n-2]);
  p.picks[ref] = plan;
  if (n === 2) p.picks[id(1,"14")] = health ? "A" : "B";
  if (n === 3) p.picks[id(2,"03")] = health ? "A" : "B";
  if (n === 4) {
    p.niloufarPhysicianPlan265 = health;
    p.picks[id(3,"02")] = health ? "A" : "B";
  }
  p.complete = true;
  p.homework = niloufarAgreement258(data.sessions[n-2],p);
  return p;
}
function capture(source, next, visit, context) {
  const before = original(source,visit), after = playableTurn(source,visit);
  turns.add(source.id);
  assert.deepEqual(after.options.map(o=>o.id),before.options.map(o=>o.id));
  for(let i=0; i<after.options.length; i++) {
    const o = after.options[i], old = before.options[i];
    const key = source.id + "/" + o.id;
    keys.add(key);
    for(const flag of ["quality","needsReview","pendingClinicalReview","repairLine","repairReply","repairChart"]) {
      assert.deepEqual(o[flag],old[flag],key + " " + flag);
    }
    assert.ok(after.client?.trim() && o.text?.trim() && o.reply?.trim() && o.feedback?.trim(),key);
    assert.doesNotMatch(o.reply, /added259|archive255|reviewVersion|امتیاز گزینه|گزینهٔ صحیح/u);
    const fields = Object.keys(o).filter(k=>old[k]!==o[k]);
    if(fields.length) changed.add(key);
    const entry = {id:source.id,option:o.id,prompt:after.client,say:o.text,reaction:o.reply,
      repair:o.repairLine || null,repairReply:o.repairReply || null,chart:o.chartEntry || null,
      repairChart:o.repairChart || null,next,supervision:o.feedback,alternative:o.reviewAlternative || null,
      changedFields:fields};
    const signature=JSON.stringify(entry);
    if (!variants.has(signature)) variants.set(signature,{...entry,exampleContext:context});
  }
}
// Prior real choices determine the report, the sleep/coffee enquiry and the physician's account.
// Similarly, the present visit's choice changes several subsequent scenes and closing summaries.
for(let n=1; n<=5; n++) {
  const plans=n===1?["A"]:["A","B","C"];
  for(const plan of plans) for(const health of [true,false]) for(const seed of [0,1,2,3,4]) {
    const prev=newHistory(n,plan,health,seed);
    const previousVisits=n===1?[["ordinary",prev]]:[
      ["ordinary",prev],["empty",null],["simulated",{...prev,simulated:true}],
      ["interrupted",{...prev,complete:false}],["mismatched",{...prev,picks:{}}]
    ];
    for(const [priorMode,prior] of previousVisits) for(const chosen of ["A","B","C"]) for(const physician of (n===1?["A","B"]:["A"])) {
      const visit=start(n,prior,seed), session=sessionForVisit(data.sessions[n-1],visit);
      const seq=n===5?session.turns.slice(0,1):session.turns;
      for(const [index,src] of seq.entries()) {
        const next=n===5?"حد بررسی انتقال":seq[index+1]?.id || "ثبت یادداشت و پایان دیدار";
        capture(src,next,visit,{priorMode,priorPlan:plan,priorMedicalAccount:health,report:visit.niloufarReport258||visit.interval,chosen,...(n===1?{physician}: {})});
        const current=playableTurn(src,visit);
        const pick=current.options.find(o=>o.id===(src.id===id(1,"14")?physician:chosen)) || current.options[0];
        visit.picks[src.id]=pick.id;
        if(pick.repairLine) (visit.repairs??={})[src.id]=pick.id;
      }
      if(n<5) {
        const h=niloufarAgreement258(session,visit);
        assert.equal(h.status,chosen==="A"?"agreed":chosen==="B"?"declined":"none",session.id);
      }
    }
  }
}

function play(n,t,v) {
  const s=sessionForVisit(data.sessions[n-1],v);
  return playableTurn(s.turns.find(src=>src.id===id(n,t)),v);
}
const choiceA=t=>t.options.find(o=>o.id==="A");
const firstVisit=start(1,null,2);
const intakeSource=sessionForVisit(data.sessions[0],firstVisit).turns[0];
assert.deepEqual(playableTurn(intakeSource,firstVisit), original(intakeSource,firstVisit));
const recap=()=>choiceA(play(1,"16",firstVisit)).text;
for(const [p,line] of [["A","یک خطی"],["B","شفاهی بگید"],["C","نوشتن چیزی لازم نیست"]]) {
  firstVisit.picks[id(1,"15")]=p;
  for(const health of ["A","B"]) {
    firstVisit.picks[id(1,"14")]=health;
    assert.ok(recap().includes(line));
    assert.equal(recap().includes("می‌تونید با مطب تماس بگیرید"),health==="A");
    assert.ok(!recap().includes("با مطب هم تماس می‌گیرید"));
    if(health==="B") {
      const src=sessionForVisit(data.sessions[0],firstVisit).turns.at(-1);
      assert.deepEqual(play(1,"16",firstVisit),original(src,firstVisit));
    }
  }
}
const accepted=newHistory(2,"A",true,1);
for(const prev of [accepted,{...accepted,simulated:true},{...accepted,complete:false},{...accepted,picks:{}},newHistory(2,"B",false,1),null]) {
  const v=start(2,prev,1), opening=choiceA(play(2,"01",v));
  assert.equal(opening.text.includes("فرصت شد"),prev===accepted);
  assert.doesNotMatch(opening.chartEntry,/انجام شد|یادداشت کرده|آورده/);
}
const coffee=newHistory(3,"A",false,1);
const reports=new Set();
for(let seed=0;seed<5;seed++) {
  const v=start(3,coffee,seed), sleep=play(3,"03",v);
  reports.add(sleep.client);
  assert.equal(choiceA(sleep).text.includes("ساعت قهوه رو برای دو شب دیدید"),v.niloufarReport258==="done");
  const noEvidence=start(3,newHistory(3,"C",false,seed),seed);
  assert.doesNotMatch(choiceA(play(3,"03",noEvidence)).text,/نوشتید|ثبت کردید|ساعت قهوه رو برای دو شب دیدید/);
}
assert.equal(reports.size,5);
const withAccount=newHistory(4,"A",true,0);
for(const prev of [withAccount,{...withAccount,simulated:true},{...withAccount,complete:false},
  {...withAccount,picks:{[id(3,"02")]:"B"}},{...withAccount,niloufarPhysicianPlan265:false},null]) {
  const v=start(4,prev,1), t=play(4,"05",v);
  assert.equal(choiceA(t).reply.includes("پزشکم هم گفته بود"),prev===withAccount);
  assert.equal(t.options.find(o=>o.id==="B").text.includes("نتیجهٔ پزشک"),prev===withAccount);
  assert.doesNotMatch(choiceA(t).reply,/وقت گرفتم|قرارم با پزشک/);
}
for(const prior of ["A","B","C"]) {
  const v=start(5,newHistory(5,prior,false,0),0);
  assert.deepEqual(play(5,"01",v),original(sessionForVisit(data.sessions[4],v).turns[0],v));
  assert.doesNotMatch(choiceA(play(5,"01",v)).reply,/درمانم تموم|خوب شدم/);
}

const fixtureChoices = new Map();
// Replay assertions used by the browser before launching expensive UI runs, including
// complete visit chart facts and negatives. The model and the browser provide distinct evidence.
for(const spec of round) {
  const n=Number(spec.turn.split("-")[2].slice(1)), prior=spec.history?.[n-2];
  const v=Object.assign(start(n,prior,11),spec.context);
  const session=sessionForVisit(data.sessions[n-1],v);
  for(const src of session.turns) {
    const t=playableTurn(src,v);
    const wanted=src.id===spec.turn ? spec.option : spec.previousPicks?.[src.id] || spec.followingPicks?.[src.id];
    const o=wanted?t.options.find(x=>x.id===wanted):t.options.find(x=>x.quality==="optimal")||t.options[0];
    assert.ok(o,t.id+"/"+wanted);
    v.picks[t.id]=o.id;
    if(o.repairLine)(v.repairs??={})[t.id]=o.id;
    if(t.id!==spec.turn) continue;
    fixtureChoices.set(spec.name,{alternative:o.reviewAlternative || null, chart:o.chartEntry || null, feedback:o.feedback});
    assert.ok(o.reply.includes(spec.reply),t.id+"/"+o.id+" reply");
    assert.ok(o.feedback.includes(spec.feedback),t.id+"/"+o.id+" feedback");
    if(spec.expectedText)assert.equal(o.text,spec.expectedText,t.id+"/"+o.id+" full spoken choice");
    if(spec.reviewAlternative)assert.equal(o.reviewAlternative,spec.reviewAlternative,t.id+"/"+o.id+" displayed alternative");
    assert.ok(ordered(t.options,11,t.id).some((x,i)=>x.id!==ordered(t.options,13,t.id)[i].id)||
      Array.from({length:150},(_,i)=>i+12).some(s=>ordered(t.options,s,t.id)[0].id!==ordered(t.options,11,t.id)[0].id));
    assert.equal(session.turns[session.turns.indexOf(src)+1]?.id || "note",spec.next);
  }
  const chart=clinicalEntries(session,v).join("\n");
  for(const match of spec.chart||[])assert.ok(chart.includes(match),spec.turn+"/"+spec.option+" missing chart: "+match);
  for(const match of spec.absent||[])assert.ok(!chart.includes(match),spec.turn+"/"+spec.option+" unexpected chart: "+match);
}
const tested=new Set(round.map(s=>s.turn+"/"+s.option));
assert.deepEqual([...changed].filter(k=>!tested.has(k)),[], "Every edited choice needs browser fixtures");
const all=[...variants.values()].sort((a,b)=>a.id.localeCompare(b.id)||a.option.localeCompare(b.option));
const summary={visitTurns:[16,11,11,11],nextOpenings:1,scopeTurns:turns.size,distinctOptions:keys.size,
  uniqueContextualRows:all.length,changedOptions:[...changed].sort(),browserFixtureCount:round.length};
assert.equal(turns.size,50);
if(process.argv.includes("--with-browser")) {
  const live=await read("./niloufar-live.json");
  assert.equal(live.length,round.length);
  for(const spec of round) {
    const result=live.find(r=>r.turn===spec.turn && r.option===spec.option && r.fixture===spec.name);
    assert.ok(result?.sameStartExceptSeed && result.twoOrders && result.first.reloaded && result.second.reloaded,spec.turn+"/"+spec.option);
    if(spec.expectedText) {
      assert.equal(result.first.text,spec.expectedText);
      assert.equal(result.second.text,spec.expectedText);
    }
    if(spec.reviewAlternative) {
      assert.equal(result.first.reviewAlternative,spec.reviewAlternative);
      assert.equal(result.second.reviewAlternative,spec.reviewAlternative);
    }
  }
  for(const row of all) {
    const results=live.filter(r=>{
      const choice=fixtureChoices.get(r.fixture);
      return r.turn===row.id && r.option===row.option && r.first.text===row.say &&
        r.first.reaction.includes(row.reaction) && r.first.prompt.includes(row.prompt) &&
        choice?.alternative===row.alternative && choice.chart===row.chart && choice.feedback===row.supervision;
    });
    row.browserFixtures=results.map(r=>r.fixture);
    row.browserStatus=results.length?"گفتار و واکنش با دو ترتیب و بازگشایی آزموده شد":"آزمون اختصاصی مرورگر برای این صورت گفت‌وگو: تست نشد";
  }
  summary.passingBrowserFixtures=live.length;
}
if(process.argv.includes("--write"))await writeFile(new URL("./niloufar-options.json",import.meta.url),JSON.stringify({summary,rows:all},null,2)+"\n");
console.log(JSON.stringify(summary));
