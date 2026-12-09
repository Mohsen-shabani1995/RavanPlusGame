import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {sessionForVisit,playableTurn} from "../../public/campaign/model.mjs";
import {childDialogue258} from "../../public/campaign/child-dialogue-258.mjs";

const dataRoot=new URL("../../public/campaign-data/child/",import.meta.url);
const supplement=name=>readFile(new URL("../../public/campaign/"+name,import.meta.url),"utf8").then(JSON.parse);
const expected=new Set([1,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,28].map(n=>"CH-"+String(n).padStart(2,"0")));
let count=0,choices=0,childCount=0;
const found=new Set();
for(const filename of await readdir(dataRoot)){
  if(!/^CH-\d+\.json$/.test(filename))continue;
  const d=await prepareCampaignCase(JSON.parse(await readFile(new URL(filename,dataRoot),"utf8")),supplement);
  childCount++;
  const visit={reviewVersion:258,picks:{}};
  for(const raw of d.sessions){
    const live=sessionForVisit(raw,visit);
    for(const source of live.turns){
      const before=playableTurn(source,visit),after=childDialogue258(source,before,visit);
      assert.equal(childDialogue258(source,before,{reviewVersion:257}),before);
      if(!after.spokenChild258)continue;
      count++;found.add(d.id);
      assert.deepEqual(after.options.map(o=>[o.id,o.quality,o.needsReview]),before.options.map(o=>[o.id,o.quality,o.needsReview]));
      assert.equal(after.cueLabel,undefined);
      assert.match(after.client,/^[^:]+: «.+»$/u);
      for(const o of after.options){
        choices++;
        assert.match(o.reply,/^[^:]+: «.+»$/u);
        assert.equal(o.choiceKind,"speech",after.id);
        assert.equal(o.replyKind,"speech",after.id);
        assert.ok(o.text && o.feedback && !o.chartEntry);
        if(o.quality!=="optimal")assert.ok(after.options.some(other=>other.quality==="optimal" && other.text===o.reviewAlternative));
      }
      assert.equal(after.options.map(o=>o.reply).length,new Set(after.options.map(o=>o.reply)).size);
      const guarded={...before,options:before.options.map(o=>({...o,pendingClinicalReview:true}))};
      assert.equal(childDialogue258(source,guarded,visit),guarded);
      if(source.id==="CH-12-S08-T09"){
        const anchored=childDialogue258(source,before,{...visit,picks:{"CH-12-S08-T08":"B"}});
        assert.match(after.client,/پارکینگ/u);assert.doesNotMatch(after.client,/انجامش دادم/u);assert.match(anchored.client,/انجامش دادم/u);
      }
    }
  }
}
assert.equal(childCount,28);
assert.deepEqual(found,expected);
assert.equal(count,26);
console.log("All",childCount,"child files loaded.",count,"specific checkpoints;",choices,"spoken alternatives verified. Protected routes and archived versions preserved.");
