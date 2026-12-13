// Usage with Node 24: node qa/ad09/match.mjs <directory of the unmodified review CSVs>
// Read both committed trees without checking them out or loading the candidate.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {registerHooks} from "node:module";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const packet=process.argv[2];
assert.ok(packet,"Supply the unzipped AD-09 review packet directory");
const root=fileURLToPath(new URL("../../../../",import.meta.url));
const base="prototypes/phase-01-foundation/public/";
const revisions={265:"8775970148165399b62a66ffaed429a6078c3da3",268:"1024daa459e17d21b26907b0bea38beccf71b922"};
const hash=value=>createHash("sha256").update(value).digest("hex");
const normalize=text=>(text??"").normalize("NFC").replace(/\s+/gu," ").trim();
const differences=(left,right)=>Object.keys(left).filter(k=>normalize(left[k])!==normalize(right[k]));
function csv(relative){
  const source=readFileSync(join(packet,relative),"utf8").replace(/^\uFEFF/,"");
  const rows=[];
  let field="",row=[],quoted=false;
  for(let i=0;i<=source.length;i++){
    const ch=source[i]??"\n";
    if(ch==='"'){
      if(quoted && source[i+1]==='"'){field+='"';i++;}
      else quoted=!quoted;
    }else if(!quoted && (ch===","||ch==="\n")){
      row.push(field.replace(/\r$/,""));field="";
      if(ch==="\n"){if(row.length>1)rows.push(row);row=[];}
    }else field+=ch;
  }
  const columns=rows.shift();
  return rows.map(r=>{
    assert.equal(r.length,columns.length,relative);
    return Object.fromEntries(columns.map((key,i)=>[key,r[i]]));
  });
}
const git=(args,input)=>execFileSync("git",args,{cwd:root,input,maxBuffer:64*1024*1024});
function snapshot(commit){
  const listing=git(["ls-tree","-r",commit,"--",base+"campaign",base+"campaign-data/adult/AD-09.json"]).toString();
  const paths=listing.trim().split("\n").map(s=>s.split("\t")[1]).filter(path=>/\.(?:mjs|js|json)$/.test(path));
  const pack=git(["cat-file","--batch"],paths.map(path=>commit+":"+path+"\n").join(""));
  const files=new Map();
  let offset=0;
  for(const path of paths){
    const start=pack.indexOf(10,offset)+1;
    const size=Number(pack.toString("utf8",offset,start-1).split(" ")[2]);
    assert.ok(Number.isSafeInteger(size));
    files.set(path.slice(base.length),pack.toString("utf8",start,start+size));
    offset=start+size+1;
  }
  return files;
}

async function effective(version){
  const files=snapshot(revisions[version]);
  const url="ad09://build-"+version+"/campaign/";
  const hooks=registerHooks({
    resolve(spec,context,next){
      if(spec.startsWith(url))return {url:spec,shortCircuit:true};
      if(context.parentURL?.startsWith(url) && spec.startsWith("."))return {url:new URL(spec,context.parentURL).href,shortCircuit:true};
      return next(spec,context);
    },
    load(spec,context,next){
      if(!spec.startsWith(url))return next(spec,context);
      const source=files.get(new URL(spec).pathname.slice(1));
      assert.ok(source,spec);
      return {format:"module",source,shortCircuit:true};
    }
  });
  try{
    const {prepareCampaignCase}=await import(url+"case-loader.mjs");
    const {makeVisit,sessionForVisit,playableTurn,needsReview}=await import(url+"model.mjs");
    const source=files.get("campaign-data/adult/AD-09.json");
    const data=await prepareCampaignCase(JSON.parse(source));
    const conditional=data.gaps.find(g=>g.session===2 && g.turn===8);
    assert.equal(conditional.reason,"conditionalScene");
    assert.ok(data.sessions[1].sourceScenes.some(s=>s.source===conditional.source));
    // Reproduce the saved edition's supervision fallback without interpreting
    // a generic turn-level annotation as option-specific therapist feedback.
    const ui=files.get("campaign/campaign.js");
    const alternativeText=ui.match(/guidance="([^"]+)"\+alternative.text\+"([^"]+)"/);
    const standard=ui.match(/else guidance="([^"]+)"/);
    assert.ok(alternativeText && standard);
    const byId=new Map();
    for(const original of data.sessions){
      const visit={...makeVisit(null,17),reviewVersion:Number(version)};
      const session=sessionForVisit(original,visit);
      for(const [i,sourceTurn] of session.turns.entries()){
        const turn=playableTurn(sourceTurn,visit);
        const target=session.turns[i+1]?.id??session.id+"/note";
        for(const picked of turn.options){
          const alternative=turn.options.find(opt=>opt.quality==="optimal" && !opt.pendingClinicalReview && opt.id!==picked.id);
          const supervision=picked.feedback || (needsReview({turn,picked}) && alternative
            ? alternativeText[1]+alternative.text+alternativeText[2] : standard[1]);
          const id=turn.id+"/"+picked.id;
          assert.ok(!byId.has(id));
          byId.set(id,{visited_cue:turn.client,choice:picked.text,response:picked.reply,chart:picked.chartEntry??"",target,after_repair:target,supervision});
        }
      }
    }
    return {byId,conditional,sourceSha256:hash(source)};
  }finally{hooks.deregister();}
}

const manifest=csv("case_manifest_265/AD-09.csv");
const passes=[16,17,18].flatMap(n=>csv("manual_option_pass_"+n+".csv"));
const annotations=new Map(passes.map(row=>[row.option_key,row]));
assert.equal(manifest.length,99);
assert.equal(annotations.size,99);
assert.equal(passes.length,99);
const old=await effective("265");
const current=await effective("268");
const ids=manifest.map(x=>x.option_key);
assert.deepEqual([...old.byId.keys()].sort(),ids.toSorted());
assert.deepEqual([...current.byId.keys()].sort(),ids.toSorted());
const rows=manifest.map(m=>{
  const id=m.option_key,manual=annotations.get(id);
  assert.equal(m.variant,manual.variant,id);
  const annotated={choice:manual.choice_text,response:manual.reply,supervision:manual.supervision,
    chart:manual.chart_entry,target:manual.target,after_repair:manual.after_repair,proposed_change:manual.recommendation};
  const oldValues=old.byId.get(id),currentValues=current.byId.get(id);
  const csvDiff=differences(annotated,m);
  const manifestDiff=differences(oldValues,m);
  const revisionDiff=differences(oldValues,currentValues);
  const status=manifestDiff.length || csvDiff.length?"unresolved":revisionDiff.length?"changed":"present";
  return {id,source:m.variant,pass:m.annotation_batch.slice(-2),target:currentValues.target,status,
    ...(csvDiff.length?{csvDiff}:{}),...(manifestDiff.length?{manifestDiff}:{}),...(revisionDiff.length?{revisionDiff}:{})};
});
const summary=Object.fromEntries(["present","changed","unresolved"].map(status=>[status,rows.filter(r=>r.status===status).length]));
assert.ok(manifest.every(m=>m.archive_sha===manifest[0].archive_sha));
const report={revisions,manifestArchiveSha256:manifest[0].archive_sha,
  manifestCsvSha256:hash(readFileSync(join(packet,"case_manifest_265/AD-09.csv"))),
  sourceSha256:{265:old.sourceSha256,268:current.sourceSha256},
  scope:"AD-09 baseline context only. Cue, choice, reply, chart, next ID, post-repair destination and displayed supervision. Source comparison, not browser QA.",
  conditional:current.conditional,summary,rows};
writeFileSync(new URL("match.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
console.log(summary,rows.filter(r=>r.status!=="present").slice(0,6));
if(process.argv.includes("--delivery")){
  assert.equal(summary.present,99);
  const {writeDelivery}=await import("./delivery.mjs");
  writeDelivery(current.byId);
}
