import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {cleanSpokenCopy} from "../../public/campaign/spoken-copy.mjs";
import {useSourceSupervision} from "../../public/campaign/source-supervision.mjs";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {makeVisit,sessionForVisit,playableTurn} from "../../public/campaign/model.mjs";

const base=new URL("../../public/",import.meta.url);
const load=async path=>JSON.parse(await readFile(new URL(path,base),"utf8"));
for(const [id,number,oldLength,newLength] of [["CP-17",12,0,10],["CP-18",6,9,10]]){
  const item=await prepareCampaignCase(await load("campaign-data/couples/"+id+".json"),n=>load("campaign/"+n));
  const session=item.sessions[number-1];
  assert.equal(sessionForVisit(session,{reviewVersion:244,complete:true,picks:{}}).turns.length,oldLength);
  assert.equal(sessionForVisit(session,{started:true,picks:{}}).turns.length,oldLength);
  assert.equal(sessionForVisit(session,makeVisit(null,4)).turns.length,newLength);
}
const data=await load("campaign-data/child/CH-16.json");
const turn=data.sessions[0].turns[0];
const before=structuredClone(turn);
const actual=useSourceSupervision(turn,turn).options;
assert.ok(actual.find(o=>o.id==="A").feedback.includes("اعتبار") || actual.find(o=>o.id==="A").feedback.includes("اتحاد"));
assert.equal(actual.find(o=>o.id==="C").feedback,turn.options.find(o=>o.id==="C").feedback);
assert.deepEqual(turn,before);
const alternative={...turn,options:turn.options.map(o=>({...o,text:"یک گفتار تازه"}))};
assert.equal(useSourceSupervision(alternative,turn),alternative);
const technical=await load("campaign-data/adult/AD-07.json");
const closing=technical.sessions[0].turns.find(t=>t.id==="AD-07-S01-T15");
const now=playableTurn(closing,makeVisit(null,4)),then=playableTurn(closing,{...makeVisit(null,4),reviewVersion:244});
assert.doesNotMatch(now.options.find(o=>o.id==="A").reply,/session_1_status/);
assert.match(then.options.find(o=>o.id==="A").reply,/session_1_status/);
const example={options:[{text:"مدت ۵-۶ ساعت",reply:"—"},{text:"پرسش (partial)",reply:"«قطعاً ۲۰ درصد.»"}]};
assert.deepEqual(cleanSpokenCopy(example).options,[{text:"مدت ۵-۶ ساعت",reply:""},{text:"پرسش",reply:"«قطعاً ۲۰ درصد.»"}]);
console.log("Source-specific feedback, protected histories, clean spoken copy and expanded couple visits passed.");
