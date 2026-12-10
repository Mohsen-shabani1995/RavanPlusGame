// Rebuild the editorial packet against the game model, without changing game content.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {mkdir, readFile, readdir, writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {makeVisit, sessionForVisit, playableTurn, needsReview, clinicalEntries, currentReviewVersion} from "../../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {scheduledAfterSafety} from "../../../prototypes/phase-01-foundation/public/campaign/cp25-safety-261.mjs";

const readText = url => readFile(url, "utf8");
const root = new URL("../../../", import.meta.url);
const game = new URL("prototypes/phase-01-foundation/public/", root);
const readGame = async path => JSON.parse(await readText(new URL(path, game)));
const output = new URL("authoring/", import.meta.url);
const check = process.argv.includes("--check");
const catalog = await readGame("campaign-data/index.json");
const ledger = await readText(new URL("../round-260/slot-review.tsv", import.meta.url));
const reply = JSON.parse(await readText(new URL("../round-261/032-GEMINI-ROUND-260-CORRECTIONS-AND-PILOT.json", import.meta.url)));
const [head,...lines] = ledger.trim().split(/\r?\n/).map(line => line.split("\t"));
const rows = lines.map(cols => Object.fromEntries(head.map((k,i) => [k,cols[i]])));
const ids = new Set(rows.map(row=>row.turn_id));
const fixed = new Set(["CP-14-S11-T08","CH-22-S12-T09"]);
const corrections = reply.worklist_after_260_alignment.remaining_actionable_list;
assert.equal(currentReviewVersion,261,"This packet is bound to the 261 editorial reference.");
assert.equal(ids.size,557);
assert.equal(rows.length,557);
for(const [disposition, match] of [
  ["needs_authored_branch_dialogue", corrections.dialogue_slots_needing_unique_non_templated_authoring],
  ["review_chart_evidence", corrections.chart_decisions_needing_case_evidence]
]){
  assert.deepEqual([...match.slot_ids].sort(), rows.filter(row=>row.editorial_disposition===disposition).map(row=>row.turn_id).sort());
}

const flags = row => row.gemini_specialist_flags==="-" ? [] : row.gemini_specialist_flags.split("|");
const keyByTurn = new Map(rows.map(row => [row.turn_id,row]));
const records = [];
const protectedSpoken = [];
const correctedCharts = [];
const cases = new Map();
const seen = new Set();
const collectedFiles = new Map();
const summary = {dialogue:0,chart:0,sourceOnly:0,flagsInDialogue:0,flagsInChart:0,rawChoices:0,referenceChoices:0};
function excerpt(text, limit) {
  const line = (text || "").trim().replace(/\s+/g," ");
  if(line.length<=limit)return line;
  const cut = line.lastIndexOf(" ",limit);
  return line.slice(0,cut>limit/2 ? cut : limit).trimEnd()+"…";
}
function authoredTurn(turn) {
  return {
    title: turn.title, cue:excerpt(turn.client,400),
    choices:turn.options.map(o=>[o.id,excerpt(o.text,300),excerpt(o.reply,200),o.replyKind??null,o.quality??null])
  };
}
function runtimeOption(o) {
  const result = {key:o.id,text:o.text,reply:o.reply||"",replyKind:o.replyKind??null,
    choiceKind:o.choiceKind??null,quality:o.quality??null,requiresReview:needsReview({picked:o})};
  for(const k of ["chartEntry","feedback","repairLine","repairReply","repairChart","repairFeedback","reviewAlternative","safetyNotice","pendingClinicalReview"]){
    if(o[k])result[k]=o[k];
  }
  return result;
}
function runtimeTurn(t) {
  return {title:t.title,cue:t.client||"",cueLabel:t.cueLabel||null,direction:t.direction||null,
    continuity:t.continuity258||null,options:t.options.map(runtimeOption),...(t.feedback?{feedback:t.feedback}:{})};
}
function neighbor(raw, live) {
  if(!raw && !live)return null;
  return {turn:live?.turn.id??raw.id,sourceRef:live?.turn.source??raw?.source??null,
    ...(live?{cue:excerpt(live.turn.client || live.turn.direction,170),selectedKey:live.pick,
      reaction:excerpt(live.turn.options.find(o=>o.id===live.pick)?.reply,135)}:{sourceCue:excerpt(raw.client,140)})};
}
// Only this reproducible route is presented. A rendered model in an unreachable
// later appointment must never be described as an appointment open to a player.
for(const c of catalog.cases) {
  if(!rows.some(row=>row.turn_id.startsWith(c.id+"-")))continue;
  const raw = await readGame("campaign-data/"+c.path);
  const prepared = await prepareCampaignCase(structuredClone(raw),name=>readGame("campaign/"+name));
  const file={visits:{}};
  let last=null;
  cases.set(c.id,{name:c.title,track:c.trackId,introChapter:c.chapter,scriptedSessions:c.sessionCount,
    rawFile:"campaign-data/"+c.path,sourceDocuments:Object.fromEntries(Object.entries(raw.sourceDetails||{}).map(([k,v])=>[k,v.file]))});
  for(const [v,session] of prepared.sessions.entries()) {
    const original = raw.sessions.find(s=>s.id===session.id);
    const visit = makeVisit(last,8);
    const playable = scheduledAfterSafety([{caseId:c.id,v}],file).length===1;
    const effective = sessionForVisit(session,visit);
    const timeline = [];
    if(playable){
      for(const source of effective.turns) {
        const turn = playableTurn(source,visit);
        const pick = turn.options.find(o=>needsReview({picked:o})) || turn.options[0];
        assert.ok(pick?.id,source.id);
        assert.equal(new Set(turn.options.map(o=>o.id)).size,turn.options.length,source.id);
        timeline.push({turn,pick:pick.id});
        if(source.preEdit243 || source.closingHomework)(visit.copy243??={})[turn.id]=true;
        visit.picks[turn.id]=pick.id;
      }
      visit.clinicalEntries=clinicalEntries(effective,visit);
      visit.complete=true;
      file.visits[v]=visit;
      last=visit;
    }
    for(const [index,turn] of (original?.turns||[]).entries()) {
      const row=keyByTurn.get(turn.id);
      if(!row)continue;
      assert.ok(!seen.has(turn.id),turn.id);
      seen.add(turn.id);
      assert.equal(turn.source,row.source_ref,turn.id);
      assert.equal(c.trackId,row.track,turn.id);
      const liveIndex=timeline.findIndex(l=>l.turn.id===turn.id);
      const live=timeline[liveIndex];
      const base={id:turn.id,ref:row.source_ref,flags:flags(row)};
      const protect=["compare_existing_dialogue","protect_existing_dialogue"].includes(row.editorial_disposition);
      if(protect || fixed.has(turn.id)){
        assert.ok(live,turn.id);
        const item={...base,currentKeys:live.turn.options.map(o=>o.id)};
        (protect ? protectedSpoken : correctedCharts).push(item);
        continue;
      }
      const type=row.editorial_disposition==="needs_authored_branch_dialogue" ? "dialogue" : "chart";
      assert.ok(["needs_authored_branch_dialogue","review_chart_evidence"].includes(row.editorial_disposition));
      if(!live){assert.ok(!playable && c.id==="CP-25",turn.id);summary.sourceOnly++;}
      const prev = live ? neighbor(null,timeline[liveIndex-1]) : neighbor(original.turns[index-1]);
      const next = live ? neighbor(null,timeline[liveIndex+1]) : neighbor(original.turns[index+1]);
      const s={...base,type,case:c.id,session:session.id,sessionTitle:original.title,
        availability:live?"model_261_reference_route":"blocked_CP25_joint_appointment",source:authoredTurn(turn),
        reference:live?runtimeTurn(live.turn):null,referencePick:live?.pick??null,before:prev,after:next};
      if(v>0)s.previousSessionOnReferenceRoute=playable?{id:prepared.sessions[v-1].id,
        chartSeenAtStart:visit.priorChart,interval:visit.interval,priorAgreement:visit.priorAgreement||null}:null;
      records.push(s);
      summary[type]++;
      summary.rawChoices+=turn.options.length;
      summary.referenceChoices+=live?.turn.options.length??0;
      if(base.flags.length)summary[type==="dialogue"?"flagsInDialogue":"flagsInChart"]++;
    }
  }
}
assert.deepEqual(seen,ids);
assert.equal(summary.dialogue,354);
assert.equal(summary.chart,159);
assert.equal(summary.sourceOnly,3);
assert.equal(protectedSpoken.length,42);
assert.equal(correctedCharts.length,2);
assert.equal(cases.size,72);

// Local dictionaries keep repeated checkpoint choices and feedback in a batch
// readable once. No cross-batch offsets or external source files are needed.
function batchFile(slots){
  const options=[];
  const lookup=new Map();
  const indexOption=o=>{
    const key=JSON.stringify(o);
    if(!lookup.has(key)){lookup.set(key,options.length);options.push(o);}
    return lookup.get(key);
  };
  const json=JSON.stringify;
  const namedCases=Object.fromEntries([...new Set(slots.map(s=>s.case))].map(k=>[k,cases.get(k)]));
  const numbered=slots.map(s=>{
    if(!s.reference)return s;
    const {options,...fields}=s.reference;
    return {...s,reference:{...fields,optionIndexes:options.map(indexOption)}};
  });
  return "{\n"+[
    '"format":"ravanplus-gemini-262.1"','"version":261','"cases":'+json(namedCases),
    '"options":[\n'+options.map(o=>json(o)).join(",\n")+'\n]',
    '"slots":[\n'+numbered.map(s=>json(s)).join(",\n")+'\n]'
  ].join(",\n")+"\n}\n";
}
const batches=[];
for(const track of ["adult","child","couples"]) {
  const trackSlots=records.filter(s=>cases.get(s.case).track===track);
  for(let start=0;start<trackSlots.length;start+=26) {
    const slice=trackSlots.slice(start,start+26);
    const filename=track+"-"+String(Math.floor(start/26)+1).padStart(2,"0")+".json";
    const body=batchFile(slice);
    const parsed=JSON.parse(body);
    for(const [i,s] of parsed.slots.entries()) {
      if(s.reference)assert.deepEqual(s.reference.optionIndexes.map(k=>parsed.options[k]),slice[i].reference.options,s.id);
    }
    batches.push({file:filename,track,dialogue:slice.filter(s=>s.type==="dialogue").length,chart:slice.filter(s=>s.type==="chart").length,
      blocked:slice.filter(s=>!s.reference).length,first:slice[0].id,last:slice.at(-1).id,
      sha256:createHash("sha256").update(body,"utf8").digest("hex")});
    collectedFiles.set(filename,body);
  }
}
const manifest={
  format:"ravanplus-gemini-262.1",edition:261,sourceCommit:"7712de2",
  ledger:"docs/content-revision/round-260/slot-review.tsv",
  scope:{ledgerSlots:rows.length,casesInLedger:cases.size,targetCases:new Set(records.map(s=>s.case)).size,
    ...summary,protectedSpoken:protectedSpoken.length,alreadyCorrected:correctedCharts.length},
  instructionsFa:[
    "هر بار یک فایلِ مسیر را باز کن. slots همان نوبت‌های کارند. برای هر id فقط همان نوع خروجی را تحویل بده. شناسه، مرجع، نسخه و کلید شاخه‌ها را حفظ کن.",
    "source متن داستانی اولیهٔ بازی است. ترتیب هر گزینهٔ آن [کلید منبع، گفته درمانگر، واکنش منبع، نوع واکنش، درجهٔ تاریخی] است. سه‌نقطهٔ پایانی یعنی برش متن. درجه، نتیجه و سابقهٔ منبع به‌تنهایی شاهد بالینی یا اجازهٔ افزودن آن به بازی نیست.",
    "reference آن چیزی است که مدل بازی در یک مسیر نمونهٔ نسخهٔ ۲۶۱ برمی‌گرداند. متن و کلید هر گزینه در options همین فایل است. برای بازکردن فهرست، reference.optionIndexes را به ترتیب بخوان و هر شماره را به options[شماره] وصل کن. شماره از صفر شروع می‌شود؛ کلید پایدار مقدار key است. review-0 با A هم‌معنی فرض نشود.",
    "مسیر نمونه با بذر ۸، بدون تمرین پذیرفته یا نتیجهٔ فرضی، در هر نوبت اولین انتخاب نیازمند مرور یا در نبود آن اولین انتخاب را برمی‌دارد. پیشینهٔ ذخیره‌های دیگر می‌تواند گفت‌وگو را عوض کند. before و after نوبت‌های مجاور همان جلسه‌اند؛ after در زمان انتخاب هنوز رخ نداده است. متن قبلی فقط در شاخه‌ای که همان انتخاب ثبت شده شنیده شده است.",
    "previousSessionOnReferenceRoute فقط شواهدی را نشان می‌دهد که در آغاز دیدار در این مسیر به مدل می‌رسد. رشتهٔ خالی، آرایهٔ خالی یا null یعنی در این ورودی شاهدی نداریم. جزئیات فایل اولیه، گزارش والد، رفتار قابل مشاهده، نقل فرد دیگر و گفتهٔ مستقیم را از هم تفکیک کن.",
    "در blocked_CP25_joint_appointment ورود به نوبت مشترک بسته است. متن منبع و همسایه‌ها صرفاً سابقهٔ نگارش‌اند. بدون سند تازه و تأیید متخصص، شرط ایمنی، برنامهٔ نوبت یا دسترسی بازیکن تغییر نکند.",
    "فهرست protectedSpoken و correctedCharts فقط شناسهٔ محافظت‌شده و کلیدهای فعلی است؛ برای آن‌ها متن جایگزین تولید نکن. flags برچسب‌های تاریخی جمینای‌اند. نبود برچسب به معنی تأیید متخصص نیست. دربارهٔ شواهد متعارض، متنِ کوتاه یا اطلاعات ناکافی، سؤال دقیق و source_ref بده."
  ],
  protectedSpoken,correctedCharts,batches
};
collectedFiles.set("manifest.json",JSON.stringify(manifest,null,2)+"\n");
if(!check)await mkdir(output,{recursive:true});
for(const [file,body] of collectedFiles){
  const path=new URL(file,output);
  if(check)assert.ok(await readText(path)===body,file+" differs; rebuild and review.");
  else await writeFile(path,body,"utf8");
}
assert.deepEqual((await readdir(output)).sort(),[...collectedFiles.keys()].sort(),"Unexpected batch file");
console.log(JSON.stringify({batches:batches.length,...manifest.scope}));
