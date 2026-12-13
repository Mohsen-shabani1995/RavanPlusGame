import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {playableTurn, makeVisit, sessionForVisit} from "../../public/campaign/model.mjs";

const read=async url=>JSON.parse(await readFile(url,"utf8"));
const baselines=await read(new URL("../../../../qa/pilot-267/adult-browser-specs.json",import.meta.url));
const pub=new URL("../../public/",import.meta.url);
const controls=[];
for(const id of ["AD-01","AD-02","AD-03","AD-04","AD-05"]){
  const data=await prepareCampaignCase(await read(new URL("campaign-data/adult/"+id+".json",pub)),name=>read(new URL("campaign/"+name,pub)));
  const visit={...makeVisit(null,11),reviewVersion:267};
  const get=v=>playableTurn(sessionForVisit(data.sessions[0],v).turns[0],v);
  const before=get(visit), after=get({...visit,reviewVersion:268});
  assert.deepEqual(after,before,id+" intake changed");
  for(const option of before.options){
    const archived=baselines.find(s=>s.turn===before.id && s.option===option.id);
    controls.push(archived || {turn:before.id,option:option.id,reply:option.reply,feedback:option.feedback,
      chart:option.chartEntry?[option.chartEntry]:[],expected:"کنترل حفظ پاسخ و بازخورد نوبت آغازین در نسخهٔ ۲۶۷"});
  }
}
await writeFile(new URL("intake-controls.json",import.meta.url),JSON.stringify(controls,null,2)+"\n");
console.log(controls.length+" first-turn controls identical to 267");
