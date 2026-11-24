import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {prepareCampaignCase} from "../../prototypes/phase-01-foundation/public/campaign/case-loader.mjs";
import {makeVisit,playableTurn,sessionForVisit} from "../../prototypes/phase-01-foundation/public/campaign/model.mjs";

const web=new URL("../../prototypes/phase-01-foundation/public/",import.meta.url);
const root=new URL("../../docs/content-revision/",import.meta.url);
const json=async url=>JSON.parse((await readFile(url,"utf8")).replace(/^\uFEFF/,""));
const fromWeb=path=>json(new URL(path,web));
const round=Number(process.argv.find(arg=>arg.startsWith("--round="))?.slice(8) ?? 246);
const batches={
  246:{received:"025",next:"026",size:40,first:5,last:7},
  247:{received:"026",next:"027",size:30,first:8,last:Infinity},
  248:{received:"027",size:45}
};
const batch=batches[round];
assert.ok(batch,"Unsupported review round: "+round);
// Previously blank branches completed alongside the second-visit diary
// opening and appointment close. These are separate from Gemini's 45 rows.
const additional=round===248 ? {
  "AD-20-S02-T01/B":"F092:352-365",
  "AD-20-S02-T01/C":"F092:352-365",
  "AD-20-S02-T01/D":"F092:352-365",
  "AD-20-S02-T12/A":"F092:506-518"
} : {};
const previous=await json(new URL(`round-${round-1}/REMAINING-CHOICES.json`,root));
const request=await json(new URL(`round-${round-1}/${batch.received}-GEMINI-CHOICE-REVIEW.json`,root));
const submission=await json(new URL(`round-${round}/${batch.received}-GEMINI-${batch.size}-CHOICES-RESPONSE.json`,root));
const selected=new Map(request.scenes.flatMap(s=>s.options.map(o=>[s.turn+"/"+o.id,o.therapist])));
assert.equal(submission.clinical_release_allowed,false);
assert.equal(selected.size,batch.size);
assert.equal(submission.items.length,batch.size);
assert.equal(new Set(submission.items.map(r=>r.turn_id+"/"+r.choice_id)).size,selected.size);
for(const r of submission.items)assert.equal(selected.get(r.turn_id+"/"+r.choice_id),r.therapist_text);

const cases=[], counts={}, applied=[], additionalApplied=[], scenes=[];
const nextSessions=new Set(["AD-20-S01","CP-14-S07","CH-16-S01"]);
const index=await fromWeb("campaign-data/index.json");
const blank=text=>!text || /^[-–—\s]+$/.test(text);
for(const entry of index.cases){
  const data=await prepareCampaignCase(await fromWeb("campaign-data/"+entry.path),name=>fromWeb("campaign/"+name));
  const oldCase=previous.cases.find(c=>c.id===entry.id);
  const before=new Set(oldCase.turns.flatMap(([turn,ids])=>ids.map(id=>turn+"/"+id)));
  const totals=counts[entry.trackId]??={cases:0,sessions:0,emptySessions:0,missingReplies:0};
  totals.cases++;
  const remaining=[];
  for(const rawSession of data.sessions){
    const visit={...makeVisit(null,4),reviewVersion:round};
    const session=sessionForVisit(rawSession,visit);
    totals.sessions++;
    if(!session.turns.length)totals.emptySessions++;
    let preceding=null;
    for(const source of session.turns){
      const turn=playableTurn(source,visit);
      const missing=[];
      for(const option of turn.options){
        const key=turn.id+"/"+option.id;
        if(blank(option.reply)){
          assert.ok(before.has(key),"New blank: "+key);
          missing.push({id:option.id,therapist:option.text,role:option.quality || null});
        }else if(before.has(key)){
          assert.ok(option.feedback && option.chartEntry,key);
          if(selected.has(key)){
            assert.ok(option.reviewAlternative,key);
            applied.push(key);
          }else{
            assert.equal(additional[key],source.source,"Unexpected change: "+key);
            additionalApplied.push(key);
          }
          before.delete(key);
        }
      }
      if(missing.length){
        remaining.push([turn.id,missing.map(o=>o.id)]);
        totals.missingReplies+=missing.length;
        const turnNo=Number(turn.id.split("-T").at(-1));
        if(batch.next && nextSessions.has(session.id) && turnNo>=batch.first && turnNo<=batch.last)
          scenes.push({case:data.title,turn:turn.id,source:source.source,priorOpening:preceding,client:turn.client,options:missing});
      }
      preceding=turn.client;
    }
  }
  assert.equal(before.size,remaining.reduce((n,[,ids])=>n+ids.length,0),entry.id);
  cases.push({id:entry.id,case:data.title,track:entry.trackId,missingReplies:before.size,turns:remaining});
}
assert.deepEqual(applied.sort(),[...selected.keys()].sort());
assert.deepEqual(additionalApplied.sort(),Object.keys(additional).sort());
const summary={round,method:previous.method,counts,applied,cases};
if(additionalApplied.length)summary.additionalAuthored=additionalApplied;
const records=[["REMAINING-CHOICES.json",summary]];
let nextCount;
if(batch.next){
  nextCount=scenes.reduce((total,scene)=>total+scene.options.length,0);
  const next={request:batch.next,clinicalReleaseAllowed:false,
    instructions:[
      "فقط شناسه‌های باقی‌مانده در این پیوست را بررسی کنید. متنِ شروع نوبت قبلی برای پیوستگی است. انتخاب درمانگر در آن نوبت و واکنش بعد از آن معلوم نیست.",
      "برای هر گزینه اول به منبع همان نوبت برگردید. شماره خط، گوینده، شرط نمایش، واکنش مراجع و یک یادداشت کوتاه قابل ثبت را بنویسید. واکنش تألیفی و گفتار صریح منبع را جدا مشخص کنید.",
      "بازخورد شعبانی باید به همان انتخاب مربوط باشد و یک جملهٔ طبیعی برای ادامه پیشنهاد کند. تشخیص، درجهٔ ایمنی، توافق بر تمرین، انجام ارجاع یا بهبود را از سکوت یا جواب شاخهٔ دیگری استنباط نکنید.",
      "دربارهٔ تغییر دارو توصیهٔ تازه ندهید. اگر ایمنی هنوز بررسی نشده، همین را روشن بنویسید. اگر ارزیابی لازم در ساختار جلسه قابل انجام نیست، آن را مشخص کنید تا متخصص درباره‌اش نظر دهد. روش، مدت، ترتیب و نقش آموزشی گزینه‌ها طبق منبع بماند."
    ],requestedChoices:nextCount,scenes};
  if(round===247)next.instructions.push(
    "برای پایان هر دیدار بنویسید کدام موضوع واقعاً پیگیری و کدام باز مانده است. در پروندهٔ بهرام اگر بر سر ثبت خواب توافقی صورت نگرفت یا دفترچه کامل نشد، برای شروع جلسهٔ دوم یک گفت‌وگوی کوتاهِ جدا پیشنهاد کنید که داده و محاسبهٔ ساختگی نداشته باشد.",
    "در پروندهٔ ترنم منشأ ترس از مدرسه را از پیش معلوم ندانید. در پروندهٔ زوج، ابراز دلتنگی یا ادامهٔ گفت‌وگو دلیل قطعی بخشش، تعهد یا تماس بدنی نیست."
  );
  records.push([batch.next+"-GEMINI-CHOICE-REVIEW.json",next]);
}
for(const [file,record] of records){
  const url=new URL("round-"+round+"/"+file,root), text=JSON.stringify(record,null,2)+"\n";
  if(process.argv.includes("--check"))assert.equal(await readFile(url,"utf8"),text,file);
  else await writeFile(url,text);
}
console.log(JSON.stringify({counts,reviewed:applied.length,additionalAuthored:additionalApplied.length,next:nextCount}));
