import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
const qa=new URL("./",import.meta.url),here=new URL("../../public/",qa);
const specs=JSON.parse(await readFile(new URL("course-spec.json",qa)));
async function capture(root,edition){
  const {makeVisit,playableTurn,sessionForVisit,clinicalEntries}=await import(new URL("campaign/model.mjs",root));
  const {prepareCampaignCase}=await import(new URL("campaign/case-loader.mjs",root));
  const data=async path=>JSON.parse(await readFile(new URL(path,root)));
  const rows=[];
  for(const s of specs){
    const id=s.turn.slice(0,5),n=Number(s.turn.slice(7,9))-1;
    const c=await prepareCampaignCase(await data("campaign-data/couples/"+id+".json"));
    const visit={...makeVisit(null,11),reviewVersion:edition};
    const session=sessionForVisit(c.sessions[n],visit),index=session.turns.findIndex(t=>t.id===s.turn);
    assert.ok(index>=0,s.turn);
    const t=playableTurn(session.turns[index],visit),o=t.options.find(x=>x.id===s.option);
    assert.ok(o,s.turn+" "+s.option);
    visit.picks[t.id]=o.id;
    rows.push({turn:s.turn,option:s.option,cue:t.client,choice:o.text,reply:o.reply,entry:clinicalEntries(session,visit),feedback:o.feedback,next:session.turns[index+1]?.id??"note"});
    if(edition===267){assert.ok(o.feedback);assert.ok(s.chart.every(term=>clinicalEntries(session,visit).some(x=>x.includes(term))),s.turn)}
  }
  return rows;
}
const frozen=await capture(here,265),edited=await capture(here,267);
const other=process.argv[2]?await capture(pathToFileURL(resolve(process.argv[2])+"/"),266):null;
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const result=frozen.map((row,i)=>({id:row.turn+"/"+row.option,sameOnUnpublished266:other?hash(row)===hash(other[i]):null,baseline:row,edited:edited[i],...(other && hash(row)!==hash(other[i])?{unpublished266:other[i]}:{})}));
await writeFile(new URL("course-matched-source.json",qa),JSON.stringify(result,null,2)+"\n");
console.log(result.length+" matched option IDs, "+result.filter(r=>r.sameOnUnpublished266===false).length+" differed on the separate 266 checkout");
