import assert from "node:assert/strict";
import test from "node:test";
import {importTabReview} from "../../public/campaign/reviewer-storage.mjs";

class Storage {
  getItem(key){return this[key] ?? null;}
  setItem(key,value){this[key]=String(value);}
  removeItem(key){delete this[key];}
}
const prefix="ravanplus-campaign-review-v1:review-desk:268:adult:";
test("import an open evaluator tab once without mixing cases, tracks or profiles",()=>{
  const tab=new Storage(),durable=new Storage();
  tab.setItem(prefix+"view",'{"screen":"room","id":"AD-01","v":0}');
  tab.setItem(prefix+"AD-01",'{"visits":{"0":{"cursor":2}},"journal":"old note"}');
  tab.setItem(prefix.replace(":adult:",":child:")+"view",'{"screen":"desk"}');
  tab.setItem("ravanplus-phase-01-prototype","other profile");
  importTabReview(tab,durable,prefix);
  assert.deepEqual(Object.keys(durable).sort(),[prefix+"AD-01",prefix+"view"]);
  assert.equal(durable.getItem(prefix+"AD-01"),tab.getItem(prefix+"AD-01"));
  durable.setItem(prefix+"AD-01",'{"visits":{"0":{"cursor":3}},"journal":"newer note"}');
  importTabReview(tab,durable,prefix);
  assert.match(durable.getItem(prefix+"AD-01"),/newer note/);
});
test("a failed migration leaves the original tab and no partial durable copy",()=>{
  const tab=new Storage();
  const durable=new class extends Storage {
    setItem(key,value){if(key.endsWith("AD-01"))throw Error("full");super.setItem(key,value);}
  };
  tab.setItem(prefix+"view","{}");tab.setItem(prefix+"AD-01","{}");
  assert.throws(()=>importTabReview(tab,durable,prefix),/full/);
  assert.equal(Object.keys(durable).length,0);assert.equal(Object.keys(tab).length,2);
});
