// Generate browser fixtures from the effective room on both sides of this edition.
// Stable-ID expectations below pin the clinical discrepancies independently of the diff.
import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {makeVisit,sessionForVisit,playableTurn} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {clinicalContext268,clinicalAgreement268} from "../../prototypes/phase-01-foundation/public/campaign/arash-raha-clinical-268.mjs";
import {adultAgreement259} from "../../prototypes/phase-01-foundation/public/campaign/adult-dialogue-259.mjs";
import {arash258Agreement} from "../../prototypes/phase-01-foundation/public/campaign/arash-258.mjs";
const base=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const json=async path=>JSON.parse(await readFile(new URL(path,base),"utf8"));
const data={};
for (const id of ["AD-02","AD-03"]) data[id]=await prepareCampaignCase(await json("campaign-data/adult/"+id+".json"),n=>json("campaign/"+n));
const specs=[];
const inventory=[];
const cases=[["AD-02",3],["AD-03",2]];
const keys=["text","reply","feedback","chartEntry","reviewAlternative","closingLine265","repairLine","repairReply","repairChart"];
const states=["done","partial","barrier","declined","unknown"];
const focus="AD-02-S02-T12";
const signed={complete:true,supervisionReviewed:true,reviewVersion:267,picks:{[focus]:"A"}};
assert.deepEqual(clinicalContext268("AD-02",2,{visits:{1:signed}}),{arashStartingMoment268:true});
for (const prior of [undefined,{...signed,simulated:true},{...signed,complete:false},{...signed,reviewVersion:258},{...signed,picks:{[focus]:"B"}}]) {
  assert.equal(clinicalContext268("AD-02",2,{visits:{1:prior}}).arashStartingMoment268,false);
}
function scenarios(id) {
  const contexts=[{name:"base"}];
  if (id==="AD-02-S03-T01") contexts.push({name:"focus-agreed",history:{1:signed},context:{arashStartingMoment268:true}});
  if (["AD-02-S02-T02","AD-02-S03-T02"].includes(id)) for (const interval of states) {
    const tea=id.startsWith("AD-02-S03");
    const text=tea?"آرش پذیرفت یک عصر بعد از کار در صورت امکان چند دقیقه کنار همسرش چای بخورد و به تجربه‌اش توجه کند.":"آرش پذیرفت یک روز زمان بیداری و یک کارِ آسان‌تر یا سخت‌تر را به‌اختصار یادداشت کند.";
    const ref=tea?"AD-02-S02-T10":"AD-02-S01-T14";
    contexts.push({name:(tea?"tea-":"morning-")+interval,context:{priorEvidence:{turn:ref,pick:"agree-258",text},interval,priorAgreement:text}});
  }
  if (id==="AD-03-S01-T05" || id==="AD-03-S01-T09") {
    const previousPicks=Object.fromEntries(["01","03","04","05","07","08"].map(n=>["AD-03-S01-T"+n,"B"]));
    contexts.push({name:"private",previousPicks});
  }
  if (["AD-03-S02-T01","AD-03-S02-T03"].includes(id)) for (const interval of states) {
    const turn="AD-03-S01-T15",text=adultAgreement259({id:"AD-03-S01"},{reviewVersion:268,picks:{[turn]:"A"}}).text;
    const previousPicks=id.endsWith("T03")?{"AD-03-S02-T01":"raha-ask-about-note"}:{};
    contexts.push({name:"note-"+interval,previousPicks,seed:14,seedStep:5,context:{prior259Confirmed:true,priorEvidence:{turn,pick:"A",text},interval,priorAgreement:text}});
    if(id.endsWith("T03")) contexts.push({name:"offered-not-asked-"+interval,previousPicks:{"AD-03-S02-T01":"A"},
      context:{prior259Confirmed:true,priorEvidence:{turn,pick:"A",text},interval,priorAgreement:text}});
  }
  return contexts;
}
const rowKey=(turn,option)=>turn+"/"+option;
for (const [id,count] of cases) for(const [index,raw] of data[id].sessions.slice(0,count+1).entries()){
  const nextOnly=index===count;
  const room=sessionForVisit(raw,makeVisit(null,11));
  const sequence=nextOnly?room.turns.slice(0,1):room.turns;
  for (const [idx,src] of sequence.entries()) {
    for(const scene of scenarios(src.id)){
      const {name,previousPicks={},context={},history={},seed=11,seedStep=1}=scene;
      const v={...makeVisit(history[index-1],seed),...context,reviewVersion:268};
      for (const earlier of room.turns.slice(0,idx)){
        const opts=playableTurn(earlier,v).options;
        const picked=opts.find(o=>o.id===previousPicks[earlier.id])||opts.find(o=>o.quality==="optimal")||opts[0];
        v.picks[earlier.id]=picked.id;
        if(picked.repairLine)(v.repairs??={})[earlier.id]=picked.id;
        if(earlier.preEdit243 || earlier.closingHomework)(v.copy243??={})[earlier.id]=true;
      }
      const old=playableTurn(src,{...v,reviewVersion:267}),t=playableTurn(src,v);
      assert.deepEqual(t.options.map(o=>[o.id,o.quality,o.repairLine]),old.options.map(o=>[o.id,o.quality,o.repairLine]),src.id);
      if(name.startsWith("offered-not-asked-"))assert.ok(!t.options.some(o=>o.id==="raha-follow-her-account"),src.id);
      if(src.id==="AD-02-S01-T01" || src.id==="AD-03-S01-T01")assert.deepEqual(t,old,src.id);
      for(const [i,o] of t.options.entries()){
        const oldOption=old.options[i];
        const changed=keys.filter(k=>o[k]!==oldOption[k]);
        if(t.client!==old.client)changed.unshift("client");
        const before=Object.fromEntries(changed.map(k=>[k,(k==="client"?old.client:oldOption[k])??null]));
        const planForVisit={...v,picks:{...v.picks,[src.id]:o.id}};
        const agreement=["AD-03-S01-T15","AD-03-S02-T10"].includes(src.id)?
          clinicalAgreement268(raw,planForVisit)||adultAgreement259(raw,planForVisit):
          ["AD-02-S01-T14","AD-02-S02-T10","AD-02-S03-T09"].includes(src.id)?
            arash258Agreement(raw,planForVisit):null;
        inventory.push({
          id:rowKey(src.id,o.id),context:name,scope:nextOnly?"opening":"visit",
          cue:t.client,choice:o.text,patient:o.reply,chart:o.chartEntry||null,
          repair:o.repairLine?{speech:o.repairLine,patient:o.repairReply,chart:o.repairChart||null}:null,
          closing:o.closingLine265||null,next:room.turns[idx+1]?.id||"note",
          feedback:o.feedback||null,nextGoal:o.nextGoal||null,alternative:o.reviewAlternative||null,
          agreement,changed,before
        });
        const baselineTest=["AD-02-S01-T01/C","AD-03-S01-T01/B","AD-03-S01-T01/D"].includes(rowKey(src.id,o.id));
        if(!baselineTest&&!changed.length)continue;
        // Identical branches that were not edited in this alternate context are exercised in the base fixture.
        if(name.startsWith("note-") && o.id!=="raha-ask-about-note")continue;
        if(name==="private" && o.id!=="A" && src.id.endsWith("T05"))continue;
        if(name==="focus-agreed"&&o.id!=="A"&&!changed.includes("reviewAlternative"))continue;
        assert.ok(o.text && o.reply,src.id+"/"+o.id);
        if (src.id==="AD-02-S03-T01" && o.id==="A") {
          if(name==="focus-agreed")assert.match(o.text,/لحظهٔ قبل از شروع/u);
          else assert.doesNotMatch(o.text,/گفتید لحظه|قرار گذاشت/u);
        }
        if (src.id==="AD-02-S03-T02" && o.id==="A") assert.doesNotMatch(o.chartEntry,/پاسخ ندادن به مشتری/u);
        if (src.id==="AD-02-S01-T15" && o.id==="A") assert.match(o.chartEntry,/دلتنگی.*خستگی.*همسر/u);
        if (src.id==="AD-02-S02-T11" && o.id==="A") assert.doesNotMatch(o.chartEntry,/شرکت|تأخیر/u);
        if (src.id==="AD-03-S01-T15") {
          const chosen={...v,picks:{...v.picks,[src.id]:o.id}};
          const plan=clinicalAgreement268(raw,chosen)||adultAgreement259(raw,chosen);
          assert.equal(plan.status,{A:"agreed",B:"agreed",C:"declined",D:"none"}[o.id]);
        }
        const brief=value=>value?.trim().split(/\s+/u).slice(0,7).join(" ")||"";
        const chart=[o.chartEntry,o.repairChart].filter(Boolean).map(brief);
        const stamp={turn:src.id,option:o.id,name,expected:changed.length?changed.join(", "):"تطبیق با مصاحبهٔ ۲۶۷",reply:brief(o.reply),feedback:brief(o.feedback),chart,next:room.turns[idx+1]?.id||"note"};
        if (Object.keys(previousPicks).length)stamp.previousPicks=previousPicks;
        if (Object.keys(context).length)stamp.context=context;
        if (Object.keys(history).length)stamp.history=history;
        if (seedStep>1)Object.assign(stamp,{seed,seedStep});
        if (nextOnly)stamp.openingOnly=true;
        if (src.id==="AD-02-S03-T02"&&o.id==="A")stamp.absent=["نگرانی دربارهٔ پاسخ ندادن به مشتری"];
        if (src.id==="AD-02-S02-T11"&&o.id==="A")stamp.absent=["گفت با تأخیر به شرکت رفته است"];
        specs.push(stamp);
      }
    }
  }
}
assert.ok(specs.some(s=>s.name==="note-unknown" && s.option==="raha-ask-about-note"));
await writeFile(new URL("./arash-raha-spec.json",import.meta.url),JSON.stringify(specs,null,2)+"\n");
await writeFile(new URL("./arash-raha-inventory.jsonl",import.meta.url),inventory.map(x=>JSON.stringify(x)).join("\n")+"\n");
console.log(specs.length+" browser fixtures; "+inventory.length+" source branch/context rows");
