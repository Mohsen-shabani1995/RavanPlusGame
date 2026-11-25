// Each possible current choice is applied separately. Other earlier choices
// use the runtime reference state, matching the baseline in inventory-249.
import {readFile,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
const web=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const read=async path=>JSON.parse((await readFile(new URL(path,web),"utf8")).replace(/^\uFEFF/u,""));
const normal=text=>(text || "").replace(/[«»"“”'؟?!،,:؛.()\s\u200c]+/gu," ").trim();
const catalog=await read("campaign-data/index.json");
const counts={cases:0,sessions:0,betweenSessionBoundaries:0,adjacentTurns:0,optionNextPairs:0,
  nextOpeningVariesByOption:0,sameResponseAndNextOpening:0,sameCurrentAndNextOpening:0,
  farewellBeforeNext:0,authorVoiceOnlyCandidates:0,childTurnStartingWithTherapist:0};
const examples={};
const hits={};
const requested=new Set(process.argv.slice(2).filter(arg=>!arg.startsWith("--")));
const print=(tag,row)=>{
  if(tag!=="requested")(hits[tag]??=[]).push(row.id);
  if(!examples[tag])examples[tag]=[];
  if(examples[tag].length<12 || requested.has(row.id))examples[tag].push(row);
};
const firstCounts=new Map(),lastCounts=new Map();
function note(map,turn,caseId){
  const key=normal(turn?.client);
  if(!key || key.length<30)return;
  const row=map.get(key)||{text:key,visits:0,cases:new Set(),example:turn.id};
  row.visits++;row.cases.add(caseId);map.set(key,row);
}
for(const entry of catalog.cases){
  counts.cases++;
  const data=await prepareCampaignCase(await read("campaign-data/"+entry.path),name=>read("campaign/"+name));
  counts.betweenSessionBoundaries+=Math.max(0,data.sessions.length-1);
  for(const raw of data.sessions){
    counts.sessions++;
    const baseline=makeVisit(null,4),s=sessionForVisit(raw,baseline);
    const turns=s.turns.map(t=>playableTurn(t,baseline));
    note(firstCounts,turns[0],entry.id);note(lastCounts,turns.at(-1),entry.id);
    for(const [i,t] of turns.entries()){
      const next=s.turns[i+1], nextOpenings=new Set();
      if(entry.trackId==="child" && /^\s*(?:درمانگر|سوپروایزر|دکتر شعبانی)\s*[:：]/u.test(t.client || "")){
        counts.childTurnStartingWithTherapist++;
        print("childSpeaker",{id:t.id,source:t.source,client:t.client,firstChoice:t.options[0]?.text});
      }
      if(next)counts.adjacentTurns++;
      if(next && normal(t.client).length>=30 && normal(t.client)===normal(turns[i+1].client)){
        counts.sameCurrentAndNextOpening++;
        print("sameOpening",{id:t.id,next:next.id,text:t.client});
      }
      for(const opt of t.options){
        const id=t.id+"/"+opt.id;
        const v={...baseline,picks:{[t.id]:opt.id},copy243:{[t.id]:true},reviewedPicks:{[t.id]:true}};
        const after=next?playableTurn(next,v):null;
        const row={id,source:t.source,client:t.client,choice:opt.text,reply:opt.reply || "",replyKind:opt.replyKind || "",next:after?.id,nextClient:after?.client,nextDirection:after?.direction};
        if(requested.has(id))print("requested",row);
        const r=normal(opt.reply);
        if(r && !/[«»]/u.test(opt.reply) && /^(?:گام اصلاحی|پیامد (?:بالینی|وضعیت|انتخاب)|تحلیل |درمانگر (?:باید|با این انتخاب)|این گزینه |این پاسخ (?:باعث|نشان)|انتخاب این گزینه|گزینه [A-D] |مداخله در فاز|تکنیک اشتباه|ارزیابی اشتباه|تشخیص نادرست)/u.test(r)){
          counts.authorVoiceOnlyCandidates++;
          print("editorial",row);
        }
        if(!after)continue;
        counts.optionNextPairs++;
        const opening=normal(after.client);
        nextOpenings.add(opening);
        if(r.length>=30 && r===opening){
          counts.sameResponseAndNextOpening++;
          print("echo",row);
        }
        if(/(?:خداحافظ[.!،»\s]*$|خدانگهدار[.!،»\s]*$|اتاق را ترک می‌کند|از اتاق خارج می‌شود)/u.test(opt.reply || "")){
          counts.farewellBeforeNext++;
          print("farewell",row);
        }
      }
      if(nextOpenings.size>1)counts.nextOpeningVariesByOption++;
    }
  }
}
function most(map){
  return [...map.values()].filter(row=>row.cases.size>=3).sort((a,b)=>b.visits-a.visits)
    .slice(0,5).map(row=>({...row,cases:row.cases.size}));
}
console.log(JSON.stringify({counts,first:most(firstCounts),last:most(lastCounts)}));
if(process.argv.includes("--write") || process.argv.includes("--check")){
  const file=new URL("../../docs/content-revision/round-249/ADJACENCY-INDEX.json",import.meta.url);
  const contents=JSON.stringify({counts,first:most(firstCounts),last:most(lastCounts),candidateLocations:hits},null,2)+"\n";
  if(process.argv.includes("--check"))assert.equal(await readFile(file,"utf8"),contents);
  else await writeFile(file,contents);
}
for(const [tag,rows] of Object.entries(examples))for(const row of rows){
  if(requested.size && tag!=="requested")continue;
  console.log(tag,JSON.stringify(row));
}
