import assert from "node:assert/strict";
import {readFile,readdir,writeFile} from "node:fs/promises";

const current=new URL("../../docs/content-revision/round-250/",import.meta.url);
const baseline=new URL("../round-249/",current);
const incoming=new URL("incoming/",current);
const json=async url=>JSON.parse((await readFile(url,"utf8")).replace(/^\uFEFF/u,""));
const filenames=await readdir(incoming);
async function loadPack(number){
  const matches=filenames.filter(f=>f.startsWith("028-PACK-0"+number+"-") && f.endsWith(".json"));
  assert.equal(matches.length,1,"Missing or ambiguous pack "+number);
  return json(new URL(matches[0],incoming));
}
const [p3,p4,p5,originalReplies,originalReasons]=await Promise.all([
  loadPack(3),loadPack(4),loadPack(5),json(new URL("MISSING-REPLIES.json",baseline)),json(new URL("SUPERVISION-GAPS.json",baseline))
]);
function index(scenes,field){
  const byId=new Map();
  for(const scene of scenes)for(const [letter,text,third,fourth] of scene[field]){
    byId.set(scene.turn+"/"+letter,{...scene,text,reply:field==="choices"?third:undefined,quality:field==="choices"?fourth:third});
  }
  return byId;
}
const gathered=[...p3.part_2_missing_replies_83,...p4.missing_replies_filled,...p5.missing_replies_filled];
const reasons=p3.part_1_supervision_gaps_148;
const id=r=>r.turn_id+"/"+r.choice_id;
function compare(rows,originals,isReason=false){
  const mismatches=[];
  for(const r of rows){
    const scene=originals.get(id(r));
    const fields=[];
    if(!scene)fields.push("absentFromBaseline");
    else{
      if(scene.source!==r.source_ref)fields.push("source");
      if(scene.opening!==r.opening)fields.push("opening");
      if(scene.text!==r.therapist_text)fields.push("choice");
      if(isReason && scene.reply!==r.existing_reply_or_outcome)fields.push("existing reaction");
    }
    if(fields.length)mismatches.push({id:id(r),fields});
  }
  return {rows:rows.length,distinct:new Set(rows.map(id)).size,mismatches};
}
const norm=s=>s.replace(/[«»"'‌،؟?.؛!,…:\s]+/gu,"").replaceAll("ي","ی").replaceAll("ك","ک");
// Only remove an inner quote when it actually matches this therapist option;
// the surrounding reaction and its punctuation remain evidence for exact reuse.
function withoutOptionEcho(r){
  const therapist=norm(r.therapist_text);
  const mask=(match,fragment)=>{
    const text=norm(fragment);
    return text.length>=4 && therapist.includes(text)?"[ردیف]":match;
  };
  return r.client_reply.replace(/[(（]«([^«»]+)»[)）]/gu,mask).replace(/«([^«»]+)»/gu,mask);
}
function byFrequency(rows,key){
  const groups=new Map();
  for(const row of rows){
    const value=key(row);
    if(!groups.has(value))groups.set(value,[]);
    groups.get(value).push(id(row));
  }
  return [...groups.values()].sort((a,b)=>b.length-a.length);
}
const clusters=[];
for(const caseId of new Set([...p4.missing_replies_filled,...p5.missing_replies_filled].map(r=>r.case_id))){
  const rows=gathered.filter(r=>r.case_id===caseId);
  const replies=byFrequency(rows,withoutOptionEcho);
  clusters.push({caseId,choices:rows.length,distinctReplyPatterns:replies.length,
    mostFrequentReplyCount:replies[0].length,exampleIds:replies[0].slice(0,4)});
}
const mahan=reasons.filter(r=>r.case_id==="CH-09");
const mahanReplies=gathered.filter(r=>r.case_id==="CH-09");
const mahshid=gathered.filter(r=>r.case_id==="CP-31");
const output={
  baseline:"248",request:"028",packs:[3,4,5],noRuntimeChange:true,
  method:"Counts describe submitted drafts. Baseline match is not content approval. Reply patterns are exact texts after masking only a quotation matching the therapist option; distinct spans may still be paraphrases of a template.",
  replyAlignment:compare(gathered,index(originalReplies.scenes,"missing")),
  supervisionAlignment:compare(reasons,index(originalReasons.scenes,"choices"),true),
  previousUngradedReplyRows:gathered.filter(r=>r.source_quality==null).length,
  alteredPreviouslyExplicitGrades:gathered.filter(r=>r.source_quality && r.source_quality!==r.recommended_quality).map(id),
  hasSeparateSpokenAlternative:[...gathered,...reasons].filter(r=>r.appropriate_alternative || r.reviewAlternative || r.therapist_alternative).length,
  patternClusters:clusters,
  mahshid:{rows:mahshid.length,referToSaraInPatientResponse:mahshid.filter(r=>r.client_reply.includes("سارا")).length,
    referToSaeedInPatientResponse:mahshid.filter(r=>r.client_reply.includes("سعید")).length,
    visits:[...new Set(mahshid.map(r=>r.session_id))]},
  mahan:{reasonRows:mahan.length,chartCopiesExistingReplyOrNarration:mahan.filter(r=>r.chart_evidence===r.existing_reply_or_outcome).length,
    commonSupervisorEnding:mahan.filter(r=>r.supervisor_feedback.includes("طبق پروتکل آموزش والدین (PMT) و راهنمای NICE NG76")).length,
    replyRows:mahanReplies.length,chartSaysAuthored:mahanReplies.filter(r=>r.chart_evidence.includes("تألیف شد")).length}
};
const dest=new URL("REPLIES-CHECKS.json",current),text=JSON.stringify(output,null,2)+"\n";
if(process.argv.includes("--check"))assert.equal(await readFile(dest,"utf8"),text);
else await writeFile(dest,text,"utf8");
console.log(JSON.stringify({replies:output.replyAlignment.rows,reasons:output.supervisionAlignment.rows,
  replyTextMismatches:output.replyAlignment.mismatches.length,supervisionTextMismatches:output.supervisionAlignment.mismatches.length,
  clusters:clusters.map(c=>[c.caseId,c.choices,c.distinctReplyPatterns,c.mostFrequentReplyCount])}));
