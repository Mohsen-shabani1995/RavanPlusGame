import {readdir,readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../public/campaign/case-loader.mjs";
import {calendar,clinicalEntries,makeVisit,playableTurn,sessionForVisit} from "../../public/campaign/model.mjs";
import {niloufarAgreement258,niloufarOpeningContext258} from "../../public/campaign/niloufar-258.mjs";
import {choicePreview265} from "../../public/campaign/preparation-265.mjs";

const pub=new URL("../../public/",import.meta.url);
const load=async path=>JSON.parse(await readFile(new URL(path,pub),"utf8"));
const countWords=value=>String(value || "").trim().split(/\s+/u).filter(Boolean).length;
const increment=(map,key)=>map.set(key,(map.get(key) || 0)+1);
const edition=Number(process.argv.find(a=>/^\d+$/.test(a)) || 265);
const carry=process.argv.includes("--carry");
const report={edition,history:carry?"actual selected chart and authored Niloufar agreement":"no prior chart or agreement",
  cases:0,sourceSessions:0,heldSessions:0,playedTurns:0,options:0,firstMonthTurns:0,firstMonthSessions:0,firstMonthOptions:0,firstMonthCourses:0,
  reusedChoicesAcrossCases:0,openingCheckpoints:0,closingCheckpoints:0,consecutiveSameCue:0,
  sameCaseRepeatedSpokenPair:0,missingCues:0,missingOptionReactions:0,
  scoredComparisons:0,firstMonthScoredComparisons:0,soleOptimalLongest:0,firstMonthSoleOptimalLongest:0,soleOptimalTwiceOtherMedian:0,
  soleOptimalTwiceOtherMedianFirstMonth:0,pickedLineChangedOnReplay:0,changedTurns:0,changedOptions:0,firstMonthChangedTurns:0,byCase:{},examples:{}};
const optionOwners=new Map(),sameCasePairs=new Map(),sameCues=new Map();
const monthSessions=new Set(),lengthFindings=[],repeatedSpoken=[];
const openingCheckpoints=[],closingCheckpoints=[];
report.twiceMedianWithoutPreview=0;
report.firstMonthTwiceMedianWithoutPreview=0;
const example=(name,id)=>{const rows=report.examples[name]??=[];if(rows.length<12&&!rows.includes(id))rows.push(id);};
const index=await load("campaign-data/index.json");
for(const track of ["adult","couples","child"]){
  const firstMonth=new Set(calendar(index.cases.filter(c=>c.trackId===track),edition).filter(s=>s.week<=4)
    .map(s=>s.caseId+"-S"+String(s.v+1).padStart(2,"0")));
  for(const file of (await readdir(new URL("campaign-data/"+track+"/",pub))).filter(n=>n.endsWith(".json")).sort()){
    const data=await prepareCampaignCase(await load("campaign-data/"+track+"/"+file),name=>load("campaign/"+name));
    report.cases++;
    let previous=null;
    for(const [index,raw] of data.sessions.entries()){
      report.sourceSessions++;
      const thisMonth=firstMonth.has(raw.id);
      if(thisMonth){report.firstMonthSessions++;monthSessions.add(raw.id);}
      if(data.chapter===1 && raw===data.sessions[0])report.firstMonthCourses++;
      if(data.id==="CP-25" && raw.id!=="CP-25-S01"){report.heldSessions++;continue;}
      const visit={...makeVisit(carry?previous:null,9),reviewVersion:edition};
      if(carry && data.id==="AD-01")Object.assign(visit,niloufarOpeningContext258(data.id,index,previous,visit));
      const session=sessionForVisit(raw,visit);
      let previousCue="";
      for(const [i,source] of session.turns.entries()){
        const t=playableTurn(source,visit),options=t.options || [];
        report.playedTurns++;report.options+=options.length;
        if(thisMonth){report.firstMonthTurns++;report.firstMonthOptions+=options.length;}
        if(t.aligned265){report.changedTurns++;report.changedOptions+=options.filter(o=>o.aligned265).length;if(thisMonth)report.firstMonthChangedTurns++;}
        if(!t.client)report.missingCues++;
        increment(sameCues,t.client);
        if(t.client && previousCue===t.client){report.consecutiveSameCue++;example("consecutiveCue",t.id);}
        previousCue=t.client;
        if(t.continuity258==="checkpoint" && t.cueLabel?.startsWith("تصمیم درمانگر")){
          if(i===0){report.openingCheckpoints++;openingCheckpoints.push(t.id);}
          if(i===session.turns.length-1){report.closingCheckpoints++;closingCheckpoints.push(t.id);}
        }
        for(const o of options){
          if(!o.reply){report.missingOptionReactions++;example("missingReaction",t.id+"/"+o.id);}
          if(!o.text)continue;
          if(!optionOwners.has(o.text))optionOwners.set(o.text,{cases:new Set(),at:[]});
          const owner=optionOwners.get(o.text);
          owner.cases.add(data.id);
          owner.at.push(t.id+"/"+o.id);
          if(o.replyKind==="speech" && o.reply){
            const key=JSON.stringify([data.id,o.text,o.reply]);
            if(!sameCasePairs.has(key))sameCasePairs.set(key,[]);
            sameCasePairs.get(key).push(t.id+"/"+o.id);
          }
        }
        const good=options.filter(o=>o.quality==="optimal" && !o.pendingClinicalReview);
        const others=options.filter(o=>["harmful","partial","pitfall"].includes(o.quality) && !o.pendingClinicalReview);
        if(good.length===1 && others.length && others.length+1===options.length){
          report.scoredComparisons++;
          if(thisMonth)report.firstMonthScoredComparisons++;
          const n=countWords(good[0].text),sorted=others.map(o=>countWords(o.text)).sort((a,b)=>a-b);
          if(n>sorted.at(-1)){report.soleOptimalLongest++;if(thisMonth)report.firstMonthSoleOptimalLongest++;}
          const median=(sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2;
          if(n>=2*median){
            report.soleOptimalTwiceOtherMedian++;
            if(thisMonth)report.soleOptimalTwiceOtherMedianFirstMonth++;
            const preview=edition>=265 && choicePreview265(options)!==null;
            if(!preview){report.twiceMedianWithoutPreview++;if(thisMonth)report.firstMonthTwiceMedianWithoutPreview++;}
            lengthFindings.push([t.id,good[0].id,n,median,preview?1:0]);
            example("twiceMedian",t.id);
          }
        }
        (report.byCase[data.id]??={turns:0,options:0}).turns++;
        report.byCase[data.id].options+=options.length;
        const chosen=options.find(o=>o.quality==="optimal") || options[0];
        if(chosen){
          if(source.preEdit243 || source.closingHomework)(visit.copy243??={})[t.id]=true;
          visit.picks[t.id]=chosen.id;
          const replay=playableTurn(source,visit).options.find(o=>o.id===chosen.id);
          if(!replay || replay.text!==chosen.text || replay.reply!==chosen.reply){
            report.pickedLineChangedOnReplay++;example("changedOnReplay",t.id);
          }
          if(chosen.repairLine)(visit.repairs??={})[t.id]=chosen.id;
        }
      }
      if(carry){
        visit.clinicalEntries=clinicalEntries(session,visit);
        if(data.id==="AD-01")visit.homework=niloufarAgreement258(session,visit) || {};
        visit.complete=true;previous=visit;
      }
    }
  }
}
const sharedAcrossCases=[...optionOwners].filter(([,entry])=>entry.cases.size>1)
  .map(([text,entry])=>({text,at:entry.at}));
report.reusedChoicesAcrossCases=sharedAcrossCases.length;
const isMonthOne=id=>monthSessions.has(id.split("-").slice(0,3).join("-"));
report.firstMonthRepeatedSpokenPair=0;
report.firstMonthOccurrencesInRepeatedGroups=0;
for(const [key,ids] of sameCasePairs){
  if(ids.length<2)continue;
  const [caseId,question,reply]=JSON.parse(key);
  repeatedSpoken.push({caseId,question,reply,at:ids});
  report.sameCaseRepeatedSpokenPair+=ids.length-1;
  const early=ids.filter(isMonthOne).length;
  report.firstMonthRepeatedSpokenPair+=Math.max(0,early-1);
  report.firstMonthOccurrencesInRepeatedGroups+=early;
}
report.mostFrequentCues=[...sameCues].sort((x,y)=>y[1]-x[1]).slice(0,8);
if(!process.argv.includes("--cases"))delete report.byCase;
if(process.argv.includes("--save-issues")){
  const location=new URL("../../../../docs/content-revision/round-265/",import.meta.url);
  const result={edition,history:report.history,firstMonthSessions:[...monthSessions].sort(),counts:report,
    lengthColumns:["turnId","soleOptimalChoiceId","soleOptimalWords","medianOtherWords","previewShown"],
    lengthFindings,repeatedSpoken,sharedAcrossCases,openingCheckpoints,closingCheckpoints};
  const name="room-findings-"+edition+(carry?"-carried":"-without-prior")+".json";
  await writeFile(new URL(name,location),JSON.stringify(result)+"\n","utf8");
}
console.log(JSON.stringify(report,null,2));
