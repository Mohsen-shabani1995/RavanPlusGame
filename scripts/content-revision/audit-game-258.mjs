// Exercise both the archived and current runtime, including two contrasting paths.
import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {makeVisit, sessionForVisit, playableTurn, needsReview, selections, clinicalEntries, currentReviewVersion} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {supervisionChoices} from "../../prototypes/phase-01-foundation/public/campaign/ui-258.mjs";

const root=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,root),"utf8"));
const index=await read("campaign-data/index.json");
const templateLines=new Set([
  "دوست دارم درباره چیزی که تا اینجا از جلسه‌ها برداشت کردیم حرف بزنیم.",
  "جلسه قبل تمرینی برای فاصله دو دیدار در پرونده ثبت نکردیم.",
  "پیش از پایان این دیدار، دوست دارم جمع‌بندی هر دو طرف روشن باشه.",
  "پیش از رفتن دوست دارم روشن کنیم چه چیزی از گفت‌وگوی امروز با خودم می‌برم."
]);
function inventory(){return {sessions:0,turns:0,options:0,templates:0,stockReplies:0,optionsWithoutGrade:0,flagged:0,awaitingClinicalReview:0,withoutReaction:0,withoutWrittenReview:0};}
const qualityCodes=new Set();
const caseReports=[];
const gaps={reaction:[],review:[],stock:[],template:[],clinicalDecisionInRoom:[]};
for(const c of index.cases){
  const data=await prepareCampaignCase(await read("campaign-data/"+c.path),name=>read("campaign/"+name));
  const record={id:c.id,title:c.title,track:c.trackId,before:inventory(),now:inventory(),weakPathFlagged:0};
  for(const historical of [true,false]){
    const counts=historical ? record.before : record.now;
    let last=null;
    for(const session of data.sessions){
      const visit=makeVisit(last,8);
      if(historical)visit.reviewVersion=255;
      const effective=sessionForVisit(session,visit);
      counts.sessions++;
      const seen=new Set();
      for(const source of effective.turns){
        const t=playableTurn(source,visit);
        assert.ok(!seen.has(t.id) && t.options.length, t.id);
        seen.add(t.id);
        counts.turns++;
        if(!historical && t.continuity258==="checkpoint" && !t.spokenChild258)gaps.clinicalDecisionInRoom.push(t.id);
        if(templateLines.has(t.client)){counts.templates++;if(!historical)gaps.template.push(t.id);}
        assert.ok(typeof t.client==="string" || t.direction,t.id);
        const ids=new Set();
        for(const o of t.options){
          assert.ok(!ids.has(o.id) && o.text?.trim(),t.id+"/"+o.id);
          ids.add(o.id); counts.options++;
          if(o.quality)qualityCodes.add(o.quality);
          if(!o.quality)counts.optionsWithoutGrade++;
          if(o.pendingClinicalReview)counts.awaitingClinicalReview++;
          if(!o.reply?.trim()){counts.withoutReaction++;if(!historical)gaps.reaction.push(t.id+"/"+o.id);}
          if(o.reply==="ترجیح می‌دم چیزهایی رو که هنوز روشن نیست جدا نگه داریم."){counts.stockReplies++;if(!historical)gaps.stock.push(t.id+"/"+o.id);}
          if(needsReview({picked:o})){
            counts.flagged++;
            if(!(o.feedback||o.repairFeedback||o.reviewAlternative||t.feedback)?.trim()){
              counts.withoutWrittenReview++;if(!historical)gaps.review.push(t.id+"/"+o.id);
            }
          }
        }
        const pick=t.options.find(o=>needsReview({picked:o})) || t.options[0];
        if(source.preEdit243 || source.closingHomework)(visit.copy243??={})[t.id]=true;
        visit.picks[t.id]=pick.id;
      }
      const rows=selections(effective,visit);
      assert.equal(rows.length,effective.turns.length,session.id+" selected lines must replay");
      const queue=supervisionChoices(rows,needsReview);
      assert.equal(queue.rows.length,rows.length,session.id+" supervision must include all actual choices");
      assert.deepEqual(queue.flagged.map(r=>r.turn.id),rows.filter(needsReview).map(r=>r.turn.id),session.id);
      if(!historical)record.weakPathFlagged+=queue.flagged.length;
      visit.clinicalEntries=clinicalEntries(effective,visit);
      visit.complete=true;
      last=visit;
    }
  }
  caseReports.push(record);
}
const totals=version=>Object.fromEntries(Object.keys(inventory()).map(k=>[k,caseReports.reduce((n,c)=>n+c[version][k],0)]));
const report={edition:currentReviewVersion,caseCount:caseReports.length,before:totals("before"),now:totals("now"),grades:[...qualityCodes].sort(),cases:caseReports,gaps};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({caseCount:report.caseCount,before:report.before,now:report.now,grades:report.grades}));
