import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit,calendar,continuingAtChapterEnd,currentReviewVersion} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";
import {openingContext027,chartAgreement027} from "../../prototypes/phase-01-foundation/public/campaign/choices-027.mjs";
import {adultFinalOpeningContext,adultFinalAgreement} from "../../prototypes/phase-01-foundation/public/campaign/adult-final-review.mjs";
import {coupleHomework} from "../../prototypes/phase-01-foundation/public/campaign/cp17-ending.mjs";
import {sepehrVisitContext} from "../../prototypes/phase-01-foundation/public/campaign/sepehr.mjs";

const root=new URL("../../",import.meta.url), web=new URL("prototypes/phase-01-foundation/public/",root);
const docs=new URL("docs/content-revision/round-255/",root);
await mkdir(docs,{recursive:true});
const read=async url=>JSON.parse((await readFile(url,"utf8")).replace(/^\uFEFF/,""));
const asset=name=>read(new URL(name,web));
const [index,prior,counters,admissions]=await Promise.all([asset("campaign-data/index.json"),read(new URL("../round-253/CASE-REGISTER.json",docs)),read(new URL("../round-253/COUNTER-SCREEN.json",docs)),asset("campaign/admissions.json")]);
const has=value=>typeof value==="string" && !!value.trim() && !/^[-–—\s]+$/u.test(value);
const visibleReason=(t,o)=>has(o.feedback) || (has(t.feedback) && !has(o.reviewAlternative));
const fullId=(t,o)=>t.id+"/"+o.id;
const fa=n=>n.toLocaleString("fa-IR");
const counts=()=>({cases:0,sessions:0,turns:0,choices:0,linkedReplies:0,linkedReasons:0,cleanedCounters:0,blankReplies:0,noReason:0,sharedOnly:0,ungraded:0,repairs:0,pendingClinical:0});
const counterKeys=new Set(Object.values(counters.tracks.couples.cases).flat());
const fileCount=counts(),tracks={},reports=[],caseRows=[];
const distinct=new Set(),branchGaps=new Set();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const url=(track,id,s=1)=>"index.html?preview=1&amp;edition=255&amp;track="+track+"&amp;case="+id+"&amp;session="+s;
const norm=s=>(s||"").normalize("NFKC").replace(/[يىئ]/gu,"ی").replace(/ك/gu,"ک").replace(/[أآإ]/gu,"ا").replace(/ؤ/gu,"و").replace(/[\u064b-\u065f]/gu,"").replace(/\u200c/gu," ").replace(/\s+/gu," ");
let branchOptions=0;
for(const c of index.cases){
  const old=prior.cases.find(r=>r.case===c.id), by=counts();by.cases++;
  const data=await prepareCampaignCase(await asset("campaign-data/"+c.path),name=>asset("campaign/"+name));
  const rr=new Set(old.missingReplies),ss=new Set(old.missingSupervision),unresolved=[],clinical=[],pending=[],observations=[],emptyVisits=[];
  const histories=Array(4).fill(null),sessionRows=[];
  for(const [i,original] of data.sessions.entries()){
    const visit=makeVisit(null,4),session=sessionForVisit(original,visit);
    const archival={...makeVisit(null,4),reviewVersion:248};
    const archivalTurns=new Map(sessionForVisit(original,archival).turns.map(s=>[s.id,playableTurn(s,archival)]));
    by.sessions++;if(!session.turns.length)emptyVisits.push(session.id);
    let fixed=0;
    for(const src of session.turns){
      const t=playableTurn(src,visit);by.turns++;
      const oldTurn=archivalTurns.get(t.id);
      assert(t.options.length,t.id+" has no decisions");
      for(const o of t.options){
        const id=fullId(t,o),before=oldTurn?.options.find(opt=>opt.id===o.id);
        assert(!distinct.has(id),id);distinct.add(id);by.choices++;
        if(rr.has(id)){assert(before && !has(before.reply),id+" archived response");if(has(o.reply)){by.linkedReplies++;fixed++;}}
        if(ss.has(id)){assert(before && !visibleReason(oldTurn,before),id+" archived supervision");if(visibleReason(t,o))by.linkedReasons++;}
        if(counterKeys.has(id) && o.reply!==before?.reply && !/\(\s*[^()]*[0-9۰-۹][^()]*\|[^()]*[0-9۰-۹][^()]*\)/u.test(o.reply))by.cleanedCounters++;
        if(!has(o.reply)){by.blankReplies++;unresolved.push({id,kind:"reply"});}
        if(!visibleReason(t,o)){by.noReason++;unresolved.push({id,kind:"supervision"});}
        if(!has(o.feedback)&&visibleReason(t,o))by.sharedOnly++;
        if(!o.quality)by.ungraded++;
        if(o.repairLine){by.repairs++;assert(has(o.repairReply)&&has(o.repairChart)&&has(o.repairFeedback),id+" repair");}
        if(o.pendingClinicalReview){pending.push(id);by.pendingClinical++;}
        if(o.replyKind==="observation" && ["CH-09","CH-22"].includes(c.id))observations.push(id);
      }
      for(const flag of old.clinicalScreen.filter(f=>f.turn_id===t.id)){
        const o=t.options.find(x=>x.id===flag.choice_or_null);
        const field={client:t.client,sharedFeedback:t.feedback,therapist:o?.text,response:o?.reply,chart:o?.chartEntry,alternative:o?.reviewAlternative,choiceFeedback:o?.feedback}[flag.display_field];
        if(norm(field).includes(norm(flag.normalized_match)))clinical.push(flag);
      }
    }
    sessionRows.push({number:i+1,fixed});
    // Probe four deterministic player histories, retaining the actual previous agreement
    // and only acknowledging an authored repair after its corresponding option was picked.
    for(let variant=0;variant<histories.length;variant++){
      const prev=histories[variant],v=makeVisit(prev,variant+1);
      Object.assign(v,openingContext027(c.id,i,prev,v),adultFinalOpeningContext(c.id,i,prev,v));
      if(c.id==="CH-28")Object.assign(v,sepehrVisitContext(prev));
      const live=sessionForVisit(original,v);
      for(const src of live.turns){
        const t=playableTurn(src,v);
        for(const o of t.options){branchOptions++;if(!has(o.reply)||!visibleReason(t,o))branchGaps.add(fullId(t,o));}
        const o=t.options[variant%t.options.length];v.picks[t.id]=o.id;
        if(src.preEdit243 || src.closingHomework)(v.copy243??={})[t.id]=true;
        if(o.repairLine)(v.repairs??={})[t.id]=o.id;
      }
      v.complete=true;
      v.homework=adultFinalAgreement(live,v)||chartAgreement027(live,v)||coupleHomework(live,v)||{};
      histories[variant]=v;
    }
  }
  const totals=tracks[c.trackId]??=counts();
  for(const key of Object.keys(by)){totals[key]+=by[key];fileCount[key]+=by[key];}
  const gaps=(data.gaps||[]).map(g=>({session:g.session,turn:g.turn,source:g.source,reason:g.reason}));
  const notes=[];
  if(["AD-03","AD-04","AD-05"].includes(c.id))notes.push("در تقویم کمپین بعد از فصل اول نوبت دارد. در روایت تفصیلی، برای آغاز ماه دوم فقط نیلوفر و آرش به‌عنوان مراجع ادامه‌دار معرفی شدند. زمان بازگشت این پرونده باید با آن روایت تطبیق داده شود.");
  if(c.id==="AD-11")notes.push("اصل نامهٔ درمانگر قبلی با تاریخ و شناسه هنوز در پرونده موجود نیست.");
  if(c.id==="AD-20")notes.push("تناسب مداخلهٔ خواب با شرایط شغلی بهرام نیازمند نظر متخصص است.");
  if(c.id==="CH-16")notes.push("برای اجرای بدنی تمرین، رضایت و شرایط جسمی در منبع ثبت نشده است.");
  if(c.id==="CP-25")notes.push("جلسهٔ اول، تصمیم سوم دربارهٔ ایمنی کودکان به بازبینی متخصص نیاز دارد.");
  if(c.id==="CH-22")notes.push("ارزیابی تخصصی مسیر ایمنی و انتقال مراقبت پس از جلسهٔ اول باقی است.");
  if(c.id==="CH-09")notes.push("در نیمهٔ دوم دوره، بازخوانی متن‌هایی که به عنوان مشاهده نمایش داده می‌شوند باقی است.");
  if(old.usesOnlyEmptyRoom)notes.push("در دیدارها، تصویر اتاق درمان بدون نمای اختصاصی این پرونده نمایش داده می‌شود.");
  if(!admissions[c.id].profile && !admissions[c.id].age && !admissions[c.id].occupation)notes.push("در پذیرش، سطر مشخصات فردیِ مستند موجود نیست.");
  const record={id:c.id,name:c.title,track:c.trackId,counts:by,sessions:sessionRows,unresolved,emptyVisits,clinicalTextCandidates:clinical,pendingClinicalChoices:pending,observationChoicesToRead:observations,sourceFragments:gaps,notes};
  reports.push(record);
  const finding=(id,text)=>{const m=id.match(/-S(\d+)/);return '<li><a href="'+url(c.trackId,c.id,m?Number(m[1]):1)+'"><bdi>'+esc(id)+'</bdi></a> '+esc(text)+'</li>';};
  const labels={"diagnostic-certainty":"قطعیت تشخیص","safety-clearance":"اظهار ایمنی","absolute-confidentiality":"حدود محرمانگی","outcome-certainty":"قطعیت نتیجه","medication-change":"تغییر دارو","test-or-scenario-as-clearance":"برداشت از آزمون یا تمرین","promise-instead-of-assessment":"قول و ارزیابی ایمنی","score-as-evidence":"تفسیر نمره","institutional-duty":"وظیفهٔ سازمانی"};
  const hrefs=sessionRows.map(s=>'<a href="'+url(c.trackId,c.id,s.number)+'">جلسهٔ '+fa(s.number)+'</a>').join(" ");
  const exact=[...unresolved.map(r=>finding(r.id,r.kind==="reply"?"پاسخ خالی":"دلیل سوپرویژن خالی")),...clinical.map(f=>finding(f.turn_id+(f.choice_or_null?"/"+f.choice_or_null:""),(labels[f.candidate_rule]||f.candidate_rule)+" · «"+f.normalized_match+"»"))];
  const fragmentNames={conditionalScene:"صحنهٔ مشروط",scriptedScene:"صحنهٔ روایی",noExtractedChoiceSet:"گزینهٔ قابل اجرای مستقل استخراج نشده",sourceSummary:"خلاصهٔ منبع",scoreTable:"جدول ارزیابی"};
  const reference=g=>'<li><bdi>'+esc(g.source || "—")+'</bdi> · '+esc(fragmentNames[g.reason]||g.reason)+(Number.isInteger(g.session)&&g.session>0&&g.session<=by.sessions?' · <a href="'+url(c.trackId,c.id,g.session)+'">جلسهٔ '+fa(g.session)+'</a>':'')+'</li>';
  const parts=['<details><summary>'+esc(c.title)+' <small><bdi>'+c.id+'</bdi> · '+fa(by.sessions)+' جلسه</small></summary>',
    '<p>'+fa(by.linkedReplies)+' پاسخ و '+fa(by.linkedReasons)+' دلیلِ قبلاً خالی وصل شد. '+fa(by.sharedOnly)+' انتخاب هنوز توضیح مشترک همان نوبت را دارند.</p>'];
  if(notes.length)parts.push('<ul>'+notes.map(n=>'<li>'+esc(n)+'</li>').join("")+'</ul>');
  if(exact.length)parts.push('<details><summary>مواضع نیازمند خواندن در متن ('+fa(exact.length)+')</summary><ul>'+exact.join("")+'</ul></details>');
  if(gaps.length)parts.push('<details><summary>قطعه‌های منبع برای تطبیق با صحنه ('+fa(gaps.length)+')</summary><ul>'+gaps.map(reference).join("")+'</ul></details>');
  parts.push('<nav>'+hrefs+'</nav></details>');
  caseRows.push({track:c.trackId,html:parts.join("")});
}
assert.equal(fileCount.cases,85);assert.equal(fileCount.sessions,813);
assert.equal(fileCount.linkedReplies,955);assert.equal(fileCount.linkedReasons,148);assert.equal(fileCount.cleanedCounters,284);
assert.deepEqual([fileCount.blankReplies,fileCount.noReason],[0,0]);
assert.equal(branchGaps.size,0,"missing response or supervision in a tested history");
const historical=[];
for(const [track,chapters] of Object.entries({adult:12,child:14,couples:14})){
  const cases=index.cases.filter(c=>c.trackId===track).map(c=>({...c,arrivalWeekInChapter:admissions[c.id].arrivalWeekInChapter}));
  for(const edition of [248,255]){
    const slots=calendar(cases,edition);
    if(track==="adult")assert.equal(slots.find(s=>s.caseId==="AD-02"&&s.v===7).week,edition===248?9:8);
    for(let chapter=1;chapter<=chapters;chapter++){
      const expected=cases.filter(c=>slots.some(s=>s.caseId===c.id&&s.chapter===chapter)&&slots.some(s=>s.caseId===c.id&&s.chapter>chapter)).map(c=>c.id).sort();
      assert.deepEqual(continuingAtChapterEnd(slots,chapter).sort(),expected);
      historical.push({track,edition,chapter,continuing:expected});
    }
  }
}
const language={adult:"فردی بزرگسال",child:"کودک و نوجوان",couples:"زوج‌درمانی"};
const report={edition:currentReviewVersion,reference:"030 / 029-R3 / inventory 249-253",baseline:fileCount,tracks,branchOptions,branchGaps:[...branchGaps],chapterSchedules:historical,cases:reports};
const html='<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>بازبینی پرونده‌ها | روان‌پلاس</title><style>body{font:16px/1.85 Tahoma,sans-serif;color:#183e34;background:#f0f5f0;margin:auto;padding:1.5rem;max-width:60rem}h1,h2{line-height:1.5}section,details{background:white;border:1px solid #c6d9ce;padding:.65rem 1rem;border-radius:.65rem;margin:.55rem 0}summary{cursor:pointer;font-weight:bold}small{color:#52695c}a{color:#12604c}nav{display:flex;flex-wrap:wrap;gap:.6rem 1rem}nav a{padding:.2rem .5rem}a:focus,summary:focus{outline:3px solid #bf772e}</style><main><h1>بازبینی پرونده‌های روان‌پلاس</h1><p>برای دیدن اصلاح در بازی، پرونده را باز کن و جلسه را انتخاب کن. سوابق قبل از آن جلسه در این پیش‌نمایش فرضی است. انتخاب‌های این بازبینی در همان زبانه می‌ماند.</p><p>مواضع بالینیِ فهرست‌شده باید در بافت سؤال، پاسخ و بازخورد خوانده شوند. تصمیم دربارهٔ اعتبار علمی با بازبین متخصص است.</p><nav>'+Object.keys(language).map(t=>'<a href="#'+t+'">'+language[t]+'</a>').join(' ')+'</nav>'+Object.entries(language).map(([t,title])=>'<section id="'+t+'"><h2>'+title+'</h2><p>'+fa(tracks[t].cases)+' پرونده · '+fa(tracks[t].sessions)+' جلسه</p><a href="index.html?preview=1&amp;edition=255&amp;track='+t+'">باز کردن میز درمانگر</a>'+caseRows.filter(r=>r.track===t).map(r=>r.html).join('')+'</section>').join('')+'</main></html>\n';
for(const [file,value] of [[new URL("COVERAGE.json",docs),JSON.stringify(report,null,2)+"\n"],[new URL("campaign/review-255.html",web),html]]){
  if(process.argv.includes("--check"))assert.equal(await readFile(file,"utf8"),value,file.pathname);else await writeFile(file,value);
}
console.log(JSON.stringify({baseline:fileCount,tracks,branchOptions,branchGaps:[...branchGaps]}));
