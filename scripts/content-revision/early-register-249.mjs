import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const root=new URL("../../",import.meta.url);
const text=async path=>(await readFile(new URL(path,root),"utf8")).replace(/^\uFEFF/,"");
const json=async path=>JSON.parse(await text(path));
const snapshot="docs/content-revision/round-239/current-text/";
const source=await json(snapshot+"SOURCE-MANIFEST.json");
const sourceHashes=[];
for(const m of source.sourceFiles){
  const raw=await readFile(new URL(m.path,root)), normalized=Buffer.from(raw.toString("utf8").replaceAll("\r\n","\n"));
  const sha=x=>createHash("sha256").update(x).digest("hex");
  sourceHashes.push({path:m.path,matches:sha(raw)===m.sha256||sha(normalized)===m.sha256});
}
const chapters=[];
for(let ch=1;ch<=4;ch++){
  const d=await json(snapshot+"chapter-0"+ch+".json"), rows=new Map();
  function add(id,person,variant,turns,conditional=false){
    const r=rows.get(id)||{id,person,conditional,profiles:0,turnIds:new Set(),choiceIds:new Set(),missingReply:new Set(),missingRationale:new Set(),minTurns:Infinity,maxTurns:0};
    r.profiles++; r.minTurns=Math.min(r.minTurns,turns.length);r.maxTurns=Math.max(r.maxTurns,turns.length);
    for(const t of turns){
      assert.ok(t.id);r.turnIds.add(t.id);
      for(const [i,o] of (t.choices||[]).entries()){
        const key=t.id+"/"+(o.id??(i+1));
        r.choiceIds.add(key);
        const reply=typeof o==="string"?t.responses?.[i]:o.response??o.reply;
        if(typeof reply!=="string"||!reply.trim())r.missingReply.add(key);
        // For the separate intake array, branch-linked supervision is generated
        // later from frozen history; its absence on the static string is not a missing rationale.
        if(typeof o!=="string" && !String(o.feedback??o.reason??o.supervisorReason??"").trim())r.missingRationale.add(key);
      }
    }
    rows.set(id,r);
  }
  if(ch===1)for(const p of d.initial)add("P1-NIL-01","نیلوفر",p.path,p.nodes);
  if(ch<4)for(const e of [...d.encounters,...(d.legacyPrior||[])])add(e.id||e.key,e.client,e.path,e.nodes||e.turns);
  else{
    const schedule=await json("prototypes/phase-01-foundation/src/phaseFourAuthored/SCHEDULE-R233.json");
    const byId=new Map(schedule.slots.map(s=>[s.id,s]));
    for(const {data:c} of d.cases)for(const s of c.sessions){
      add(s.id,c.displayName,"authored",s.turns,byId.get(s.id).kind!=="base");
      rows.get(s.id).sourceConditional=!!s.conditional;
    }
  }
  chapters.push({chapter:ch,revision:d.currentRevision,scheduledPotential:rows.size,
    encounters:[...rows.values()].map(({choiceIds,turnIds,missingReply,missingRationale,...r})=>({...r,turnIds:[...turnIds],choiceCount:choiceIds.size,missingReply:[...missingReply],missingRationale:[...missingRationale]}))});
}
assert.deepEqual(chapters.map(c=>c.scheduledPotential),[12,20,26,68]);
const kb=await text("docs/content-revision/round-239/sources/SOURCE-CONSTRAINTS.md");
const sectionNames=[...kb.matchAll(/^### (.+?) · (.+)\r?\n\s*([^\r\n]+)/gm)];
const p="prototypes/phase-01-foundation/public/", ix=await json(p+"campaign-data/index.json"), adm=await json(p+"campaign/admissions.json");
const pairs=ix.cases.filter(c=>c.trackId==="adult").map(c=>{
  const original=sectionNames.find(row=>row[1].trim()===c.title);
  return {name:c.title,campaign:c.id,campaignSource:adm[c.id].source,campaignIntake:adm[c.id].brief,
    earlierSourceId:original?.[2].trim()??null,earlierSourceSummary:original?.[3].trim()??null};
});
const out={method:"Separate detailed adult route. Ch1-3 ID union across recorded sample histories in R239 export; ch4 raw authored turn IDs (runtime adds guarded per-encounter frames). Potential appointments include alternatives; these are not added to campaign's 813 visits. Same-name pairs require provenance review and do not establish identity or diagnosis.",sourceHashes,chapters,adultSameNameComparison:pairs};
const url=new URL("docs/content-revision/round-249/EARLY-ADULT-IDS.json",root),result=JSON.stringify(out,null,2)+"\n";
if(process.argv.includes("--write"))await writeFile(url,result);else assert.equal(await readFile(url,"utf8"),result);
console.log(JSON.stringify({hashes:sourceHashes,chapters:chapters.map(c=>[c.chapter,c.scheduledPotential,c.encounters.reduce((n,r)=>n+r.turnIds.length,0),c.encounters.filter(r=>r.conditional).length,c.encounters.reduce((n,r)=>n+r.choiceCount,0),c.encounters.reduce((n,r)=>n+r.missingReply.length,0),c.encounters.reduce((n,r)=>n+r.missingRationale.length,0)]),pairs:pairs.filter(c=>c.earlierSourceId).length}));
