import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {
  available,calendar,clinicalEntries,emptyFile,makeVisit,weekNow,supervisionReady,
  workDays,appointmentTimes,trackLengths,sessionForVisit,playableTurn,outcome,currentVisit,followups
} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {chartAgreement027,openingContext027} from "../../prototypes/phase-01-foundation/public/campaign/choices-027.mjs";
import {coupleHomework} from "../../prototypes/phase-01-foundation/public/campaign/cp17-ending.mjs";
import {sepehrVisitContext} from "../../prototypes/phase-01-foundation/public/campaign/sepehr.mjs";
import {reviewedInterval} from "../../prototypes/phase-01-foundation/public/campaign/review-dialogue.mjs";

const publicDir=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const read=async name=>JSON.parse((await readFile(new URL(name,publicDir),"utf8")).replace(/^\uFEFF/,""));
const index=await read("campaign-data/index.json"), admissions=await read("campaign/admissions.json");
const modes=["preferOptimal","preferNeedsReview"];
const observations={};
for(const track of Object.keys(trackLengths)){
  const entries=index.cases.filter(c=>c.trackId===track).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
  const cases=new Map();
  for(const entry of entries){
    const data=await read("campaign-data/"+entry.path);
    cases.set(entry.id,await prepareCampaignCase(data,f=>read("campaign/"+f)));
  }
  const slots=calendar(entries), weeks=[...new Set(slots.map(s=>s.week))], result={};
  const chapterLengths={};
  for(const s of slots){
    (chapterLengths[s.chapter]??=new Set()).add(s.week);
    assert.ok(workDays[s.day]&&appointmentTimes[s.time],"invalid appointment "+s.caseId);
  }
  for(const mode of modes){
    const files=Object.fromEntries(entries.map(c=>[c.id,emptyFile()]));
    const sample={endingByCase:{},chartEntriesAbsent:[],allDecisionsUngraded:[],repeatedFirstReport:[],weeksHeld:0,visits:0};
    for(const week of weeks){
      assert.equal(weekNow(slots,files),week);
      const rows=slots.filter(s=>s.week===week);
      assert.equal(new Set(rows.map(s=>s.day+"-"+s.time)).size,rows.length,"double booked");
      assert.equal(supervisionReady(rows,files),false);
      for(const slot of rows){
        const {caseId:id,v}=slot, file=files[id], previous=file.visits[v-1];
        assert.equal(available(slot,week,files),true);
        const visit=makeVisit(previous,3);
        Object.assign(visit,openingContext027(id,v,previous,visit));
        if(id==="CH-28")Object.assign(visit,sepehrVisitContext(previous));
        file.visits[v]=visit;
        const s=sessionForVisit(cases.get(id).sessions[v],visit);
        // campaign.js inRoom and intervalReport. A no-homework generic
        // introduction has no authored prior branch and uses followups.none.
        const scripted=(id==="CH-28"&&v<7)||(id==="AD-06"&&reviewedInterval(s.id,visit))||
          (id==="CP-17"&&v>=11)||(id==="CP-03"&&(v===2||v===3))||
          (id==="CP-14"&&v===7)||(["CH-16","AD-20"].includes(id)&&v===1);
        if(v>0&&!scripted&&visit.interval==="none"&&!reviewedInterval(s.id,visit)&&
           playableTurn(s.turns[0],visit).client===followups.none){
          sample.repeatedFirstReport.push(s.turns[0].id);
        }
        let graded=0;
        for(const source of s.turns){
          const t=playableTurn(source,visit);
          const pick=mode==="preferOptimal"
            ? (t.options.find(o=>o.quality==="optimal") || t.options[0])
            : (["harmful","pitfall","partial"].map(q=>t.options.find(o=>o.quality===q)).find(Boolean) || t.options.at(-1));
          assert.ok(pick,s.id);
          visit.picks[t.id]=pick.id;
          if(source.preEdit243||source.closingHomework)(visit.copy243??={})[source.id]=true;
          if(pick.quality)graded++;
        }
        visit.homework=chartAgreement027(s,visit)||coupleHomework(s,visit)||{status:"none",ref:"",text:""};
        visit.clinicalEntries=clinicalEntries(s,visit);
        if(!visit.clinicalEntries.length)sample.chartEntriesAbsent.push(s.id);
        if(!graded)sample.allDecisionsUngraded.push(s.id);
        visit.complete=true; sample.visits++;
      }
      assert.ok(supervisionReady(rows,files));
      assert.equal(weekNow(slots,files),week,"future week opened without review");
      for(const s of rows)files[s.caseId].visits[s.v].supervisionReviewed=true;
      assert.notEqual(weekNow(slots,files),week);
      sample.weeksHeld++;
    }
    for(const entry of entries){
      assert.equal(currentVisit(files[entry.id]),entry.sessionCount,entry.id);
      sample.endingByCase[entry.id]=outcome(cases.get(entry.id),files[entry.id]).key;
    }
    assert.equal(weekNow(slots,files),null);
    result[mode]=sample;
  }
  observations[track]={cases:entries.length,visits:slots.length,sourcePlannedChapters:trackLengths[track],
    firstWeek:weeks[0],lastWeek:weeks.at(-1),weeksByChapter:Object.fromEntries(
      Object.entries(chapterLengths).map(([chapter,values])=>[chapter,[...values]])),histories:result};
}
const report={reviewVersion:248, method:"Two deterministic model traces per track over all visits. Select highest/lowest explicit educational rating when available, else first/last source option. In both traces use the actual scripted prior agreement if defined, otherwise no homework recorded; seed 3. Notes, UI, diagnosis, treatment benefit and clinical appropriateness are not rated by this scan. Lists identify visits with no structured chart observations or no graded choices along that particular trace.", tracks:observations};
const output=new URL("../../docs/content-revision/round-249/FLOW-TRACES.json",import.meta.url);
const body=JSON.stringify(report,null,2)+"\n";
if(process.argv.includes("--write"))await writeFile(output,body);
else assert.equal(await readFile(output,"utf8"),body,"flow trace evidence changed");
for(const [track,r] of Object.entries(observations))console.log(track,r.cases,r.visits,r.lastWeek, Object.entries(r.histories).map(([mode,h])=>({mode,weeks:h.weeksHeld,emptyCharts:h.chartEntriesAbsent.length,ungradedSessions:h.allDecisionsUngraded.length,repeatedFirstReport:h.repeatedFirstReport.length,endings:Object.values(h.endingByCase).reduce((sum,k)=>(sum[k]=(sum[k]||0)+1,sum),{})})));
