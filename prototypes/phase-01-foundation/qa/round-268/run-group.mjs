// A partial rerun replaces only receipts for the named fixtures.
import assert from "node:assert/strict";
import {readFile, writeFile, unlink} from "node:fs/promises";
import {fileURLToPath} from "node:url";
process.env.PILOT_EDITION="268";
const {runBranches}=await import("../pilot-267/branch-browser.mjs");
const [group,...wanted]=process.argv.slice(2);
const specs={
  "niloufar":"niloufar-spec.json",
  "arash-raha":"../../../../qa/round-268/arash-raha-spec.json",
  "kian-mahtab":"kian-mahtab-spec.json",
  "intake":"intake-controls.json"
};
assert.ok(Object.hasOwn(specs,group),"Choose niloufar, arash-raha, kian-mahtab or intake");
const options=JSON.parse(await readFile(new URL(specs[group],import.meta.url),"utf8"));
const target=new URL(group+"-live.json",import.meta.url);
const key=(t,o,n)=>JSON.stringify([t,o,n||""]);
const specKey=s=>key(s.turn,s.option,s.name);
const rowKey=r=>key(r.turn,r.option,r.fixture);
const old=JSON.parse(await readFile(target,"utf8").catch(e=>{if(e.code==="ENOENT")return "[]";throw e;}));
const success=new Set(old.filter(r=>!r.error).map(rowKey));
const pending=options.filter(s=>!wanted.length || wanted.includes(s.turn) ||
  wanted.includes("missing")&&!success.has(specKey(s)));
if(pending.length){
  const chunk=new URL(group+"-last-run.tmp.json",import.meta.url);
  try{await runBranches(pending,fileURLToPath(chunk));}
  finally{
    const tested=JSON.parse(await readFile(chunk,"utf8"));
    const rows=new Map(old.map(r=>[rowKey(r),r]));
    for(const r of tested)rows.set(rowKey(r),r);
    await writeFile(target,JSON.stringify(options.map(s=>rows.get(specKey(s))).filter(Boolean),null,2)+"\n");
    await unlink(chunk);
  }
}
const final=JSON.parse(await readFile(target,"utf8"));
const passed=new Set(final.filter(r=>r.sameStartExceptSeed&&r.twoOrders&&r.first?.reloaded&&r.second?.reloaded&&!r.error).map(rowKey));
assert.ok(options.every(s=>passed.has(specKey(s))),"Outstanding live fixtures; see "+fileURLToPath(target));
console.log(group,passed.size,"paired live checks");
