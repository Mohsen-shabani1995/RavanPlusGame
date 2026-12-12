// Merge only fully observed runs. Preserve failures separately in the browser's raw output.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {fileURLToPath} from "node:url";
const dir=path.dirname(fileURLToPath(import.meta.url));
const specs=JSON.parse(fs.readFileSync(path.join(dir,"adult-browser-specs.json"),"utf8"));
const evidence=[];
if(process.argv.includes("--run-missing")){
  const {runBranches}=await import("../../prototypes/phase-01-foundation/qa/pilot-267/branch-browser.mjs");
  const key=(s,expected)=>JSON.stringify([s.turn,s.option,expected]);
  const results=new Map();
  const full=r=>r.sameStartExceptSeed&&r.twoOrders&&r.first?.reloaded&&r.second?.reloaded&&r.first.chartVisible&&r.second.chartVisible;
  for(const name of ["adult-contact-extra-live.json","adult-live.json"]){
    const p=path.join(dir,name);if(!fs.existsSync(p))continue;
    for(const r of JSON.parse(fs.readFileSync(p,"utf8")))if(full(r))results.set(key(r,r.first.required),r);
  }
  const remaining=specs.filter(s=>!results.has(key(s,s.expected)));
  const scratch=fs.mkdtempSync(path.join(os.tmpdir(),"ravanplus-adult-pilot-"));
  const target=path.join(dir,"adult-live.json");
  const flush=()=>{
    const rows=specs.map(s=>results.get(key(s,s.expected))).filter(Boolean);
    fs.writeFileSync(target+".partial",JSON.stringify(rows,null,2)+"\n");
    fs.renameSync(target+".partial",target);
  };
  flush();
  console.log("Verified before run",results.size,"remaining",remaining.length);
  try{
    for(let start=0;start<remaining.length;start+=4){
      const chunk=remaining.slice(start,start+4);
      const p=path.join(scratch,"batch.json");
      try{await runBranches(chunk,p)}catch(e){console.error(e.message)}
      if(!fs.existsSync(p))continue;
      const rows=JSON.parse(fs.readFileSync(p,"utf8"));fs.unlinkSync(p);
      for(const row of rows){
        const expected=row.first?.required??chunk.find(s=>s.turn===row.turn&&s.option===row.option)?.expected;
        results.set(key(row,expected),row.error?{...row,expected}:row);
      }
      flush();
      console.log("Verified",Array.from(results.values()).filter(full).length,"of",specs.length);
    }
  }finally{fs.rmSync(scratch,{recursive:true,force:true})}
}
for(const name of ["adult-live.json","adult-contact-extra-live.json","adult-final-live.json","adult-retry-live.json"]){
  const p=path.join(dir,name);
  if(!fs.existsSync(p)) continue;
  for(const r of JSON.parse(fs.readFileSync(p,"utf8")))evidence.push({...r,source:name});
}
function outcome(spec){
  const rows=evidence.filter(r=>r.turn===spec.turn && r.option===spec.option);
  const live=rows.filter(r=>!r.error && r.first?.required===spec.expected).at(-1);
  if(!live) return {turn:spec.turn,option:spec.option,expected:spec.expected,error:rows.find(r=>r.error)?.error||"تست زنده انجام نشد"};
  const {first,second}=live;
  if(!live.sameStartExceptSeed || !live.twoOrders || !first.reloaded || !second.reloaded || !first.chartVisible || !second.chartVisible)throw Error(spec.turn+" incomplete");
  if(spec.turn==="AD-24-S06-T04" && spec.option!=="A" && first.nextId!=="note")throw Error("Unconfirmed return advanced");
  if(spec.turn==="AD-24-S06-T03" && spec.option==="review-1" && first.chartEntries.some(s=>s.includes("پویان بعداً خودش تلفن کرد")))throw Error("Invented reply");
  if(spec.turn==="AD-24-S06-T01" && !spec.context.pouyanCallAllowed267 && first.chartEntries.some(s=>s.includes("درمانگر طبق موافقت پیشین")))throw Error("Invented consent");
  if(spec.turn==="AD-20-S04-T01" && !first.repair)throw Error("Medication boundary unrepaired");
  if(spec.turn==="AD-18-S02-T05" && spec.option!=="A" && !first.repair)throw Error("Safety question skipped");
  return {turn:spec.turn,option:spec.option,expected:spec.expected,source:live.source,
    order:first.order,alternateOrder:second.order,next:first.nextId,actualReply:first.reaction,actualFeedback:first.supervision,
    chart:first.chartEntries,reloaded:true,hash:first.inputHash};
}
const result=specs.map(outcome);
const errors=result.filter(r=>r.error);
fs.writeFileSync(path.join(dir,"adult-live-review.json"),JSON.stringify(result,null,2)+"\n");
const retries=specs.filter((_,i)=>result[i].error);
fs.writeFileSync(path.join(dir,"adult-retry-specs.json"),JSON.stringify(retries,null,2)+"\n");
console.log(JSON.stringify({planned:specs.length,passed:result.length-errors.length,missingOrFailed:errors.length,
  failures:errors.map(e=>[e.turn,e.option,e.error.split("\n")[0]])}));
