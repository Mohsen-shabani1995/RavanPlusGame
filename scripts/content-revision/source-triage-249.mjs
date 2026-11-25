import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";

const docs=new URL("../../docs/content-revision/",import.meta.url);
const web=new URL("../../prototypes/phase-01-foundation/public/campaign-data/",import.meta.url);
const json=async url=>JSON.parse((await readFile(url,"utf8")).replace(/^\uFEFF/,""));
const register=await json(new URL("round-248/REMAINING-CHOICES.json",docs));
const cache=new Map();
async function source(file){
  if(!cache.has(file))cache.set(file,(await readFile(new URL("gemini-intake-2026-11-23/text/"+file+".txt",docs),"utf8")).split(/\r?\n/));
  return cache.get(file);
}
const normalize=s=>s.normalize("NFKC").replaceAll("ي","ی").replaceAll("ك","ک").replace(/[^\p{L}\p{N}]/gu,"");
const counts={},cases=[],fragments=[],alternateChecks=[],unassigned=[];
for(const c of register.cases){
  const dossier=await json(new URL(c.track+"/"+c.id+".json",web));
  const byTurn=new Map(c.turns);
  for(const fragment of dossier.reviewFragments)fragments.push({case:c.id,source:fragment.source,reason:fragment.reason,missingReferenceChoices:c.missingReplies});
  for(const t of dossier.sessions.flatMap(s=>s.turns)){
    if(t.unassignedSourceReactions?.length)unassigned.push({turn:t.id,source:t.source,paragraphs:t.unassignedSourceReactions.length,
      missingReferenceChoices:(byTurn.get(t.id)||[]).join("")});
  }
  if(!c.missingReplies)continue;
  const lookup=new Map(dossier.sessions.flatMap(s=>s.turns.map(t=>[t.id,t])));
  const items=[];
  for(const [id,choices] of c.turns){
    const t=lookup.get(id);
    const [,file,first,last]=t.source.match(/^(F\d+):(\d+)-(\d+)$/);
    const lines=(await source(file)).slice(Number(first)-1,Number(last));
    const where=predicate=>lines.flatMap((l,i)=>predicate(l)?[Number(first)+i]:[]);
    const state=lines.some(l=>l.includes("متغیر"));
    for(const letter of choices){
      const opt=t.options.find(o=>o.id===letter);
      assert.ok(opt && (!opt.reply || /^[-—–\s]+$/.test(opt.reply)),id+"/"+letter+" raw linked reply must be reviewed");
    }
    let type,at=[];
    switch(c.id){
      case "AD-01":
        type="explicit-placeholder";
        at=where(l=>/^پاسخ نیلوفر:\s*[-—–]\s*$/.test(l));break;
      case "AD-21":
        type="unassigned-client-line";
        assert.equal(t.unassignedSourceReactions?.length,1);
        at=where(l=>/^پاسخ سروش\s*[:：]/.test(l));break;
      case "AD-23":
        type="option-outcome-prose";
        at=where(l=>l.includes("پیامد وضعیت برای") && choices.every(ch=>l.includes("گزینه "+ch)));break;
      case "CP-14":
        type="state-evidence";
        at=where(l=>/^گزینه [ABCD]\s*:\s*Alliance:/i.test(l));
        assert.equal(at.length,4);break;
      case "CP-31":
      case "CH-16":
        type="state-evidence";
        at=where(l=>choices.some(ch=>l.startsWith("تغییر متغیرها در گزینه "+ch) || l.startsWith("تغییر متغیرها ("+ch+")")));
        assert.equal(at.length,choices.length);break;
      case "CP-13":
        type="state-evidence";at=where(l=>l.startsWith("پاسخ A: متغیرهای وضعیت"));break;
      case "CP-15":
        type="option-outcome-prose";at=where(l=>l.startsWith("A: متغیرهای اتحاد"));break;
      case "CH-09":
        type="supervisor-block";
        at=where(l=>l.includes("انتخاب گزینه "+choices[0])&&l.includes("بازخورد سوپرویژنی"));break;
      case "AD-05":
      case "AD-20":
      case "CP-19":
        type="other-choice-only";
        at=where(l=>{
          const matched=l.match(/^(?:پاسخ [^:：]*?گزینه\s*|انتخاب\s+)([ABCD])(?=[\s):：])/);
          if(matched)assert.ok(!choices.includes(matched[1]),id+" explicitly named option requires review: "+matched[1]);
          return !!matched;
        });break;
      default:
        type="missing-label";
        at=where(l=>/^(?:واکنش|پاسخ).*(?:تغییر|پیامد)/.test(l));break;
    }
    assert.ok(at.length,id+" unexpected canonical format ("+type+")");
    if(type==="state-evidence")assert.ok(state || c.id==="CP-13");
    counts[type]=(counts[type]||0)+choices.length;
    items.push({turn:id,source:t.source,choices:choices.join(""),classification:type,evidenceLines:at});
    for(const alt of dossier.alternateSources){
      const text=normalize((await source(alt)).join("\n"));
      const matches=t.options.filter(o=>text.includes(normalize(o.text))).map(o=>o.id);
      alternateChecks.push({turn:id,alternate:alt,matchingTherapistChoices:matches});
    }
  }
  cases.push({id:c.id,missing:c.missingReplies,items});
}
const total=cases.reduce((n,c)=>n+c.missing,0);
assert.equal(total,955);
assert.equal(Object.values(counts).reduce((n,v)=>n+v,0),total);
const report={version:248,total,originalSources:"Assigned canonical F-number/paragraph ranges. Interpreter outputs, file layout, another branch or similar text in an alternate version do not establish the response selected here.",
  definitions:{
    "explicit-placeholder":"The source prints a dash. Preserve deliberate silence or seek author approval for an observable pause.",
    "unassigned-client-line":"The source has a spoken line after the choice list without a branch label. Preserve it once per turn; a human must decide which choice it can follow. Distinct labeled outcome rows also exist.",
    "option-outcome-prose":"The source labels explanatory outcomes by option. Read these as evidence for writing an appropriate response. A summary of a feeling is not a direct quote.",
    "state-evidence":"The corresponding row records internal variables, sometimes with an editorial summary. A number or state change does not tell us what a person said.",
    "supervisor-block":"A block for the selected option explains a supervisor assessment. Other choices have a separate reaction section.",
    "other-choice-only":"An explicit reaction section refers to another choice. Its line is cited to prevent cross-branch borrowing.",
    "missing-label":"The expected label is absent from the response list, or an existing label is repeated. Cite the entire assigned span before considering a new draft."
  },counts,confirmedDirectRecoveries:0,cases,alternateChecks,archivedFragments:fragments,unassignedSourceReactions:unassigned};
const out=new URL("round-249/SOURCE-TRIAGE.json",docs);
const text=JSON.stringify(report,null,2)+"\n";
if(process.argv.includes("--check"))assert.equal(await readFile(out,"utf8"),text);else await writeFile(out,text);
console.log(JSON.stringify({total,turns:cases.reduce((n,c)=>n+c.items.length,0),counts,alternateChecks:alternateChecks.length,fragmentCount:fragments.length}));
