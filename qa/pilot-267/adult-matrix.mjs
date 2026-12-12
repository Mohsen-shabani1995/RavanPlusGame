// Writes browser inputs and compares the resolved source to a separate checkout when supplied.
// Run from the review checkout: node qa/pilot-267/adult-matrix.mjs [absolute-main-workspace]
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {intakeChanges} from "../../prototypes/phase-01-foundation/public/campaign/pilot-intake-267.mjs";
import {adultSafetyChanges} from "../../prototypes/phase-01-foundation/public/campaign/pilot-adult-safety-267.mjs";
import {adultPilotContext,adultPilotHold,adultAdministrativeVisit} from "../../prototypes/phase-01-foundation/public/campaign/pilot-adult-267.mjs";
const dir=path.dirname(fileURLToPath(import.meta.url));
const checkout=path.resolve(dir,"../..");
const sample=process.argv[2];
const contactKeys={"AD-24-S06-T01":["A","B","C","D"],"AD-24-S06-T02":["A","B","C","D"],"AD-24-S06-T03":["review-0","review-1"],"AD-24-S06-T04":["A","B","C","D"],"AD-24-S07-T01":["A","B","C","D"]};
for(const id of ["AD-24-S06-T08","AD-24-S07-T04","AD-24-S07-T08"])contactKeys[id]=["A","B","C","D"];
const changed=Object.fromEntries(Object.entries({...intakeChanges,...adultSafetyChanges}).map(([id,rows])=>[id,Object.keys(rows)]));
Object.assign(changed,contactKeys);
function library(root) {
  const publicDir=path.join(root,"prototypes/phase-01-foundation/public");
  const mod=n=>import(pathToFileURL(path.join(publicDir,"campaign",n)).href);
  const json=(...parts)=>JSON.parse(fs.readFileSync(path.join(publicDir,...parts),"utf8"));
  const cases=new Map();
  return Promise.all([mod("model.mjs"),mod("case-loader.mjs")]).then(([model,loader])=>({
    model, async session(turn) {
      const id=turn.slice(0,5);
      if(!cases.has(id)) cases.set(id,await loader.prepareCampaignCase(json("campaign-data","adult",id+".json"),n=>json("campaign",n)));
      return cases.get(id).sessions.find(s=>s.id===turn.slice(0,9));
    }
  }));
}
const current=await library(checkout);
const newer=sample?await library(sample):null;
const keys=["text","reply","feedback","chartEntry","repairLine","repairReply","repairChart","agreement","reviewAlternative"];
const specs=[],diffs=[],source=[];
const brief=t=>t?.split(/\s+/).slice(0,6).join(" ") || "";
const mark=async (turn,option,context={},previousPicks={},description="",followingPicks={})=>{
  const v={...current.model.makeVisit(null,11),reviewVersion:267,...context,picks:{...previousPicks}};
  const raw=await current.session(turn);
  const effective=current.model.sessionForVisit(raw,v);
  const t=effective.turns.find(t=>t.id===turn);
  assert.ok(t,`Missing ${turn} ${JSON.stringify(context)}`);
  const before={...v,reviewVersion:265};
  const old=current.model.playableTurn(t,before);
  const room=current.model.playableTurn(t,v);
  const oldOption=old.options.find(o=>o.id===option),choice=room.options.find(o=>o.id===option);
  assert.ok(choice,`${turn}/${option}`);
  if(newer){
    const n={...v,reviewVersion:266};
    const newerSession=newer.model.sessionForVisit(await newer.session(turn),n);
    const newerTurn=newer.model.playableTurn(newerSession.turns.find(r=>r.id===turn),n);
    const newerOption=newerTurn.options.find(o=>o.id===option);
    if(newerTurn.client!==old.client || keys.some(k=>(oldOption?.[k]??null)!==(newerOption?.[k]??null))){
      diffs.push({turn,option,context,diff:Object.fromEntries([["cue",old.client,newerTurn.client],...keys.map(k=>[k,oldOption?.[k]??null,newerOption?.[k]??null])].filter(([,a,b])=>a!==b).map(([k,a,b])=>[k,{build265:a,local266:b}]))});
    }
  }
  const chosen={...v,picks:{...v.picks,[turn]:option}};
  const updated=current.model.sessionForVisit(raw,chosen);
  const next=updated.turns[updated.turns.findIndex(t=>t.id===turn)+1]?.id||"note";
  const actualEntries=current.model.clinicalEntries(updated,chosen);
  if (turn.startsWith("AD-24-S06") && turn<"AD-24-S06-T04") assert.ok(adultAdministrativeVisit(raw,chosen));
  if(choice.chartEntry)assert.ok(actualEntries.includes(choice.chartEntry));
  if(choice.repairChart && !actualEntries.includes(choice.repairChart)){
    const repaired={...chosen,repairs:{[turn]:option}};
    assert.ok(current.model.clinicalEntries(updated,repaired).includes(choice.repairChart));
  }
  let chart=choice.chartEntry||choice.repairChart;
  const renderedReply=turn==="AD-24-S06-T03" && option==="review-0" ? "دو شب تا چهار صبح کار کردم" : brief(choice.reply);
  specs.push({turn,option,reply:renderedReply,feedback:brief(choice.feedback),chart:chart?[brief(chart)]:[],next,
    expected:description||choice.feedback||"بازخورد و ثبت متناسب با انتخاب واقعی",previousPicks,followingPicks,context});
  source.push({id:turn+"/"+option,context:description,next,changed:keys.filter(k=>choice[k]!==oldOption?.[k]),
    before:oldOption?.text,after:choice.text,reply:choice.reply,feedback:choice.feedback,chart:choice.chartEntry||"",repairChart:choice.repairChart||""});
};
const T="AD-24-S06-T0", consent={pouyanCallAllowed267:true};
for(const [turn,options] of Object.entries(changed)){
  let context={},prev={};
  if(turn.startsWith(T)){
    context=consent;
    for(let i=1;i<Number(turn.at(-1));i++)prev[T+i]=i===3?"review-0":"A";
  }
  for(const option of options)await mark(turn,option,context,prev);
}
await mark(T+"1","A",{pouyanCallAllowed267:false},{},"توافق ثبت نشده؛ بررسی بدون تماس و ادامهٔ درمان");
await mark("AD-20-S04-T01","D",{priorEvidence:{turn:"AD-20-S03-T07",pick:"A",text:"بهرام پذیرفت خواب شب و میزان هوشیاری روز را برای مرور مشترک ثبت کند."},interval:"unknown",adultExerciseReport:"unknown",priorAgreement:"بهرام پذیرفت خواب شب و میزان هوشیاری روز را برای مرور مشترک ثبت کند."},{},"در مسیر توافق قبلی نیز تغییر دارو به درمانگر نسبت داده نمی‌شود");
const granted={complete:true,reviewVersion:265,picks:{"AD-24-S01-T13":"A"}};
assert.equal(adultPilotContext("AD-24",5,{visits:{0:granted}}).pouyanCallAllowed267,true);
for(const v of [null,{...granted,simulated:true},{...granted,complete:false},{...granted,picks:{"AD-24-S01-T13":"D"}}]){
  assert.equal(adultPilotContext("AD-24",5,{visits:{0:v}}).pouyanCallAllowed267,false);
}
const finished={complete:true,reviewVersion:267,...consent,picks:{[T+1]:"A",[T+2]:"A",[T+3]:"review-0",[T+4]:"A","AD-24-S06-T12":"A"}};
assert.equal(adultPilotHold("AD-24",6,{visits:{5:finished}}),"");
assert.ok(adultPilotHold("AD-24",6,{visits:{5:{...finished,picks:{...finished.picks,"AD-24-S06-T12":"B"}}}}));
assert.ok(adultAdministrativeVisit({id:"AD-24-S06"},finished));
assert.equal(adultAdministrativeVisit({id:"AD-24-S06"},{...finished,picks:{...finished.picks,[T+5]:"A"}}),false);
for (const [i,alternative] of [[1,"B"],[2,"C"],[3,"review-1"],[4,"B"]]){
  assert.ok(adultPilotHold("AD-24",6,{visits:{5:{...finished,picks:{...finished.picks,[T+i]:alternative}}}}));
}
fs.writeFileSync(path.join(dir,"adult-browser-specs.json"),JSON.stringify(specs,null,2)+"\n");
fs.writeFileSync(path.join(dir,"adult-matched-source.json"),JSON.stringify(source,null,2)+"\n");
if(newer)fs.writeFileSync(path.join(dir,"adult-unpublished-266-differences.json"),JSON.stringify(diffs,null,2)+"\n");
console.log(specs.length+" source branch/context checks; "+diffs.length+" different unpublished 266 branch/context rows");
