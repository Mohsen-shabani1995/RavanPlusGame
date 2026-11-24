import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {clinicalEntries,makeVisit,prepareCase,selections,sessionForVisit} from "../../public/campaign/model.mjs";
import {applySepehrContent} from "../../public/campaign/sepehr.mjs";
import {applySceneCopy} from "../../public/campaign/session-clock.mjs";

const data=async path=>JSON.parse(await readFile(new URL("../../public/"+path,import.meta.url),"utf8"));
const source=await data("campaign-data/child/CH-28.json");
const legacy=prepareCase(applySceneCopy(structuredClone(source))).sessions[4];
const expanded=prepareCase(applySceneCopy(applySepehrContent(source,await data("campaign/sepehr-content.json")))).sessions[4];
expanded.previousScript=legacy;
const saved={seed:8,started:true,cursor:1,picks:{[legacy.turns[0].id]:legacy.turns[0].options[0].id},note:"یادداشت پیشین"};
for(const complete of [false,true]){
  const visit={...saved,complete};
  const current=sessionForVisit(expanded,visit);
  assert.equal(current,legacy);
  assert.equal(selections(current,visit)[0].picked.reply,legacy.turns[0].options[0].reply);
  assert.deepEqual(clinicalEntries(current,visit),[]);
  assert.equal(visit.note,"یادداشت پیشین");
}
assert.equal(sessionForVisit(expanded,makeVisit(saved,7)).turns.length,10);
assert.deepEqual(clinicalEntries(expanded,{...saved,clinicalEntries:["گزارش ثبت‌شده"]}),["گزارش ثبت‌شده"]);
console.log("Old in-progress and archived visits retain their dialogue, notes and evidence. The next visit uses the revised script.");
