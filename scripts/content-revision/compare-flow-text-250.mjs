import {readFile, readdir, writeFile} from "node:fs/promises";
import assert from "node:assert/strict";

const base=new URL("../../docs/content-revision/",import.meta.url);
const read=async name=>JSON.parse((await readFile(new URL(name,base),"utf8")).replace(/^\uFEFF/u,""));
const filenames=await readdir(new URL("round-250/incoming/",base));
async function pack(n){
  const file=filenames.find(name=>name.includes("PACK-"+n+"-") && name.endsWith(".json"));
  assert.ok(file,"missing pack "+n);
  return read("round-250/incoming/"+file);
}
const [p6,p7,adj,flow,repeat]=await Promise.all([
  pack("06"),pack("07"),read("round-249/ADJACENCY-INDEX.json"),
  read("round-249/FLOW-TRACES.json"),read("round-249/REPEATED-TEXT.json")
]);
function compare(received,expected){
  const got=new Set(received),wanted=new Set(expected);
  return {received:received.length,expected:expected.length,
    duplicates:received.filter((id,i)=>received.indexOf(id)!==i),
    missing:[...wanted].filter(id=>!got.has(id)),extra:[...got].filter(id=>!wanted.has(id))};
}
const repeatedOnEntrance=Object.values(flow.tracks).flatMap(t=>t.histories.preferOptimal.repeatedFirstReport);
const sections={};
const targets=adj.candidateLocations;
for(const [key, rows, id, wanted] of [
  ["opening",p6.repeated_first_report_55,"turn_id",repeatedOnEntrance],
  ["farewell",p6.farewell_before_next_5,"location",targets.farewell],
  ["nextOpening",p6.same_current_and_next_opening_27,"turn_id",targets.sameOpening],
  ["roomVoice",p6.editorial_voice_candidates_45,"location",targets.editorial],
  ["echo",p6.echo_candidates_1,"location",targets.echo],
  ["childSpeaker",p6.child_speaker_turns_56,"turn_id",targets.childSpeaker]
])sections[key]=compare(rows.map(row=>row[id]),wanted);
const spoken=p6.repeated_first_report_55.filter(r=>r.proposed_single_opening.startsWith("سروش:"));
const groups=p7.repeated_text_groups_20.map((supplied,i)=>{
  const original=repeat.groups[i];
  const details=compare(supplied.all_locations,original.locations);
  return {group:supplied.group_index,fieldMatches:supplied.field===original.field,
    textMatches:supplied.repeated_text===original.text,caseCountMatches:supplied.number_of_cases===original.numberOfCases,
    occurrenceCountMatches:supplied.occurrences===original.appearances,locationCountMatches:supplied.locations_count===original.locations.length,
    locations:details,suppliedKeys:Object.keys(supplied).sort()};
});
const report={edition:248,pack6:{sections,spokenOpeningIds:spoken.map(r=>r.turn_id),
  instructionOnlyOpeningIds:p6.repeated_first_report_55.filter(r=>!spoken.includes(r)).map(r=>r.turn_id),
  childSpeakerDistinctRules:new Set(p6.child_speaker_turns_56.map(r=>r.recommended_fix)).size,
  transferAndCalendarItems:p6.transfer_and_calendar_items.map(r=>r.turn_ids??r.turn_id??r.case_id)},
  pack7:{groups,occurrences:groups.reduce((sum,g)=>sum+g.locations.received,0),
  distinctRules:new Set(p7.repeated_text_groups_20.map(r=>r.remediation_rule_fa)).size,
  group4OutsideT01:p7.repeated_text_groups_20[3].all_locations.filter(id=>!id.endsWith("-T01")).length}};
const bytes=JSON.stringify(report,null,2)+"\n";
const out=new URL("round-250/FLOW-TEXT-CHECK.json",base);
if(process.argv.includes("--check"))assert.equal(await readFile(out,"utf8"),bytes);
else await writeFile(out,bytes);
console.log(JSON.stringify({sections,spoken:spoken.length,rules:report.pack7.distinctRules,locations:report.pack7.occurrences,
    differences:groups.filter(g=>g.locations.missing.length||g.locations.extra.length||g.locations.duplicates.length||!g.fieldMatches||!g.textMatches||!g.caseCountMatches||!g.occurrenceCountMatches||!g.locationCountMatches)}));
