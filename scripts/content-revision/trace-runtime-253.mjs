// Compare branch behaviour, source choice identities, clinical chart entries and weekly-review
// routing in the 248 web model. No production content, player files or original sources are written.
import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {clinicalEntries,currentReviewVersion,makeVisit,playableTurn,sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {chartAgreement027,openingContext027} from "../../prototypes/phase-01-foundation/public/campaign/choices-027.mjs";
import {coupleHomework} from "../../prototypes/phase-01-foundation/public/campaign/cp17-ending.mjs";
import {sepehrVisitContext} from "../../prototypes/phase-01-foundation/public/campaign/sepehr.mjs";

const web=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const output=new URL("../../docs/content-revision/round-253/RUNTIME-TRACES.json",import.meta.url);
const read=async path=>JSON.parse((await readFile(new URL(path,web),"utf8")).replace(/^\uFEFF/u,""));
const bump=(obj,key,n=1)=>{obj[key]=(obj[key]??0)+n;};
const present=value=>typeof value==="string" && !!value.trim() && !/^[-–—\s]+$/u.test(value);
const optionFields=o=>[o.id,o.text,o.reply,o.quality,o.feedback,o.chartEntry,o.reviewAlternative];
const spoken=t=>JSON.stringify([t.client,t.direction,t.options.map(o=>[o.id,o.text,o.reply])]);
const screen=t=>JSON.stringify([t.client,t.direction,t.feedback,t.options.map(optionFields)]);
const choiceKeys=t=>JSON.stringify(t.options.map(o=>o.id));
const marked=q=>["harmful","pitfall","partial"].includes(q);
const pending=read("campaign-data/index.json");
const totals={},perTrack={},records=[],classIndex={},edgeIndex={};
const exampleFields=new Set(["CP-01-S02-T01","AD-21-S02-T11","CP-19-S09-T09","CH-16-S02-T01"]);
const focus={};
function visitFor(caseId,sIndex,previous=null,seed=4){
  const v=makeVisit(previous,seed);
  Object.assign(v,openingContext027(caseId,sIndex,previous,v));
  if(caseId==="CH-28")Object.assign(v,sepehrVisitContext(previous));
  return v;
}
function choose(visit,source,option){
  if(source.preEdit243 || source.closingHomework)(visit.copy243??={})[source.id]=true;
  visit.picks[source.id]=option.id;
}
// The UI orders flags first and makes only that set compulsory, or one row when there are none.
function compulsory(rows){
  const flagged=rows.filter(({choice})=>marked(choice.quality));
  return flagged.length?flagged:rows.slice(0,1);
}
function fallbackKind(source,t){
  if(!t.options.some(o=>o.id.startsWith("review-")))return null;
  if(t.options.every(o=>o.id.startsWith("review-"))){
    if(source.kind==="homeworkReview")return source.closingHomework?"homeworkClosing":"homeworkReview";
    if(source.closeReview)return "closeReview";
    if(source.conditional)return "conditional";
  }
  return "otherReview";
}
function addIndex(index,key,id){(index[key]??=[]).push(id);}
for(const entry of (await pending).cases){
  const raw=await read("campaign-data/"+entry.path);
  const rawTurns=new Map(raw.sessions.flatMap(s=>s.turns.map(t=>[t.id,t])));
  const data=await prepareCampaignCase(structuredClone(raw),name=>read("campaign/"+name));
  const counts={cases:1};const caseEdges={};
  const add=(key,n=1)=>bump(counts,key,n);
  for(const [sIndex,s] of data.sessions.entries()){
    add("sessions");
    const visit=visitFor(data.id,sIndex);
    const cleanVisit=visitFor(data.id,sIndex);
    const session=sessionForVisit(s,visit);
    const rows=[];
    let structurallyChartable=false;
    for(const [ti,source] of session.turns.entries()){
      add("turns");
      const t=playableTurn(source,visit);
      const withoutPriorChoices=playableTurn(source,cleanVisit);
      if(screen(t)!==screen(withoutPriorChoices))addIndex(edgeIndex,"dependsOnEarlierPrefix",t.id);
      if(t.options.length!==withoutPriorChoices.options.length)addIndex(edgeIndex,"optionCountDiffersFromNoEarlierPicks",t.id);
      const original=rawTurns.get(t.id);
      if(!original)add("turnNotInRaw");
      else if(choiceKeys(original)!==choiceKeys(t)){
        add("differentSourceChoiceIds");
        add("rawIdsAbsentOnScreen",original.options.filter(o=>!t.options.some(ob=>ob.id===o.id)).length);
        add("screenIdsAbsentInRaw",t.options.filter(o=>!original.options.some(ob=>ob.id===o.id)).length);
      }
      const kind=fallbackKind(source,t);
      if(kind){add(kind);addIndex(classIndex,kind,t.id);}
      add("choices",t.options.length);
      add("ungraded",t.options.filter(o=>!o.quality).length);
      if(ti>0)add("ungradedOutsideFirstTurn",t.options.filter(o=>!o.quality).length);
      if(t.options.some(o=>present(o.chartEntry)))structurallyChartable=true;
      if(t.options.length && t.options.every(o=>!o.quality))add("allUngradedTurns");
      for(const o of t.options){
        if(present(o.chartEntry))add("choiceWithChart");
        if(present(o.feedback))add("choiceWithReason");
        else if(present(t.feedback) && !present(o.reviewAlternative)) add("choiceSharedReasonOnly");
        else add("choiceWithoutVisibleReason");
      }
      if(exampleFields.has(t.id))focus[t.id]={source:t.source||null,rawChoiceIds:original?.options.map(o=>o.id),
        liveClient:t.client,choices:t.options.map(o=>({id:o.id,text:o.text,reply:o.reply,grade:o.quality??null,chart:o.chartEntry??null,
        reason:o.feedback??null})),weekNeedsReview:t.options.filter(o=>marked(o.quality)).map(o=>o.id)};
      const nextSource=session.turns[ti+1],nextSpoken=new Set(),nextScreens=new Set();
      for(const o of t.options){
        const preview={...visit,picks:{...visit.picks},copy243:{...visit.copy243}};
        choose(preview,source,o);
        const after=playableTurn(source,preview).options.find(p=>p.id===o.id);
        if(!after || JSON.stringify(optionFields(o))!==JSON.stringify(optionFields(after))){
          add("selectionChangedWhenDisplayedAgain");addIndex(edgeIndex,"rerender",t.id+"/"+o.id);
        }
        if(nextSource){
          const next=playableTurn(nextSource,preview);
          nextSpoken.add(spoken(next));nextScreens.add(screen(next));add("adjacentChoicesTried");
        }
      }
      if(nextSource && t.options.length>1){
        add("adjacentChoicePoints");
        if(nextSpoken.size>1){add("nextSpokenDependsOnChoice");addIndex(edgeIndex,"immediateSpoken",t.id);}
        if(nextScreens.size>1){add("nextAnyFieldDependsOnChoice");addIndex(edgeIndex,"immediateAnyField",t.id);}
      }
      const pick=t.options.find(o=>marked(o.quality)) || t.options.at(-1);
      if(pick){choose(visit,source,pick);rows.push({id:t.id,choice:pick});}
    }
    const needed=compulsory(rows);
    add("selectedRowsInTrace",rows.length);
    add("ungradedRowsInTrace",rows.filter(r=>!r.choice.quality).length);
    add("compulsoryRowsInTrace",needed.length);
    add("ungradedAndNotCompulsoryInTrace",rows.filter(r=>!r.choice.quality && !needed.includes(r)).length);
    if(!clinicalEntries(session,visit).length)add("sessionsWithNoAutomatedObservationInTrace");
    if(chartAgreement027(session,visit) || coupleHomework(session,visit))add("sessionsWithLockedHomeworkInTrace");
    else add("sessionsWithPlayerClassifiedHomeworkInTrace");
    if(!structurallyChartable)add("sessionsWithoutOptionChartInThisExposure");
    if(!rows.some(r=>r.choice.quality))add("sessionsWithOnlyUngradedSelectionsInTrace");
    for(const [k,id] of Object.entries({"CP-19":"CP-19-S09-T09","CH-16":"CH-16-S02-T01"})){
      if(entry.id!==k)continue;
      const row=rows.find(r=>r.id===id);
      if(row)caseEdges[id]={traceSelected:row.choice.id,requiredInThisTrace:needed.includes(row),requiredTurnIds:needed.map(r=>r.id)};
    }
  }
  for(const [key,n] of Object.entries(counts)){bump(totals,key,n);bump(perTrack[entry.trackId]??={},key,n);}
  records.push({caseId:entry.id,track:entry.trackId,counts,...(Object.keys(caseEdges).length?{examples:caseEdges}:{})});
}
assert.equal(currentReviewVersion,248);
assert.equal(records.length,85);
assert.equal(totals.sessions,813);
assert.equal(totals.choices,totals.choiceWithReason+totals.choiceSharedReasonOnly+totals.choiceWithoutVisibleReason);
// The wrap form saves declined with a reference but empty homework text (campaign.js).
// The generic opening derives its state from the prior agreement and the visit seed.
const homeworkStateProbe={};
for(const status of ["none","declined","agreed"]){
  const previous={homework:{status,ref:status==="none"?"":"prior-turn",text:status==="agreed"?"agreed practice":""},picks:{"prior-turn":"B"}};
  homeworkStateProbe[status]=Array.from({length:5},(_,seed)=>makeVisit(previous,seed).interval);
}
assert.deepEqual(homeworkStateProbe.declined,homeworkStateProbe.none);
const totalsByCase={differentSourceChoiceIds:records.filter(r=>r.counts.differentSourceChoiceIds>0).length};
const packet={revision:currentReviewVersion,method:"All manifest cases and sessions, no prior agreement at entry, latest fresh visit, seed 4. Preserve previously selected turn per in-room semantics. At each node probe every displayed option's same-turn rerender and its immediate next turn, keeping the earlier prefix fixed (first scored weak option else last). Chart and compulsory-supervision counts concern that selected path. Different options can rightly converge. Neither all possible histories nor manual clinical validation.",totals,totalsByCase,perTrack,homeworkStateProbe,focus,records,classIndex,edgeIndex};
const body=JSON.stringify(packet,null,2)+"\n";
if(process.argv.includes("--check"))assert.equal(await readFile(output,"utf8"),body);
else await writeFile(output,body);
console.log(JSON.stringify(totals));
