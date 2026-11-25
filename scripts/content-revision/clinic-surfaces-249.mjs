import assert from "node:assert/strict";
import {readFile, stat, writeFile} from "node:fs/promises";
import vm from "node:vm";
import {calendar,trackLengths} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";

const web=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const out=new URL("../../docs/content-revision/round-249/CLINIC-SURFACES.json",import.meta.url);
const json=async name=>JSON.parse((await readFile(new URL(name,web),"utf8")).replace(/^\uFEFF/u,""));
const [catalog,admissions,goals,art,roomCode]=await Promise.all([
  json("campaign-data/index.json"),json("campaign/admissions.json"),json("campaign/curriculum.json"),
  json("campaign-art/manifest.json"),readFile(new URL("campaign/campaign.js",web),"utf8")
]);
// Run the same local, pure asset selector as the game, including its fallback order.
const from=roomCode.indexOf("const fallbackRooms="),to=roomCode.indexOf("function roomFigure(",from);
assert.ok(from>=0 && to>from);
const previews=["woman","man"].map(gender=>vm.runInNewContext(roomCode.slice(from,to)+"\n({visitArt,emptyRoom})",{
  art,profile:{avatarDraft:{gender}}
}));
const targets=new Map();
async function check(path){
  if(!targets.has(path)){
    const target=new URL(path,new URL("campaign/",web));
    assert.ok(target.href.startsWith(web.href));
    targets.set(path,(await stat(target)).size);
    assert.ok(targets.get(path)>0,path);
  }
}
const counts={},cases=[];
for(const [track,length] of Object.entries(trackLengths)){
  assert.equal(goals[track].length,length);
  assert.ok(goals[track].every(line=>line.title?.trim() && line.goal?.trim()));
  const totals={chapters:length,cases:0,sessions:0,emptyRoomSessions:0,onlyEmptyRoomCases:0,
    noProfileLine:0,genericIntake:0,explicitSourceDates:0,calendarDifferences:0,admissionKeys:{}};
  counts[track]=totals;
  const roster=catalog.cases.filter(c=>c.trackId===track).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
  const slots=calendar(roster);
  for(const item of roster){
    const admission=admissions[item.id];
    assert.ok(admission?.brief?.trim() && admission.source,item.id);
    const noProfileLine=!admission.profile && !admission.age && !admission.occupation;
    if(noProfileLine)totals.noProfileLine++;
    if(!admission.via)totals.genericIntake++;
    const rooms={},dates=[];
    const data=await json("campaign-data/"+item.path);
    let empty=0;
    for(let i=0;i<item.sessionCount;i++){
      const paths=previews.map(p=>p.visitArt(item.id,i));
      for(const path of new Set(paths)){await check(path);(rooms[path]??=[]).push(i+1);}
      if(paths.every((path,g)=>path===previews[g].emptyRoom()))empty++;
      const session=data.sessions[i];
      if(session.chapter && session.week){
        const slot=slots.find(s=>s.caseId===item.id && s.v===i);
        assert.ok(slot,session.id);
        const sourceWeek=(session.chapter-1)*4+session.week;
        totals.explicitSourceDates++;
        if(sourceWeek!==slot.week)totals.calendarDifferences++;
        dates.push({session:session.id,sourceChapter:session.chapter,sourceWeekInChapter:session.week,calendarWeek:slot.week,sourceWeek});
      }
    }
    const keys=Object.keys(admission).sort();
    for(const key of keys)totals.admissionKeys[key]=(totals.admissionKeys[key]??0)+1;
    totals.cases++;totals.sessions+=item.sessionCount;totals.emptyRoomSessions+=empty;
    if(empty===item.sessionCount)totals.onlyEmptyRoomCases++;
    cases.push({id:item.id,title:item.title,admissionKeys:keys,noProfileLine,source:admission.source,via:admission.via || null,roomByVisit:rooms,explicitDates:dates});
  }
}
for(const gender of ["man","woman"])await check("../visuals/interview-dr-shabani-player-"+gender+"-v1.png");
const report={reviewVersion:248,scope:"The two avatar variants and every scheduled visit in all three campaign tracks. Empty-room art is a deliberate fallback. An existing file does not verify a character likeness or the presence of every speaker. Intake key counts describe structured fields, not the complete narrative history or a medical requirement.",counts,distinctAssetPaths:targets.size,cases};
const output=JSON.stringify(report,null,2)+"\n";
if(process.argv.includes("--check"))assert.equal(await readFile(out,"utf8"),output);
else await writeFile(out,output,"utf8");
const manifest=JSON.parse(await readFile(new URL("../gemini-intake-2026-11-23/MANIFEST.json",out),"utf8"));
const sourceFiles=manifest.entries.filter(e=>e.source.toLowerCase().endsWith(".docx"))
  .map(e=>({id:e.id,originalFile:e.source,sha256:e.sha256}));
const sourceIndex=JSON.stringify({archive:manifest.archive_name,
  reading:"F092:352-365 means lines 352–365 of the extracted local reference for F092, not printed page numbers. Find the corresponding scene by ID, session and turn in the original Gemini file.",sourceFiles},null,2)+"\n";
const indexFile=new URL("SOURCE-FILES.json",out);
if(process.argv.includes("--check"))assert.equal(await readFile(indexFile,"utf8"),sourceIndex);
else await writeFile(indexFile,sourceIndex,"utf8");
console.log(JSON.stringify(counts));
