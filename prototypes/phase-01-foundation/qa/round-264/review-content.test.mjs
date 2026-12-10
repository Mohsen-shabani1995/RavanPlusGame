import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {clinicalEntries, makeVisit, needsReview, playableTurn, selections, sessionForVisit} from "../../public/campaign/model.mjs";
import {farhadOpeningContext264} from "../../public/campaign/review-content-264.mjs";

const root = new URL("../../public/", import.meta.url);
const json = async path => JSON.parse(await readFile(new URL(path, root), "utf8"));
const cases = new Map();
for (const id of ["AD-05","AD-07","AD-08","CP-26","CP-30"]) {
  const track = id.startsWith("CP") ? "couples" : "adult";
  cases.set(id, await prepareCampaignCase(await json("campaign-data/"+track+"/"+id+".json"), n=>json("campaign/"+n)));
}
const visit = (seed=11) => ({...makeVisit(null,seed), reviewVersion:264});
const session = id => cases.get(id.slice(0,5)).sessions.find(s => s.id === id.slice(0,9));
function play(id,v) {
  const source = sessionForVisit(session(id),v).turns.find(t=>t.id===id);
  return playableTurn(source,v);
}
const get = (t,k) => t.options.find(o=>o.id===k);
const key = "AD-07-S02-T03";
const readKey = "farhad-ask-paper";
const evidence = "یافتهٔ حادی ثبت نشده";

test("selected speech reaches the chart and supervision with the old decision keys and their original grades",()=>{
  const groups = {
    "CP-26-S06-T01":["ramin-cost","ramin-go-tomorrow"],
    "CP-30-S08-T01":["golnaz-perspective","praise-dishes"],
    "AD-08-S06-T05":["shiva-scope","shiva-no-benefit"],
    "AD-05-S05-T02":["mahtab-safety-plan","mahtab-sister-assumption"],
    [key]:[readKey,"farhad-stop-without-paper"]
  };
  for(const [id,[open,miss]] of Object.entries(groups)) {
    const v=visit(),t=play(id,v),old=play(id,{...v,reviewVersion:261});
    for (const previous of old.options) assert.equal(get(t,previous.id).quality,previous.quality);
    assert.equal(t.options.length,old.options.length+2);
    for (const k of [open,miss]) {
      const option=get(t,k);
      assert.equal(option.quality,null);
      assert.equal(option.replyKind,"speech");
      assert.equal(needsReview({picked:option}),k===miss);
      assert.ok(!get(old,k));
      assert.ok(option.text.length>12 && option.reply.length>12 && option.feedback.length>12);
    }
    assert.ok(get(t,miss).reviewAlternative);
    v.picks[id]=open;
    assert.ok(clinicalEntries(session(id),v).includes(get(t,open).chartEntry));
    v.picks[id]=miss;
    assert.ok(!clinicalEntries(session(id),v).includes(get(t,open).chartEntry));
    const row=selections(session(id),v).find(({turn})=>turn.id===id);
    assert.equal(row.picked.feedback,get(t,miss).feedback);
    assert.equal(row.picked.reply,get(t,miss).reply);
    assert.deepEqual(play(id,v),play(id,JSON.parse(JSON.stringify(v))));
  }
});

test("Ramin attends alone, both partners speak separately in Saman/Golnaz, and the next cue acknowledges what was said",()=>{
  const r="CP-26-S06-T01",g="CP-30-S08-T01",v=visit();
  for(const o of play(r,v).options) assert.match(o.reply,/^رامین:/);
  v.picks[r]="ramin-go-tomorrow";
  assert.match(play("CP-26-S06-T02",v).client,/آمادگی ندارم/);
  v.picks[r]="ramin-cost";
  assert.match(play("CP-26-S06-T02",v).client,/مسیرم رو عوض کنم/);
  assert.match(get(play(g,v),"golnaz-perspective").reply,/گلناز:.*\nسامان:/);
  assert.ok(needsReview({picked:get(play(g,v),"praise-dishes")}));
  v.picks[g]="praise-dishes";
  assert.match(play("CP-30-S08-T02",v).client,/ظرف‌ها مسئلهٔ من نبود/);
  assert.match(get(play(g,v),"praise-dishes").feedback,/فاصله‌گرفتن/);
});

test("Farhad describes one source-backed interval; medical text requires asking, consent at this visit and a real letter",()=>{
  const prior={complete:true,picks:{"AD-07-S01-T11":"A"}};
  const context = farhadOpeningContext264("AD-07",1,prior),accounts = new Set();
  assert.deepEqual(farhadOpeningContext264("AD-07",2,prior),{});
  for(let seed=0;seed<5;seed++) {
    const v={...visit(seed),...context};
    const t=play(key,v),o=get(t,readKey);
    accounts.add(o.reply);
    assert.equal(o.reply.includes(evidence),seed<2);
    assert.equal(play("AD-07-S02-T05",v).client.includes(evidence),false);
    assert.deepEqual(clinicalEntries(session(key),v),[]);
    v.picks[key]=readKey;
    assert.equal(play("AD-07-S02-T05",v).client.includes(evidence),seed<2);
    assert.ok(clinicalEntries(session(key),v).includes(o.chartEntry));
    assert.deepEqual(play("AD-07-S02-T05",v),play("AD-07-S02-T05",JSON.parse(JSON.stringify(v))));
    v.picks[key]="review-1";
    assert.equal(play("AD-07-S02-T05",v).client.includes(evidence),false);
    assert.deepEqual(clinicalEntries(session(key),v),[]);
  }
  assert.equal(accounts.size,5);
  for(const previous of [null,{...prior,complete:false},{...prior,simulated:true},{...prior,picks:{"AD-07-S01-T11":"B"}}]) {
    const v={...visit(0),...farhadOpeningContext264("AD-07",1,previous),interval:"done"};
    v.picks[key]=readKey;
    assert.ok(!get(play(key,v),readKey).reply.includes(evidence));
    assert.ok(!play("AD-07-S02-T05",v).client.includes(evidence));
  }
  const v={...visit(0),...context,interval:"declined"};
  v.picks[key]=readKey;
  assert.match(get(play(key,v),readKey).reply,/ترجیح می‌دم/);
  assert.ok(!play("AD-07-S02-T05",v).client.includes(evidence));
  for(const n of ["01","02","04","05"]) {
    const id="AD-07-S02-T"+n;
    for(const old of play(id,{...v,reviewVersion:261}).options) assert.equal(get(play(id,v),old.id).quality,old.quality);
  }
});

test("Mahtab's fifth session keeps the direct safety question, and Shiva's scope is carried through to the next turn",()=>{
  const v=visit(),m="AD-05-S05-T02",s="AD-08-S06-T05";
  v.picks["AD-05-S05-T01"]="mahtab-start-with-scale";
  assert.match(play(m,v).client,/تست/);
  assert.match(get(play(m,v),"review-0").text,/همین الان/);
  assert.match(get(play(m,v),"review-0").chartEntry,/مهتاب گفت.*زمان این گفت‌وگو/);
  assert.equal(get(play(m,v),"review-1").chartEntry,null);
  v.picks[m]="mahtab-sister-assumption";
  assert.match(play("AD-05-S05-T03",v).client,/در جریان همه‌چیز نیست/);
  const next="AD-05-S05-T03",question=get(play(next,v),"mahtab-return-to-safety");
  assert.equal(question.quality,null);
  assert.ok(!clinicalEntries(session(m),v).includes(question.chartEntry));
  v.picks[next]=question.id;
  assert.ok(clinicalEntries(session(m),v).includes(question.chartEntry));
  v.picks[m]="review-0";
  assert.ok(!get(play(next,v),"mahtab-return-to-safety"));
  assert.ok(!clinicalEntries(session(m),v).includes(question.chartEntry));
  assert.match(get(play(s,v),"shiva-scope").text,/همهٔ بخش‌ها رو اجرا نکردیم/);
  assert.equal(get(play(s,v),"review-1").chartEntry,null);
  v.picks[s]="shiva-no-benefit";
  assert.match(play("AD-08-S06-T06",v).client,/بی‌فایده/);
});
