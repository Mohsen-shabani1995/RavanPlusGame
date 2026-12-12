// Resume QA from complete paired receipts. Keep successful rows while retrying a failed case.
import {readFile,writeFile} from "node:fs/promises";
import {runBranches} from "./branch-browser.mjs";
const here=new URL("./",import.meta.url),adult=new URL("../../../../qa/pilot-267/",here);
const groups={
  adult:[adult,["adult-browser-specs.json"],["adult-contact-extra-live.json"]],
  child:[here,["child-spec.json","child-extra-spec.json","child-stop-spec.json"],[]],
  couples:[here,["couples-spec.json"],[]],
  preserved:[here,["child-preserve-spec.json","child-sepehr-spec.json"],[]]
};
const which=process.argv[2];
if(!groups[which])throw Error("Expected adult, child, couples or preserved");
const [dir,inputs,extras]=groups[which];
const get=async f=>JSON.parse(await readFile(new URL(f,dir),"utf8"));
const optional=async f=>{try{return await get(f)}catch(e){if(e.code==="ENOENT")return [];throw e}};
const files=[which+"-live.json",which+"-remaining-live.json",...extras];
const all=(await Promise.all(inputs.map(get))).flat();
// The same named choice may be tested with different prior disclosures.
const key=(t,o,n,expected)=>JSON.stringify([t,o,n||"",expected||""]);
const receiptKey=r=>key(r.turn,r.option,r.fixture,r.first?.required??r.expected);
const specKey=s=>key(s.turn,s.option,s.name,s.expected);
const rows=new Map();
for(const f of files)for(const r of await optional(f)){
  const k=receiptKey(r);
  if(!rows.has(k)||(!r.error&&r.sameStartExceptSeed))rows.set(k,r);
}
const missing=all.filter(s=>{const r=rows.get(specKey(s));return !r||r.error||!r.sameStartExceptSeed});
console.log(which+": "+missing.length+" of "+all.length+" to run");
const intermediate=which+"-remaining-live.json";
await writeFile(new URL(which+"-live.json",dir),JSON.stringify([...rows.values()],null,2)+"\n");
try{
  if(missing.length)await runBranches(missing,new URL(intermediate,dir));
}finally{
  for(const r of await optional(intermediate)){const k=receiptKey(r);if(!rows.has(k)||rows.get(k).error||!r.error)rows.set(k,r)}
  const result=all.map(s=>rows.get(specKey(s))||{turn:s.turn,option:s.option,fixture:s.name||"",expected:s.expected||"",error:"No completed run"});
  await writeFile(new URL(which+"-live.json",dir),JSON.stringify(result,null,2)+"\n");
  console.log(which+": "+result.filter(r=>!r.error).length+" passed, "+result.filter(r=>r.error).length+" incomplete");
}
