// Compare the effective 265 and newer working tree by stable ID before replaying 267.
// Arguments are the newer prototype directory and its edition (e.g. 266).
import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
const out=new URL("./",import.meta.url);
const [newerRoot,version]=process.argv.slice(2);
if(!newerRoot||!version)throw Error("Specify newer prototype directory and review edition");
const spec=JSON.parse(await readFile(new URL("couples-spec.json",out),"utf8"));
const extra={
 "CP-07-S01-T01":"ABCD","CP-08-S04-T01":"ABCD","CP-18-S02-T01":"ABCD",
 "CP-20-S05-T01":"ABCD","CP-20-S08-T01":"ABCD","CP-22-S06-T01":"BC",
 "CP-23-S06-T01":"ABCD","CP-23-S11-T01":"ABCD","CP-23-S13-T01":"ABCD",
 "CP-28-S04-T08":"ABCD","CP-28-S04-T09":"ABCD"
};
for(const [turn,ids] of Object.entries(extra))for(const option of ids)spec.push({turn,option});
const normalize=turn=>({cue:turn.client,options:turn.options.map(o=>({id:o.id,text:o.text,reply:o.reply,feedback:o.feedback||turn.feedback||null,chart:o.chartEntry||null,grade:o.quality??null}))});
const dir267=new URL("../../public/",out);
async function edition(dir,version){
  const model=await import(new URL("campaign/model.mjs",dir));
  const {prepareCampaignCase}=await import(new URL("campaign/case-loader.mjs",dir));
  const get=async p=>JSON.parse(await readFile(new URL(p,dir),"utf8"));
  const cache=new Map();
  return async id=>{
    const key=id.split("-").slice(0,2).join("-");
    if(!cache.has(key))cache.set(key,await prepareCampaignCase(await get("campaign-data/couples/"+key+".json"),n=>get("campaign/"+n)));
    const session=cache.get(key).sessions[Number(id.split("-")[2].slice(1))-1],visit={...model.makeVisit(null,11),reviewVersion:version};
    if(key==="CP-25")visit.picks={"CP-25-S01-T03":"C","CP-25-S01-SAFETY":"check-now"};
    const turn=model.sessionForVisit(session,visit).turns.find(t=>t.id===id);
    return turn?normalize(model.playableTurn(turn,visit)):null;
  };
}
const old=await edition(dir267,265),current=await edition(pathToFileURL(resolve(newerRoot,"public")+"/"),Number(version));
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const rows=[];
for(const {turn,option} of spec){
 const left=await old(turn),right=await current(turn);
 const select=r=>r&&{cue:r.cue,pick:r.options.find(o=>o.id===option)||null};
 const a=select(left),b=select(right);
 assert.ok(a?.pick,turn+"/"+option+" missing in 265");
 rows.push({turn,option,base265Hash:hash(a),comparedHash:hash(b),equal:hash(a)===hash(b),
   ...(!b?.pick||hash(a)!==hash(b)?{base265:a,newer:b}:{})});
}
await writeFile(new URL("couples-265-266-match.json",out),JSON.stringify({base:"8775970148165399b62a66ffaed429a6078c3da3",compareEdition:Number(version),scope:"effective cue, text, reply, feedback, chart, grade at the same entry state",rows},null,2)+"\n");
console.log(rows.length+" compared; differences "+rows.filter(r=>!r.equal).length);
