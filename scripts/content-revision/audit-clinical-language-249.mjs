import {readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";

const web=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const output=new URL("../../docs/content-revision/round-249/CLINICAL-CANDIDATES.json",import.meta.url);
const json=async path=>JSON.parse((await readFile(new URL(path,web),"utf8")).replace(/^\uFEFF/,""));
const rules=[
  ["safety-clearance",/(?:هیچ (?:خطر|ریسک)ی (?:ندار|وجود ندار)|(?:خطر|ریسک) (?:خودکشی |آسیب |خشونت )?(?:صفر|کاملا رفع|به صفر)|(?:تایید|تضمین) (?:ایمنی|امنیت) (?:شغلی|رانندگی|کامل|قطعی)|نجات (?:جان|زندگی) (?:بیمار|مراجع)|تضمین (?:میکند|می کند|کننده) که .*?خطر)/u],
  ["promise-instead-of-assessment",/(?:قول|تعهد) (?:بده|بگیرد|بگیری|می(?: |)دهم|می(?: |)دم|میدی|میدهی|بدم).{0,50}(?:اسیب|خودکشی|خودزنی)|(?:قرارداد|تعهد(?:نامه| نامه)) (?:عدم (?:خودکشی|اسیب)|خودکشی)/u],
  ["absolute-confidentiality",/(?:محرمانگی (?:کامل|مطلق|صد ?در ?صد|بی قید و شرط)|(?:هیچ وقت|هرگز|تحت هیچ شرایطی|به هیچ (?:عنوان|وجه)).{0,40}(?:به (?:والدین|مادر|پدر|همسر|کسی).{0,12}(?:نمی گو|نمیگو)|افشا نمی|فاش نمی)|(?:بین (?:خودمون|خودمان|من و تو|ما)) (?:باقی )?می(?: |)ماند)/u],
  ["diagnostic-certainty",/(?:تشخیص(?: قطعی| نهایی| صددرصدی)|قطعا (?:مبتلا|دچار)|صد ?در ?صد (?:مبتلا|دچار)|(?:تایید قطعی|اثبات قطعی) (?:اختلال|تشخیص|بیماری))/u],
  ["outcome-certainty",/(?:درمان (?:شما|او|مراجع|زوج|کودک) (?:کامل|قطعی)|بهبود(?:ی)? (?:کامل|صد ?در ?صد|قطعی)|(?:موفقیت) (?:صد ?در ?صد|قطعی) (?:درمان|مداخله)|(?:تضمین) (?:بهبودی|درمان|عدم عود)|(?:کاملا درمان (?:شد|شده|شدی|شده اید)))/u],
  ["medication-change",/(?:دوز|مقدار) (?:دارو|قرص|زولپیدم|دارویت|داروت|دارویتان|قرصت).{0,40}(?:قطع|نصف|دو ?برابر|افزایش|کاهش|زیاد|کم) (?:کن|کنی|کرد)|(?:دارو|قرص)(?:یتان|هایتان|تون|یت|ت)? (?:را|رو) (?:قطع|نصف|دو ?برابر) کن/u],
  ["score-as-evidence",/(?:Suicide_Safety_Alert|Forgiveness_Readiness|PTSD_Severity|Hyperarousal_Safety_Risk|Attachment_Safety|clinical_release_allowed)\b/iu],
  ["test-or-scenario-as-clearance",/(?:جسمت|بدنت|بدن تو|بدن شما) کاملا سالم|(?:(?:ازمایش|تست).{0,28}(?:ثابت کرد|نشان داد) (?:که )?(?:هیچ مشکل|مشکلی ندار)|هیچ (?:خطر|مشکل) (?:قلبی|جسمی) (?:ندار|وجود ندار))/u],
  ["institutional-duty",/(?:مدرسه|مدیر مدرسه|قانون|سازمان نظام|مدرسه شما|والدین) (?:موظف|مکلف) (?:است|هست|اند|استند)|(?:از (?:نظر|لحاظ) قانونی) (?:مدرسه|موظف|مکلف)/u],
];
function normalize(str){
  return (str || "").normalize("NFKC").replace(/[يى]/gu,"ی").replace(/ك/gu,"ک")
    .replace(/[أآإ]/gu,"ا").replace(/[ؤ]/gu,"و").replace(/[ئ]/gu,"ی")
    .replace(/[\u064b-\u065f]/gu,"").replace(/\u200c/gu," ").replace(/\s+/gu," ");
}
const candidates=[],totals={};
const index=await json("campaign-data/index.json");
for(const entry of index.cases){
  const data=await prepareCampaignCase(await json("campaign-data/"+entry.path),name=>json("campaign/"+name));
  const counts=totals[entry.trackId]??={cases:0,sessions:0,decisions:0,choices:0};
  counts.cases++;
  for(const raw of data.sessions){
    const visit={...makeVisit(null,4),reviewVersion:248};
    const session=sessionForVisit(raw,visit);
    counts.sessions++;
    for(const source of session.turns){
      const turn=playableTurn(source,visit);
      counts.decisions++;
      counts.choices+=turn.options.length;
      function check(field,text,option){
        if(!text)return;
        const normalized=normalize(text);
        for(const [rule,expression] of rules){
          const matched=expression.exec(normalized);
          if(matched)candidates.push([rule,turn.id,source.source,option?.id || null,option?.quality || null,field,matched[0]]);
        }
      }
      check("client",turn.client);check("sharedFeedback",turn.feedback);
      for(const opt of turn.options){
        check("therapist",opt.text,opt);check("response",opt.reply,opt);
        check("choiceFeedback",opt.feedback,opt);check("chart",opt.chartEntry,opt);
        check("alternative",opt.reviewAlternative,opt);
      }
    }
  }
}
const summary=Object.fromEntries(rules.map(([name])=>[name,candidates.filter(row=>row[0]===name).length]));
const result={version:248,scope:"One fresh no-prior-agreement visit per session. Literal matches are review leads, including appropriate counterexamples and negations. A shared rationale is stored once per decision. Labeled grades are source values only.",totals,summary,
  fields:["candidate_rule","turn_id","source","choice_or_null","quality_or_null","display_field","normalized_match"],candidates};
const serialized=JSON.stringify(result,null,2)+"\n";
if(process.argv.includes("--check")){
  if(await readFile(output,"utf8")!==serialized)throw new Error("Clinical inventory does not match the pinned R248 reference");
}else await writeFile(output,serialized,"utf8");
console.log(JSON.stringify({totals,summary,rows:candidates.length}));
