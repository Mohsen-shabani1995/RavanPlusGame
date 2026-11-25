// Recompute editorial coverage from the same case transforms as the campaign room.
// This reads the learning prototype and never writes a player save.
import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {currentReviewVersion,makeVisit,playableTurn,sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {openingContext027,chartAgreement027} from "../../prototypes/phase-01-foundation/public/campaign/choices-027.mjs";
import {coupleHomework} from "../../prototypes/phase-01-foundation/public/campaign/cp17-ending.mjs";
import {sepehrVisitContext} from "../../prototypes/phase-01-foundation/public/campaign/sepehr.mjs";

const root=new URL("../../",import.meta.url);
const output=new URL("docs/content-revision/round-249/",root);
const web=new URL("prototypes/phase-01-foundation/public/",root);
const read=async url=>JSON.parse((await readFile(url,"utf8")).replace(/^\uFEFF/,""));
const readWeb=path=>read(new URL(path,web));
const write=async(name,contents)=>{
  const url=new URL(name,output);
  if(process.argv.includes("--check"))assert.equal(await readFile(url,"utf8"),contents,name);
  else await writeFile(url,contents);
};
const blank=text=>!text || /^[-–—\s]+$/u.test(text);
const normalize=value=>(value || "").normalize("NFC").replaceAll("ي","ی").replaceAll("ك","ک")
  .replace(/[«»“”"؟?!،,:؛.()\s\u200c]+/gu," ").trim();
const has=value=>typeof value==="string" && !blank(value);
const increment=(obj,key,n=1)=>{obj[key]=(obj[key] || 0)+n;};
const counters=()=>({cases:0,sessions:0,turns:0,options:0,emptySessions:0,emptyTurns:0});
const gradeNames=new Set(["optimal","partial","harmful","pitfall"]);
const tagInstructions={
  R:"reply is empty or a plain dash",
  O:"no option-level chartEntry (a player's own note is still available; compare observation/meaning first)",
  S:"no choice-specific reason, but the room offers the turn's shared supervision explanation",
  N:"no choice-specific or visible shared supervisor explanation",
  F:"choice-specific reason extracted from a source supervision line naming this option",
  A:"no authored alternative; UI can offer a different explicitly optimal option",
  C:"no authored alternative/optimal option; UI can compare another unranked choice",
  B:"no authored alternative; the current option is already the explicit best in this turn",
  X:"no alternative/comparison and no explicit best",
  Q:"no displayed quality label (correctness is not inferred)",
  E:"reply looks like an editorial evaluation or code; screen, do not automatically replace",
  P:"same normalized reply shared by different options at this same turn; screen for intended shared reaction"
};

function editorial(reply){
  return /(?:^|\n)\s*(?:تشخیص اقدام|استدلال بالینی|گام اصلاحی|استدلال سوپروایزر|تحلیل و بازخورد|گزینه\s+[A-D]\s+(?:صحیح|اشتباه|خطرناک|بهترین|غلط))\s*[:：،\s]|\b[a-z]+(?:_[a-z0-9]+)+\b/iu.test(reply || "");
}
function optionTags(turn,option,shared){
  let code="";
  if(blank(option.reply))code+="R";
  if(!has(option.chartEntry))code+="O";
  if(!has(option.feedback))code+=has(turn.feedback) && !has(option.reviewAlternative)?"S":"N";
  else if(option.feedbackFromReviewLine)code+="F";
  if(!has(option.reviewAlternative)){
    const best=turn.options.find(item=>item.quality==="optimal");
    if(best)code+=best.id===option.id?"B":"A";
    else code+=turn.options.some(item=>item.id!==option.id)?"C":"X";
  }
  if(!gradeNames.has(option.quality))code+="Q";
  if(editorial(option.reply))code+="E";
  if(!blank(option.reply) && shared.has(normalize(option.reply)))code+="P";
  return code || "-";
}

const repeated=new Map();
function trackText(kind,text,id,caseId,adapted){
  const normal=normalize(text);
  if(normal.length<30)return;
  const key=kind+"|"+normal;
  const item=repeated.get(key) || {field:kind,text,caseIds:new Set(),positions:[],adapted:0};
  item.caseIds.add(caseId);item.positions.push(id);if(adapted)item.adapted++;
  repeated.set(key,item);
}
const summary={runtimeRevision:currentReviewVersion,tracks:{},baseline:counters(),tags:tagInstructions,
  profiles:[],duplicateIds:[],casesWithMissingReplies:0,branchProbes:[],independentClinicalReview:false};
const profiles=new Map();
const rows=[];
const gaps=[];
const supervisorGaps=[];
const screenDetails=[];
const references=new Map();
const byTrack={};
const prev=await read(new URL("../round-248/REMAINING-CHOICES.json",output));
const legacyMissing=new Set(prev.cases.flatMap(c=>c.turns.flatMap(([id,opts])=>opts.map(opt=>id+"/"+opt))));
const baselineMissing=new Set();
const branchDetails=[];

function stateView(turn){
  return JSON.stringify([turn.client,turn.feedback,...turn.options.map(o=>[o.id,o.text,o.reply,o.feedback,o.chartEntry,o.reviewAlternative,o.quality])]);
}
function playProbe(caseData,index,store,baseline,seed,slot){
  const previous=store.previous;
  const visit=makeVisit(previous,seed);
  Object.assign(visit,openingContext027(caseData.id,index,previous,visit));
  if(caseData.id==="CH-28")Object.assign(visit,sepehrVisitContext(previous));
  const session=sessionForVisit(caseData.sessions[index],visit);
  for(const source of session.turns){
    const displayed=playableTurn(source,visit);
    const signature=stateView(displayed);
    if(baseline.get(displayed.id)!==signature)store.changed.add(displayed.id);
    for(const o of displayed.options){
      store.options++;
      if(blank(o.reply))store.missing.add(displayed.id+"/"+o.id);
    }
    const chosen=displayed.options[slot % displayed.options.length];
    if(!chosen)continue;
    visit.picks[displayed.id]=chosen.id;
    (visit.reviewedPicks??={})[displayed.id]=true;
    if(source.preEdit243 || source.closingHomework)(visit.copy243??={})[displayed.id]=true;
  }
  visit.complete=true;
  visit.homework=chartAgreement027(session,visit) || coupleHomework(session,visit) || {};
  store.previous=visit;
}
const index=await readWeb("campaign-data/index.json");
const probes=[0,1,2,3].map(slot=>({slot,changed:new Set(),missing:new Set(),options:0}));
const allIds=new Set();
for(const entry of index.cases){
  const data=await prepareCampaignCase(await readWeb("campaign-data/"+entry.path),name=>readWeb("campaign/"+name));
  const track=summary.tracks[entry.trackId]??=counters();
  const counts=counters();
  counts.cases=1;
  const caseInfo={id:data.id,title:data.title,track:entry.trackId,counts,sessions:[]};
  rows.push(caseInfo);
  probes.forEach(probe=>{probe.previous=null;});
  for(const [indexInCase,rawSession] of data.sessions.entries()){
    const visit=makeVisit(null,4);
    const session=sessionForVisit(rawSession,visit);
    counts.sessions++;
    if(!session.turns.length)counts.emptySessions++;
    const sessionRows=[];
    const baseline=new Map();
    for(const source of session.turns){
      const turn=playableTurn(source,visit);
      baseline.set(turn.id,stateView(turn));
      counts.turns++;
      const rated=turn.options.filter(o=>gradeNames.has(o.quality)).length;
      if(!rated)increment(counts,"allOptionsUngradedTurns");
      else if(rated<turn.options.length)increment(counts,"partlyGradedTurns");
      else increment(counts,"fullyGradedTurns");
      if(!turn.options.length)counts.emptyTurns++;
      if(!has(turn.client))increment(counts,"turnsWithoutSpokenOpening");
      if(turn.adapted)increment(counts,"adaptedTurns");
      if(turn.direction && !has(turn.client))increment(counts,"directionOnlyOpenings");
      if(!has(turn.source))increment(counts,"turnsWithoutSourcePointer");
      const positions=references.get(turn.source) || [];
      positions.push(turn.id);references.set(turn.source,positions);
      const distinctOptions=new Set(turn.options.map(o=>normalize(o.text)));
      if(distinctOptions.size<turn.options.length && turn.options.length>0){
        increment(counts,"sameTherapistTextTurns");
        screenDetails.push({type:"same-therapist-text-within-turn",id:turn.id,source:turn.source,options:turn.options.map(o=>[o.id,o.text])});
      }
      const shared=new Set(), seen=new Set();
      for(const option of turn.options){
        const val=normalize(option.reply);
        if(seen.has(val))shared.add(val);
        seen.add(val);
      }
      trackText("client",turn.client,turn.id,data.id,turn.adapted);
      const choices={},pending=[],noReason=[];
      for(const option of turn.options){
        const id=turn.id+"/"+option.id;
        if(allIds.has(id))summary.duplicateIds.push(id);
        allIds.add(id);
        const tags=optionTags(turn,option,shared);
        if(!profiles.has(tags))profiles.set(tags,profiles.size);
        choices[option.id]=profiles.get(tags);
        counts.options++;
        for(const tag of tags)if(tag!=="-")increment(counts,tag);
        if(!has(option.text))increment(counts,"missingChoiceText");
        if(option.replyKind==="observation")increment(counts,"labeledObservations");
        if(has(option.feedback))increment(counts,"choiceReasons");
        if(has(option.reviewAlternative))increment(counts,"choiceAlternatives");
        if(has(option.chartEntry))increment(counts,"choiceChartEntries");
        if(tags.includes("N"))noReason.push([option.id,option.text,option.reply || null,option.quality || null]);
        if(tags.includes("E") || tags.includes("P"))
          screenDetails.push({type:tags.includes("E")?"possible-author-comment-or-code":"same-reply-within-turn",id,source:turn.source,choice:option.text,reply:option.reply});
        if(blank(option.reply)){
          baselineMissing.add(id);pending.push([option.id,option.text,option.quality || null]);
        }else trackText("reply",option.reply,id,data.id,turn.adapted);
      }
      if(pending.length)gaps.push({case:data.id,session:session.id,turn:turn.id,source:turn.source || null,
        previousOpening:sessionRows.length?sessionRows.at(-1).id:null,opening:turn.client || "",missing:pending});
      if(noReason.length)supervisorGaps.push({case:data.id,session:session.id,turn:turn.id,source:turn.source || null,opening:turn.client || "",choices:noReason});
      if(!has(turn.client))screenDetails.push({type:"no-spoken-opening-check-stage-direction",id:turn.id,source:turn.source,direction:turn.direction || ""});
      sessionRows.push({id:turn.id,source:turn.source || null,opening:has(turn.client),options:choices});
    }
    caseInfo.sessions.push({id:session.id,turns:sessionRows});
    for(const probe of probes)playProbe(data,indexInCase,probe,baseline,probe.slot+1,probe.slot);
  }
  if(counts.R)summary.casesWithMissingReplies++;
  for(const [key,value] of Object.entries(counts)){increment(track,key,value);increment(summary.baseline,key,value);}
  (byTrack[entry.trackId]??=[]).push(caseInfo);
}
assert.deepEqual(baselineMissing,legacyMissing,"current reference baseline differs from the indexed round 248");
assert.equal(summary.duplicateIds.length,0);
const lineCounts=new Map();
summary.sourceCoverage={archivedRangeTurns:0,authoredLabelTurns:0,uncheckedSourceTurns:0,invalidRangeTurns:0};
for(const [ref,positions] of references){
  const match=/^(F\d+):([\d,-]+)(?:\s|$)/u.exec(ref || "");
  if(!match){
    if(/^Gemini \d+\s*\//i.test(ref || ""))summary.sourceCoverage.authoredLabelTurns+=positions.length;
    else{
      summary.sourceCoverage.uncheckedSourceTurns+=positions.length;
      screenDetails.push({type:"no-parseable-source-ref",ref,positions});
    }
    continue;
  }
  const file=match[1];
  if(!lineCounts.has(file)){
    const archive=new URL("docs/content-revision/gemini-intake-2026-11-23/text/"+file+".txt",root);
    lineCounts.set(file,(await readFile(archive,"utf8")).trimEnd().split(/\r?\n/u).length);
  }
  const valid=match[2].split(",").every(range=>{
    const [start,end=start]=range.split("-").map(Number);
    return start>=1 && end>=start && end<=lineCounts.get(file);
  });
  if(valid)summary.sourceCoverage.archivedRangeTurns+=positions.length;
  else{
    summary.sourceCoverage.invalidRangeTurns+=positions.length;
    screenDetails.push({type:"out-of-bounds-source-range",ref,positions});
  }
}
summary.sourceCoverage.distinctArchives=lineCounts.size;
summary.profiles=[...profiles.keys()];
for(const p of probes){
  const extra=[...p.missing].filter(id=>!baselineMissing.has(id));
  const resolved=[...baselineMissing].filter(id=>!p.missing.has(id));
  summary.branchProbes.push({choicePosition:p.slot+1,seed:p.slot+1,options:p.options,changedTurns:p.changed.size,missing:p.missing.size,
    beyondBaseline:extra.length,baselineAbsentInProbe:resolved.length});
  branchDetails.push({choicePosition:p.slot+1,seed:p.slot+1,changedTurns:[...p.changed].sort(),additionalMissing:extra.sort(),baselineMissingNotObserved:resolved.sort()});
}
const matches=[...repeated.values()].filter(group=>group.caseIds.size>=3)
  .sort((a,b)=>b.positions.length-a.positions.length || a.positions[0].localeCompare(b.positions[0],"en"));
summary.repeatedText={minimumCharacters:30,minimumCases:3,groups:matches.length,openingGroups:matches.filter(g=>g.field==="client").length,
  replyGroups:matches.filter(g=>g.field==="reply").length,appearances:matches.reduce((n,g)=>n+g.positions.length,0)};
const repeats=matches.map(g=>({field:g.field,text:g.text,numberOfCases:g.caseIds.size,appearances:g.positions.length,
  adaptedAppearances:g.adapted,locations:g.positions}));
const formatFa=n=>(n || 0).toLocaleString("fa-IR");
const b=summary.baseline;
const md=["# پوشش گفت‌وگو در نسخهٔ قابل‌بازی ۲۴۸","",
  "این ممیزی تمام پرونده‌ها در سه مسیر Campaign را از همان تابعی که اتاق درمان اجرا می‌کند خواند. مبنای شمارش یک دیدار تازه بدون سابقهٔ توافق و بدون انتخاب پیشین در همان دیدار است. برای چهار مسیر تکمیلی در هر پرونده، بازیکن به‌ترتیب همیشه جایگاه اول، دوم، سوم یا چهارم آرایهٔ گزینه‌ها را انتخاب کرد (جایگاه نویسنده پیش از جابه‌جایی دکمه‌ها). اگر گزینه‌ها کمتر بودند، شمارش از ابتدا ادامه یافت. انتخاب‌های پیشین و توافق‌های صریح پشتیبانی‌شده به جلسه‌های بعد انتقال یافتند. برای فرم آزادِ تمرین، محتوایی از طرف بازیکن فرض نشد.","",
  "| مسیر | پرونده | دیدار | موقعیت تصمیم | انتخاب | واکنش خالی | دلیل مختص انتخاب | فقط دلیل مشترک | فاقد هر دو دلیل | فاقد درجهٔ صریح |","|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
  ...Object.entries(summary.tracks).map(([k,v])=>"| "+({adult:"فردی",couples:"زوج",child:"کودک"}[k])+" | "+[v.cases,v.sessions,v.turns,v.options,v.R,v.choiceReasons,v.S,v.N,v.Q].map(formatFa).join(" | ")+" |"),"",
  "در "+formatFa(summary.casesWithMissingReplies)+" پرونده، "+formatFa(b.R)+" انتخاب واکنش قابل نمایش ندارند. تک‌تک شناسه‌ها با فهرست دور ۲۴۸ تطبیق داشت. [متن پرسش و انتخاب برای اصلاح](MISSING-REPLIES.json)","",
  "از "+formatFa(b.choiceReasons)+" انتخاب دارای دلیل اختصاصی، "+formatFa(b.F)+" مورد با خواندن خطی از متن سوپرویژن که صریحاً همان گزینه را نام می‌برد فراهم شده‌اند. متن اختصاصی برای "+formatFa(b.choiceAlternatives)+" انتخاب یک جملهٔ جایگزین دارد. برای "+formatFa(b.A)+" انتخاب، رابط گزینهٔ دارای درجهٔ مناسب در همان صحنه را نمایش می‌دهد. برای "+formatFa(b.C)+" انتخاب تنها مقایسه با گزینهٔ دیگری ممکن است و رتبهٔ آن معلوم نیست. در "+formatFa(b.B)+" انتخاب بازیکن همین حالا گزینهٔ دارای برچسب مناسب را انتخاب کرده و جملهٔ جایگزین مستقلی موجود نیست.","",
  "برای "+formatFa(b.choiceChartEntries)+" انتخاب فیلد مشاهدهٔ اختصاصی در پرونده وجود دارد. باقی موارد همچنان امکان نوشتن یادداشت کاربر را دارند. فایل ماتریس وجود فیلد را می‌سنجد؛ ادغام مشاهدات چند نوبت مثل پروندهٔ سپهر، کیفیت محتوای یادداشت یا ضرورت ثبت هر جمله با این شاخص اندازه‌گیری نمی‌شود.","",
  "عبارت‌های تکراری یا نظرِ آموزشی در صدای مراجع برای خواندن انسانی مشخص شده‌اند. آستانهٔ تکرار سراسری، عبارت یکسان دست‌کم ۳۰ نویسه در دست‌کم سه پرونده پس از یکسان‌سازی فاصله و نشانه‌گذاری است. برخی از آن‌ها گفت‌وگوهای مشترک و عمدی‌اند. برچسب P تکرار پاسخ میان دست‌کم دو گزینه در همان نوبت را می‌گیرد. [مصداق‌های تکرار](REPEATED-TEXT.json)","",
  "در "+formatFa(b.allOptionsUngradedTurns)+" موقعیت هیچ گزینه‌ای درجهٔ صریح ندارد. هر کدام از "+formatFa(b.N)+" انتخاب فاقد هر دو نوع دلیل با متن انتخاب و واکنش موجود برای بازبینی دکتر شعبانی فهرست شده‌اند. برای متن‌های دارای توضیح مشترک ابتدا تناسب همان توضیح با گزینه را بخوانید. [موارد بدون دلیل در سوپرویژن](SUPERVISION-GAPS.json) · [متن موارد مشکوک و موقعیت‌های دارای توضیح صحنه](EDITORIAL-SCREENS.json)","",
  "نشانی "+formatFa(summary.sourceCoverage.archivedRangeTurns)+" نوبت به محدودهٔ سطرهای موجود در آرشیو وصل بود. "+formatFa(summary.sourceCoverage.authoredLabelTurns)+" نوبت به بستهٔ تألیفی جمینای نشانی می‌دهند. تعداد نوبت با مرجع ناخوانا یا محدودهٔ خارج از فایل "+formatFa(summary.sourceCoverage.invalidRangeTurns+summary.sourceCoverage.uncheckedSourceTurns)+" بود. وجود محدودهٔ سطر، کلمه‌به‌کلمه بودن گفت‌وگو یا اعتبار علمی منبع را اثبات نمی‌کند.","",
  "چهار مسیر تکمیلی محتوای گفت‌وگو، پاسخ، یادداشت و بازخورد را با مبنای ثابت مقایسه کردند. تغییر متن یا غیبت یک شناسه در مسیر متفاوت می‌تواند اقتضای طبیعی همان شاخه باشد. وضعیت بایگانی، رابط فصل‌های قدیمی، تمام ترکیب‌های بازیکن، محتوای باز نشده، ارزش تشخیصی و صحت بالینیِ متن با این آزمون تأیید نمی‌شوند. [تفاوت‌های مسیرها](BRANCH-PROBES.json)","",
  "فایل‌های DIALOGUE-adult.json و DIALOGUE-couples.json و DIALOGUE-child.json برای هر نوبت، منبع و برای هر گزینه شمارهٔ الگوی پایش آن را دارند. profiles در ابتدای همان فایل، شماره را به حروف راهنما وصل می‌کند. فهرست کامل کدها و جمع‌ها در [خلاصهٔ ماشینی](DIALOGUE-SUMMARY.json) است. دستور بازتولید در پوشهٔ پروژه `node scripts/content-revision/inventory-249.mjs --check` است.",""
].join("\n");
if(!process.argv.includes("--check"))await mkdir(output,{recursive:true});
await write("DIALOGUE-SUMMARY.json",JSON.stringify(summary,null,2)+"\n");
await write("MISSING-REPLIES.json",'{"format":"missing = [choice_id,therapist_text,source_quality_or_null]; previousOpening is a turn ID, not a chosen option","scenes":[\n'+gaps.map(x=>JSON.stringify(x)).join(",\n")+'\n]}\n');
await write("SUPERVISION-GAPS.json",'{"format":"choices = [choice_id,therapist_text,existing_reply_or_null,source_quality_or_null]","scenes":[\n'+supervisorGaps.map(x=>JSON.stringify(x)).join(",\n")+'\n]}\n');
await write("EDITORIAL-SCREENS.json",JSON.stringify({findings:screenDetails},null,2)+"\n");
for(const [track,cases] of Object.entries(byTrack))
  await write("DIALOGUE-"+track+".json",'{"runtimeRevision":'+currentReviewVersion+',"legend":'+JSON.stringify(tagInstructions)+',"profiles":'+JSON.stringify(summary.profiles)+',"cases":[\n'+cases.map(c=>JSON.stringify(c)).join(",\n")+'\n]}\n');
await write("REPEATED-TEXT.json",'{"groups":[\n'+repeats.map(x=>JSON.stringify(x)).join(",\n")+'\n]}\n');
await write("BRANCH-PROBES.json",JSON.stringify(branchDetails,null,2)+"\n");
await write("INVENTORY.md",md);
console.log(JSON.stringify({cases:b.cases,sessions:b.sessions,turns:b.turns,choices:b.options,tags:b,probes:summary.branchProbes,repeat:summary.repeatedText}));
